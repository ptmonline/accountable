"""The stage rules shared by the whole backend."""

from collections.abc import Iterable
from datetime import date

STAGES = ["New", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]
OPEN_STAGES = ["New", "Qualified", "Proposal", "Negotiation"]
CLOSED_STAGES = ["Won", "Lost"]

USUAL_PROBABILITY = {
    "New": 10,
    "Qualified": 25,
    "Proposal": 50,
    "Negotiation": 75,
    "Won": 100,
    "Lost": 0,
}

CONTACT_STATUSES = ["lead", "qualified", "customer"]
ACTIVITY_TYPES = ["note", "call", "email"]


def is_open(stage: str) -> bool:
    return stage in OPEN_STAGES


def is_late(stage: str, close_date: date | None, today: date) -> bool:
    """Late: still open and its expected close date has passed."""
    return is_open(stage) and close_date is not None and close_date < today


def expected_revenue(value: int, probability: int) -> int:
    """value × probability, rounded to whole dollars (halves round up, as in the frontend)."""
    return (value * probability + 50) // 100


def total_expected(deals: Iterable) -> int:
    """Each deal is rounded first, then the results are summed."""
    return sum(expected_revenue(d["value"], d["probability"]) for d in deals)
