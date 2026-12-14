"""Add configurable prices and historical reservation price snapshots.

Revision ID: 0004_reservation_prices
Revises: 0003_dog_profiles
"""
import sqlalchemy as sa
from alembic import op

revision = "0004_reservation_prices"
down_revision = "0003_dog_profiles"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("service_settings", sa.Column("price_per_day", sa.Numeric(10, 2), nullable=True))
    op.execute("UPDATE service_settings SET price_per_day = CASE service WHEN 'daycare' THEN 7000 WHEN 'hotel' THEN 13000 END")
    op.alter_column("service_settings", "price_per_day", nullable=False)
    op.create_check_constraint("service_settings_price_positive", "service_settings", "price_per_day > 0")

    op.add_column("reservations", sa.Column("duration", sa.Integer(), nullable=True))
    op.add_column("reservations", sa.Column("price_per_day", sa.Numeric(10, 2), nullable=True))
    op.add_column("reservations", sa.Column("total_price", sa.Numeric(13, 2), nullable=True))
    op.execute("""
        UPDATE reservations SET duration = end_date - start_date + CASE WHEN service = 'daycare' THEN 1 ELSE 0 END
        WHERE end_date - start_date + CASE WHEN service = 'daycare' THEN 1 ELSE 0 END > 0
    """)
    op.create_check_constraint("reservations_duration_positive", "reservations", "duration IS NULL OR duration > 0")
    op.create_check_constraint(
        "reservations_price_snapshot_valid", "reservations",
        "(price_per_day IS NULL AND total_price IS NULL) OR "
        "(price_per_day IS NOT NULL AND price_per_day > 0 AND duration IS NOT NULL "
        "AND total_price IS NOT NULL AND total_price = price_per_day * duration)",
    )


def downgrade():
    op.drop_constraint("reservations_price_snapshot_valid", "reservations", type_="check")
    op.drop_constraint("reservations_duration_positive", "reservations", type_="check")
    op.drop_column("reservations", "total_price")
    op.drop_column("reservations", "price_per_day")
    op.drop_column("reservations", "duration")
    op.drop_constraint("service_settings_price_positive", "service_settings", type_="check")
    op.drop_column("service_settings", "price_per_day")
