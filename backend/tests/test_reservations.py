from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from uuid import uuid4

import os
import httpx
import psycopg
import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from psycopg import sql
from psycopg.conninfo import make_conninfo

from backend import app as api


@pytest.fixture
def database_schema(monkeypatch):
    database_url = os.getenv("TEST_DATABASE_URL")
    if not database_url:
        pytest.fail("Set TEST_DATABASE_URL to a PostgreSQL database where the test user can create schemas")
    schema = f"test_{uuid4().hex}"
    with psycopg.connect(database_url, autocommit=True) as db:
        db.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))
    test_url = make_conninfo(database_url, options=f"-c search_path={schema}")
    monkeypatch.setenv("DATABASE_URL", test_url)
    monkeypatch.setattr(api, "DATABASE_URL", test_url)
    try:
        yield test_url
    finally:
        with psycopg.connect(database_url, autocommit=True) as db:
            db.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))


def migrate():
    command.upgrade(Config("backend/alembic.ini"), "head")


@pytest.fixture
def client(database_schema, monkeypatch):
    migrate()
    with psycopg.connect(database_schema) as db:
        db.execute("UPDATE service_settings SET capacity = 1")
        db.execute("INSERT INTO dogs (user_id, name, birth_date) VALUES ('user-1', 'Luna', '2020-01-01')")
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="user-1", email="user@example.com", is_admin=False)
    try:
        with TestClient(api.app) as test_client:
            yield test_client
    finally:
        api.app.dependency_overrides.clear()


@pytest.fixture
def dates():
    start = datetime.now(timezone.utc).date() + timedelta(days=10)
    return start.isoformat(), (start + timedelta(days=1)).isoformat()


def payload(dates, service="daycare"):
    return {"dog_id": 1, "service": service, "start_date": dates[0], "end_date": dates[1], "notes": "",
            "expected_price_per_day": "7000.00" if service == "daycare" else "13000.00"}


def test_approval_and_cancellation_release_capacity(client, dates):
    reservation = client.post("/api/reservations", json=payload(dates))
    assert reservation.status_code == 201
    reservation_id = reservation.json()["id"]
    assert reservation.json()["status"] == "pending"
    assert client.post("/api/reservations", json=payload(dates)).status_code == 409
    assert client.get("/api/admin/reservations").status_code == 403
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="admin", email="admin@example.com", is_admin=True)
    assert client.patch(f"/api/admin/reservations/{reservation_id}", json={"status": "approved"}).status_code == 200
    assert client.patch(f"/api/admin/reservations/{reservation_id}", json={"status": "rejected"}).status_code == 409
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="other", email="other@example.com", is_admin=False)
    assert client.post(f"/api/reservations/{reservation_id}/cancel").status_code == 404
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="user-1", email="user@example.com", is_admin=False)
    assert client.post(f"/api/reservations/{reservation_id}/cancel").status_code == 200
    assert client.post("/api/reservations", json=payload(dates)).status_code == 201


def test_daycare_includes_last_day_hotel_excludes_checkout(client, dates):
    assert client.post("/api/reservations", json=payload(dates)).status_code == 201
    assert client.post("/api/reservations", json=payload(dates, "hotel")).status_code == 201
    daycare = client.get("/api/availability", params={"service": "daycare", "start_date": dates[1], "end_date": dates[1]}).json()
    assert daycare["days"][0]["remaining"] == 0
    next_day = (datetime.fromisoformat(dates[1]).date() + timedelta(days=1)).isoformat()
    hotel = client.get("/api/availability", params={"service": "hotel", "start_date": dates[1], "end_date": next_day}).json()
    assert hotel["days"][0]["remaining"] == 1
    assert client.post("/api/reservations", json={**payload(dates, "hotel"), "end_date": dates[0]}).status_code == 422


def test_concurrent_requests_cannot_overbook(client, dates):
    with ThreadPoolExecutor(max_workers=2) as pool:
        statuses = list(pool.map(lambda _: client.post("/api/reservations", json=payload(dates)).status_code, range(2)))
    assert sorted(statuses) == [201, 409]


def test_rejection_releases_capacity_and_validates_input(client, dates):
    assert client.post("/api/reservations", json={**payload(dates), "dog_id": 0}).status_code == 422
    reservation_id = client.post("/api/reservations", json=payload(dates)).json()["id"]
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="admin", email="admin@example.com", is_admin=True)
    assert client.patch(f"/api/admin/reservations/{reservation_id}", json={"status": "rejected"}).status_code == 200
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="user-1", email="user@example.com", is_admin=False)
    assert client.post("/api/reservations", json=payload(dates)).status_code == 201


def test_authentication_required(client):
    api.app.dependency_overrides.clear()
    assert client.get("/api/reservations").status_code == 401
    assert client.post("/api/reservations", json={}).status_code == 401


def test_admin_access_tracks_verified_email_in_database(client, database_schema, monkeypatch):
    api.app.dependency_overrides.clear()
    monkeypatch.setattr(api, "SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setattr(api, "SUPABASE_ANON_KEY", "public-key")
    original_client = httpx.AsyncClient
    response_user = {"id": "auth-id", "email": "OWNER@example.com", "email_confirmed_at": "2026-01-01T00:00:00Z"}
    transport = httpx.MockTransport(lambda request: httpx.Response(200, json=response_user))
    monkeypatch.setattr(api.httpx, "AsyncClient", lambda **kwargs: original_client(transport=transport, **kwargs))
    headers = {"Authorization": "Bearer token"}
    assert client.get("/api/admin/reservations", headers=headers).status_code == 403
    with psycopg.connect(database_schema) as db:
        db.execute("INSERT INTO administrators (email) VALUES (%s)", ("owner@example.com",))
    assert client.get("/api/admin/reservations", headers=headers).status_code == 200
    response_user["email_confirmed_at"] = None
    assert client.get("/api/admin/reservations", headers=headers).status_code == 403
    response_user["email_confirmed_at"] = "2026-01-01T00:00:00Z"
    with psycopg.connect(database_schema) as db:
        db.execute("DELETE FROM administrators WHERE email = %s", ("owner@example.com",))
    assert client.get("/api/admin/reservations", headers=headers).status_code == 403


def test_capacity_changes_apply_without_restart(client, database_schema, dates):
    assert client.post("/api/reservations", json=payload(dates)).status_code == 201
    assert client.post("/api/reservations", json=payload(dates)).status_code == 409
    with psycopg.connect(database_schema) as db:
        db.execute("UPDATE service_settings SET capacity = 2 WHERE service = 'daycare'")
    assert client.post("/api/reservations", json=payload(dates)).status_code == 201


def test_prices_are_snapshotted_and_old_quotes_rejected(client, database_schema, dates):
    daycare = client.post("/api/reservations", json=payload(dates)).json()
    hotel = client.post("/api/reservations", json=payload(dates, "hotel")).json()
    assert (daycare["duration"], daycare["price_per_day"], daycare["total_price"]) == (2, 7000, 14000)
    assert (hotel["duration"], hotel["price_per_day"], hotel["total_price"]) == (1, 13000, 13000)
    assert client.put("/api/admin/service-prices/daycare", json={"price_per_day": "7500.25"}).status_code == 403
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="admin", email="admin@example.com", is_admin=True)
    assert client.put("/api/admin/service-prices/daycare", json={"price_per_day": "0"}).status_code == 422
    assert client.put("/api/admin/service-prices/daycare", json={"price_per_day": "1.001"}).status_code == 422
    assert client.put("/api/admin/service-prices/daycare", json={"price_per_day": "7500.25"}).status_code == 200
    assert client.get("/api/service-prices").json()[0]["price_per_day"] == "7500.25"
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="user-1", email="user@example.com", is_admin=False)
    assert client.post(f"/api/reservations/{daycare['id']}/cancel").status_code == 200
    rejected = client.post("/api/reservations", json=payload(dates))
    assert rejected.status_code == 409 and rejected.json()["detail"] == "price_changed"
    updated = client.post("/api/reservations", json={**payload(dates), "expected_price_per_day": "7500.25"}).json()
    assert (updated["duration"], updated["price_per_day"], updated["total_price"]) == (2, 7500.25, 15000.5)
    bookings = client.get("/api/reservations").json()
    old = next(row for row in bookings if row["id"] == daycare["id"])
    assert (old["price_per_day"], old["total_price"]) == (7000, 14000)


def test_past_reservations_remain_listed(client, database_schema):
    with psycopg.connect(database_schema) as db:
        db.execute("""INSERT INTO reservations (user_id, customer_email, dog_name, service, start_date, end_date, status, created_at, duration)
                      VALUES ('user-1', 'user@example.com', 'Antigua', 'daycare', '2020-01-01', '2020-01-03', 'approved', now(), 3)""")
    row = client.get("/api/reservations").json()[0]
    assert row["dog_name"] == "Antigua" and row["duration"] == 3
    assert row["price_per_day"] is None and row["total_price"] is None


def test_dog_profiles_and_owner_isolation(client, dates):
    profile = {"name": "  Toby  ", "birth_date": "2021-06-01", "special_conditions": "  Alergias  "}
    created = client.post("/api/dogs", json=profile)
    assert created.status_code == 201
    dog = created.json()
    assert dog["name"] == "Toby" and dog["special_conditions"] == "Alergias"
    assert client.post("/api/dogs", json={**profile, "name": "  "}).status_code == 422
    assert client.post("/api/dogs", json={**profile, "birth_date": "2999-01-01"}).status_code == 422
    assert client.put(f"/api/dogs/{dog['id']}", json={**profile, "name": "Tobias"}).status_code == 200
    assert client.post("/api/reservations", json={**payload(dates), "dog_id": dog["id"]}).json()["dog_name"] == "Tobias"
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="other", email="other@example.com", is_admin=False)
    assert client.get("/api/dogs").json() == []
    assert client.put(f"/api/dogs/{dog['id']}", json=profile).status_code == 404
    assert client.post("/api/reservations", json={**payload(dates), "dog_id": dog["id"]}).status_code == 404
    assert client.post("/api/reservations", json={**payload(dates), "dog_name": "Toby"}).status_code == 422
    api.app.dependency_overrides[api.current_user] = lambda: api.User(id="admin", email="admin@example.com", is_admin=True)
    row = client.get("/api/admin/reservations").json()[0]
    assert row["birth_date"] == "2021-06-01" and row["special_conditions"] == "Alergias"


def test_dog_endpoints_require_authentication(client):
    api.app.dependency_overrides.clear()
    assert client.get("/api/dogs").status_code == 401
    assert client.post("/api/dogs", json={}).status_code == 401
    assert client.put("/api/dogs/1", json={}).status_code == 401


def test_migration_preserves_existing_configuration(database_schema, monkeypatch):
    monkeypatch.setenv("ADMIN_EMAILS", " Owner@example.com, OWNER@example.com ")
    monkeypatch.setenv("DAYCARE_CAPACITY", "3")
    monkeypatch.setenv("HOTEL_CAPACITY", "7")
    migrate()
    with psycopg.connect(database_schema) as db:
        assert db.execute("SELECT email FROM administrators").fetchall() == [("owner@example.com",)]
        assert db.execute("SELECT service, capacity FROM service_settings ORDER BY service").fetchall() == [
            ("daycare", 3), ("hotel", 7)
        ]
    monkeypatch.setenv("DAYCARE_CAPACITY", "20")
    migrate()
    with psycopg.connect(database_schema) as db:
        assert db.execute("SELECT capacity FROM service_settings WHERE service = 'daycare'").fetchone()[0] == 3


def test_startup_requires_migration(database_schema):
    with pytest.raises(RuntimeError, match="migrations are missing"):
        with TestClient(api.app):
            pass


def test_upgrade_downgrade_and_reupgrade(database_schema):
    migrate()
    command.downgrade(Config("backend/alembic.ini"), "base")
    with psycopg.connect(database_schema) as db:
        assert db.execute("SELECT to_regclass('reservations')").fetchone()[0] is None
    migrate()
    with TestClient(api.app):
        pass


def test_migration_adopts_existing_table_without_losing_data(database_schema):
    with psycopg.connect(database_schema) as db:
        db.execute("""
            CREATE TABLE reservations (
                id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                user_id TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                dog_name TEXT NOT NULL,
                service TEXT NOT NULL CHECK(service IN ('daycare', 'hotel')),
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                notes TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL CHECK(status IN ('pending', 'approved', 'rejected', 'cancelled')),
                created_at TIMESTAMPTZ NOT NULL
            )
        """)
        db.execute("""
            INSERT INTO reservations (user_id, customer_email, dog_name, service, start_date, end_date, status, created_at)
            VALUES ('owner', 'owner@example.com', 'Luna', 'daycare', '2030-01-01', '2030-01-01', 'pending', NOW())
        """)
    migrate()
    migrate()
    with psycopg.connect(database_schema) as db:
        assert db.execute("SELECT dog_name FROM reservations").fetchone()[0] == "Luna"
        assert db.execute("SELECT dog_id FROM reservations").fetchone()[0] is None
        assert db.execute("SELECT duration, price_per_day, total_price FROM reservations").fetchone() == (1, None, None)
        assert db.execute("SELECT version_num FROM alembic_version").fetchone()[0] == "0004_reservation_prices"


def test_migration_rejects_incompatible_existing_table(database_schema):
    with psycopg.connect(database_schema) as db:
        db.execute("CREATE TABLE reservations (id INTEGER PRIMARY KEY)")
    with pytest.raises(RuntimeError, match="unexpected columns"):
        migrate()
    with psycopg.connect(database_schema) as db:
        assert db.execute("SELECT to_regclass('alembic_version')").fetchone()[0] is None
