"""Errors the services raise, turned into the API's error shape by main.py."""


class NotFound(Exception):
    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


class FieldError(Exception):
    """A rule broken by one field, answered with a 422 like a validation error."""

    def __init__(self, field: str | None, message: str):
        super().__init__(message)
        self.field = field
        self.message = message
