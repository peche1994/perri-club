"""Store administrators and service capacities in the database.

Revision ID: 0002_service_settings
Revises: 0001_create_reservations
"""
import os

import sqlalchemy as sa
from alembic import op

revision = "0002_service_settings"
down_revision = "0001_create_reservations"
branch_labels = None
depends_on = None


def upgrade():
    administrators = op.create_table(
        "administrators",
        sa.Column("email", sa.Text(), primary_key=True),
        sa.CheckConstraint("email = lower(btrim(email)) AND email <> ''", name="administrators_email_normalized"),
    )
    settings = op.create_table(
        "service_settings",
        sa.Column("service", sa.Text(), primary_key=True),
        sa.Column("capacity", sa.Integer(), nullable=False),
        sa.CheckConstraint("service IN ('daycare', 'hotel')", name="service_settings_service_valid"),
        sa.CheckConstraint("capacity > 0", name="service_settings_capacity_positive"),
    )
    emails = {email.strip().lower() for email in os.getenv("ADMIN_EMAILS", "").split(",") if email.strip()}
    if emails:
        op.bulk_insert(administrators, [{"email": email} for email in sorted(emails)])
    capacities = []
    for service, key in (("daycare", "DAYCARE_CAPACITY"), ("hotel", "HOTEL_CAPACITY")):
        try:
            capacity = int(os.getenv(key, "10"))
        except ValueError as exc:
            raise RuntimeError(f"{key} must be a positive integer") from exc
        if capacity < 1:
            raise RuntimeError(f"{key} must be a positive integer")
        capacities.append({"service": service, "capacity": capacity})
    op.bulk_insert(settings, capacities)


def downgrade():
    op.drop_table("service_settings")
    op.drop_table("administrators")
