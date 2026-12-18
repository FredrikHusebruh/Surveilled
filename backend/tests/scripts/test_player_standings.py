from datetime import date

import httpx
import pytest

from app.services.standing_service import player_hash
from scripts.player_standings import (
    InvalidPlayerIdError,
    StoredDay,
    delete_stored_days,
    stored_days,
)

PLAYER_ID = "0123456789abcdef0123456789abcdef"
ROWS: list[dict[str, object]] = [
    {"day": "2026-12-01", "levels_filed": 4, "score_seconds": 1245},
    {"day": "2026-12-02", "levels_filed": 2, "score_seconds": 900},
]


def _client(seen: list[httpx.Request]) -> httpx.Client:
    def respond(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, json=ROWS)

    return httpx.Client(
        base_url="https://x.supabase.co/rest/v1", transport=httpx.MockTransport(respond)
    )


def test_it_finds_rows_by_the_hash_of_the_cookie_never_the_cookie_itself() -> None:
    seen: list[httpx.Request] = []

    days = stored_days(_client(seen), PLAYER_ID)

    (request,) = seen
    assert request.method == "GET"
    assert request.url.params["player_hash"] == f"eq.{player_hash(PLAYER_ID)}"
    assert PLAYER_ID not in str(request.url)
    assert days == [
        StoredDay(day=date(2026, 12, 1), levels_filed=4, score_seconds=1245),
        StoredDay(day=date(2026, 12, 2), levels_filed=2, score_seconds=900),
    ]


def test_it_deletes_only_that_players_rows_and_reports_them() -> None:
    seen: list[httpx.Request] = []

    deleted = delete_stored_days(_client(seen), PLAYER_ID)

    (request,) = seen
    assert request.method == "DELETE"
    assert request.url.params["player_hash"] == f"eq.{player_hash(PLAYER_ID)}"
    assert request.headers["Prefer"] == "return=representation"
    assert len(deleted) == 2


@pytest.mark.parametrize("value", ["", "*", "not-a-cookie", PLAYER_ID.upper(), PLAYER_ID + "0"])
def test_a_value_that_isnt_a_cookie_is_refused_before_any_request(value: str) -> None:
    seen: list[httpx.Request] = []

    with pytest.raises(InvalidPlayerIdError):
        delete_stored_days(_client(seen), value)
    assert seen == []
