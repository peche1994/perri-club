import os

from backend import config


def test_load_config_reads_file_and_respects_environment(tmp_path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("DATABASE_URL=from-file\nSUPABASE_URL=https://example.com\n", encoding="utf-8")
    monkeypatch.setattr(config, "ENV_FILE", env_file)
    monkeypatch.setenv("DATABASE_URL", "from-environment")
    monkeypatch.delenv("SUPABASE_URL", raising=False)

    config.load_config()

    assert os.environ["DATABASE_URL"] == "from-environment"
    assert os.environ["SUPABASE_URL"] == "https://example.com"
