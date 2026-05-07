"""Portable column types that work with both PostgreSQL and SQLite."""

import json
from typing import Any

from sqlalchemy import JSON, Text, TypeDecorator
from sqlalchemy.dialects.postgresql import ARRAY, JSONB


class PortableJSON(TypeDecorator):
    """JSONB on PostgreSQL, JSON on SQLite."""
    impl = Text
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(JSONB())
        return dialect.type_descriptor(JSON())

    def process_bind_param(self, value, dialect):
        if dialect.name != "postgresql" and value is not None:
            return json.dumps(value)
        return value

    def process_result_value(self, value, dialect):
        if dialect.name != "postgresql" and value is not None and isinstance(value, str):
            return json.loads(value)
        return value


class PortableStringArray(TypeDecorator):
    """ARRAY(String) on PostgreSQL, JSON array on SQLite."""
    impl = Text
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(ARRAY(Text()))
        return dialect.type_descriptor(JSON())

    def process_bind_param(self, value: Any, dialect):
        if dialect.name != "postgresql" and value is not None:
            return json.dumps(value)
        return value

    def process_result_value(self, value: Any, dialect):
        if dialect.name != "postgresql" and value is not None and isinstance(value, str):
            return json.loads(value)
        return value
