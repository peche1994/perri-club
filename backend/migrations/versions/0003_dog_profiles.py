"""Add dog profiles and link new reservations to them.

Revision ID: 0003_dog_profiles
Revises: 0002_service_settings
"""
import sqlalchemy as sa
from alembic import op

revision = "0003_dog_profiles"
down_revision = "0002_service_settings"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "dogs",
        sa.Column("id", sa.BigInteger(), sa.Identity(always=False), primary_key=True),
        sa.Column("user_id", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("birth_date", sa.Date(), nullable=False),
        sa.Column("special_conditions", sa.Text(), nullable=False, server_default=""),
        sa.UniqueConstraint("id", "user_id", name="dogs_id_user_id_unique"),
        sa.CheckConstraint("length(btrim(name)) BETWEEN 1 AND 80", name="dogs_name_valid"),
        sa.CheckConstraint("length(special_conditions) <= 1000", name="dogs_conditions_length"),
    )
    op.create_index("ix_dogs_user_id", "dogs", ["user_id"])
    op.add_column("reservations", sa.Column("dog_id", sa.BigInteger(), nullable=True))
    op.create_foreign_key(
        "reservations_dog_owner_fkey", "reservations", "dogs",
        ["dog_id", "user_id"], ["id", "user_id"],
    )


def downgrade():
    op.drop_constraint("reservations_dog_owner_fkey", "reservations", type_="foreignkey")
    op.drop_column("reservations", "dog_id")
    op.drop_index("ix_dogs_user_id", table_name="dogs")
    op.drop_table("dogs")
