import os
from logging.config import fileConfig

import psycopg
from alembic import context
from sqlalchemy import create_engine, pool

from backend.config import load_config

load_config()
config = context.config
if config.config_file_name:
    fileConfig(config.config_file_name)

database_url = os.getenv("DATABASE_URL")
if not database_url:
    raise RuntimeError("DATABASE_URL must be configured")

if context.is_offline_mode():
    raise RuntimeError("Offline migrations are not supported")

engine = create_engine(
    "postgresql+psycopg://",
    creator=lambda: psycopg.connect(database_url),
    poolclass=pool.NullPool,
)
with engine.connect() as connection:
    context.configure(connection=connection, transactional_ddl=True)
    with context.begin_transaction():
        context.run_migrations()
engine.dispose()
