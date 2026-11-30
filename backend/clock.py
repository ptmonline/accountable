"""The one place that knows what day it is. Everything that depends on "today" calls these."""

from datetime import date, datetime

from backend import config


def today() -> date:
    return config.fixed_today() or date.today()


def now() -> datetime:
    """Local date and time to the second. With a fixed today, the date is fixed and the time is real."""
    current = datetime.now().replace(microsecond=0)
    fixed = config.fixed_today()
    if fixed:
        return datetime.combine(fixed, current.time())
    return current
