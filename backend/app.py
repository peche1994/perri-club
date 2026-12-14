import os
from contextlib import asynccontextmanager, contextmanager
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path
from typing import Literal
from urllib.parse import urlparse

import httpx
import psycopg
from alembic.config import Config
from alembic.script import ScriptDirectory
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from psycopg.rows import dict_row
from pydantic import BaseModel, ConfigDict, Field, model_validator

from backend.config import load_config


load_config()
DATABASE_URL = os.getenv("DATABASE_URL", "")
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")


@contextmanager
def connection():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL must be configured")
    db = psycopg.connect(DATABASE_URL, row_factory=dict_row)
    try:
        yield db
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    config = Config(str(Path(__file__).parent / "alembic.ini"))
    expected_revisions = set(ScriptDirectory.from_config(config).get_heads())
    with connection() as db:
        try:
            current_revisions = {row["version_num"] for row in db.execute("SELECT version_num FROM alembic_version")}
        except psycopg.errors.UndefinedTable as exc:
            raise RuntimeError("Database migrations are missing; run alembic upgrade head") from exc
        if current_revisions != expected_revisions:
            raise RuntimeError("Database migrations are not up to date; run alembic upgrade head")
    yield


app = FastAPI(title="Perri Club API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if origin.strip()],
    allow_methods=["GET", "POST", "PUT", "PATCH"],
    allow_headers=["Authorization", "Content-Type"],
)

Service = Literal["daycare", "hotel"]


class User(BaseModel):
    id: str
    email: str
    is_admin: bool


async def current_user(authorization: str | None = Header(default=None)) -> User:
    if not authorization or not authorization.startswith("Bearer ") or not authorization[7:].strip():
        raise HTTPException(401, "Authentication required")
    parsed = urlparse(SUPABASE_URL)
    if parsed.scheme != "https" or not parsed.netloc or not SUPABASE_ANON_KEY:
        raise HTTPException(503, "Authentication is not configured")
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(
                f"{SUPABASE_URL}/auth/v1/user",
                headers={"Authorization": authorization, "apikey": SUPABASE_ANON_KEY},
            )
    except httpx.RequestError as exc:
        raise HTTPException(503, "Authentication service unavailable") from exc
    if response.status_code in (401, 403):
        raise HTTPException(401, "Invalid or expired session")
    if response.status_code != 200:
        raise HTTPException(503, "Authentication service unavailable")
    user = response.json()
    if not user.get("id") or not user.get("email") or not user.get("email_confirmed_at"):
        raise HTTPException(403, "A verified email address is required")
    email = user["email"].lower()
    with connection() as db:
        is_admin = db.execute("SELECT 1 FROM administrators WHERE email = %s", (email,)).fetchone() is not None
    return User(id=user["id"], email=email, is_admin=is_admin)


def admin_user(user: User = Depends(current_user)) -> User:
    if not user.is_admin:
        raise HTTPException(403, "Administrator access required")
    return user


class DogProfile(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=80)
    birth_date: date
    special_conditions: str = Field(default="", max_length=1000)

    @model_validator(mode="after")
    def validate_birth_date(self):
        if self.birth_date > datetime.now(timezone.utc).date():
            raise ValueError("Birth date must not be in the future")
        return self


class ReservationCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    dog_id: int = Field(gt=0)
    expected_price_per_day: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    service: Service
    start_date: date
    end_date: date
    notes: str = Field(default="", max_length=1000)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.start_date < datetime.now(timezone.utc).date():
            raise ValueError("Start date must not be in the past")
        if self.end_date < self.start_date or (self.service == "hotel" and self.end_date == self.start_date):
            raise ValueError("Invalid date range")
        if (self.end_date - self.start_date).days > 365:
            raise ValueError("Date range cannot exceed 365 days")
        return self


class StatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: Literal["approved", "rejected"]


class ServicePriceUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    price_per_day: Decimal = Field(gt=0, max_digits=10, decimal_places=2)


def days_for(service: Service, start: date, end: date):
    last = end if service == "daycare" else end - timedelta(days=1)
    return [start + timedelta(days=offset) for offset in range((last - start).days + 1)]


def service_setting(db: psycopg.Connection, service: Service):
    setting = db.execute(
        "SELECT capacity, price_per_day FROM service_settings WHERE service = %s FOR SHARE", (service,)
    ).fetchone()
    if setting is None:
        raise HTTPException(503, "Service settings are not configured")
    return setting


def availability(db: psycopg.Connection, service: Service, start: date, end: date, setting=None):
    days = days_for(service, start, end)
    if setting is None:
        setting = service_setting(db, service)
    rows = db.execute(
        "SELECT start_date, end_date FROM reservations WHERE service = %s AND status IN ('pending', 'approved') AND start_date <= %s AND end_date >= %s",
        (service, end, start),
    ).fetchall()
    counts = {day: 0 for day in days}
    for row in rows:
        occupied = days_for(service, row["start_date"], row["end_date"])
        for day in occupied:
            if day in counts:
                counts[day] += 1
    return [{"date": day.isoformat(), "remaining": max(0, setting["capacity"] - counts[day])} for day in days]


def validate_range(service: Service, start: date, end: date):
    if end < start or (service == "hotel" and end == start) or (end - start).days > 365:
        raise HTTPException(422, "Invalid date range")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/me")
def me(user: User = Depends(current_user)):
    return user


@app.get("/api/dogs")
def list_dogs(user: User = Depends(current_user)):
    with connection() as db:
        return db.execute(
            "SELECT id, name, birth_date, special_conditions FROM dogs WHERE user_id = %s ORDER BY name, id",
            (user.id,),
        ).fetchall()


@app.post("/api/dogs", status_code=201)
def create_dog(data: DogProfile, user: User = Depends(current_user)):
    with connection() as db:
        dog = db.execute(
            """INSERT INTO dogs (user_id, name, birth_date, special_conditions)
               VALUES (%s, %s, %s, %s) RETURNING id, name, birth_date, special_conditions""",
            (user.id, data.name, data.birth_date, data.special_conditions),
        ).fetchone()
        db.commit()
        return dog


@app.put("/api/dogs/{dog_id}")
def update_dog(dog_id: int, data: DogProfile, user: User = Depends(current_user)):
    with connection() as db:
        dog = db.execute(
            """UPDATE dogs SET name = %s, birth_date = %s, special_conditions = %s
               WHERE id = %s AND user_id = %s RETURNING id, name, birth_date, special_conditions""",
            (data.name, data.birth_date, data.special_conditions, dog_id, user.id),
        ).fetchone()
        if dog is None:
            raise HTTPException(404, "Dog not found")
        db.commit()
        return dog


@app.get("/api/availability")
def get_availability(service: Service, start_date: date = Query(), end_date: date = Query()):
    validate_range(service, start_date, end_date)
    with connection() as db:
        return {"service": service, "days": availability(db, service, start_date, end_date)}


@app.get("/api/service-prices")
def get_service_prices():
    with connection() as db:
        rows = db.execute("SELECT service, price_per_day FROM service_settings ORDER BY service").fetchall()
        if {row["service"] for row in rows} != {"daycare", "hotel"}:
            raise HTTPException(503, "Service prices are not configured")
        return [{"service": row["service"], "price_per_day": str(row["price_per_day"]), "currency": "CRC"} for row in rows]


@app.put("/api/admin/service-prices/{service}")
def update_service_price(service: Service, data: ServicePriceUpdate, _: User = Depends(admin_user)):
    with connection() as db:
        row = db.execute(
            "UPDATE service_settings SET price_per_day = %s WHERE service = %s RETURNING price_per_day",
            (data.price_per_day, service),
        ).fetchone()
        if row is None:
            raise HTTPException(503, "Service settings are not configured")
        db.commit()
        return {"service": service, "price_per_day": str(row["price_per_day"]), "currency": "CRC"}


@app.post("/api/reservations", status_code=201)
def create_reservation(data: ReservationCreate, user: User = Depends(current_user)):
    with connection() as db:
        dog = db.execute("SELECT name FROM dogs WHERE id = %s AND user_id = %s FOR SHARE", (data.dog_id, user.id)).fetchone()
        if dog is None:
            raise HTTPException(404, "Dog not found")
        # Serialize capacity checks for each service across API processes.
        db.execute("SELECT pg_advisory_xact_lock(%s)", (1 if data.service == "daycare" else 2,))
        setting = service_setting(db, data.service)
        if data.expected_price_per_day != setting["price_per_day"]:
            raise HTTPException(409, "price_changed")
        if any(day["remaining"] < 1 for day in availability(db, data.service, data.start_date, data.end_date, setting)):
            db.rollback()
            raise HTTPException(409, "No availability for the selected dates")
        duration = len(days_for(data.service, data.start_date, data.end_date))
        reservation = db.execute(
            """INSERT INTO reservations (user_id, customer_email, dog_name, dog_id, service, start_date, end_date, notes, status, created_at, duration, price_per_day, total_price)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'pending', %s, %s, %s, %s) RETURNING *""",
            (user.id, user.email, dog["name"], data.dog_id, data.service, data.start_date, data.end_date,
             data.notes, datetime.now(timezone.utc), duration, setting["price_per_day"], setting["price_per_day"] * duration),
        ).fetchone()
        db.commit()
        return reservation


@app.get("/api/reservations")
def list_reservations(user: User = Depends(current_user)):
    with connection() as db:
        return [dict(row) for row in db.execute(
            "SELECT * FROM reservations WHERE user_id = %s ORDER BY created_at DESC, id DESC", (user.id,)
        )]


@app.post("/api/reservations/{reservation_id}/cancel")
def cancel_reservation(reservation_id: int, user: User = Depends(current_user)):
    with connection() as db:
        row = db.execute("SELECT * FROM reservations WHERE id = %s AND user_id = %s FOR UPDATE", (reservation_id, user.id)).fetchone()
        if not row:
            raise HTTPException(404, "Reservation not found")
        if row["status"] not in ("pending", "approved"):
            raise HTTPException(409, "Reservation cannot be cancelled")
        db.execute("UPDATE reservations SET status = 'cancelled' WHERE id = %s", (reservation_id,))
        db.commit()
        return {**dict(row), "status": "cancelled"}


@app.get("/api/admin/reservations")
def list_admin_reservations(_: User = Depends(admin_user)):
    with connection() as db:
        return [dict(row) for row in db.execute(
            """SELECT reservations.*, dogs.birth_date, dogs.special_conditions
               FROM reservations LEFT JOIN dogs ON dogs.id = reservations.dog_id AND dogs.user_id = reservations.user_id
               ORDER BY reservations.created_at DESC, reservations.id DESC"""
        )]


@app.patch("/api/admin/reservations/{reservation_id}")
def update_reservation(reservation_id: int, data: StatusUpdate, _: User = Depends(admin_user)):
    with connection() as db:
        row = db.execute("SELECT * FROM reservations WHERE id = %s FOR UPDATE", (reservation_id,)).fetchone()
        if not row:
            raise HTTPException(404, "Reservation not found")
        if row["status"] != "pending":
            raise HTTPException(409, "Only pending reservations can be reviewed")
        db.execute("UPDATE reservations SET status = %s WHERE id = %s", (data.status, reservation_id))
        db.commit()
        return {**dict(row), "status": data.status}
