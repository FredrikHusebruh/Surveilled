"""Answer a player's privacy request: show, or delete, the standings stored for their cookie.

    uv run python -m scripts.player_standings <sv_player value>            # what we hold (access)
    uv run python -m scripts.player_standings <sv_player value> --delete   # erase it (deletion)

The privacy notice tells players to send the value of their `sv_player` cookie with a request.
The database only knows players by `player_hash` of that value, so this hashes it the same way the
server does and reads or deletes the matching rows in Supabase's `day_results`. Nothing else the
server keeps can be linked to a player: games live in memory and the results log carries no id.
Run it from `backend/` with the production project's URL and secret key in the environment.
"""

import argparse
import sys
from datetime import date

import httpx
from pydantic import BaseModel, ConfigDict, Field, TypeAdapter

from app.clients import get_supabase_rest
from app.models.daily import LEVEL_COUNT
from app.player import is_player_id
from app.services.standing_service import player_hash


class InvalidPlayerIdError(ValueError):
    """The value given isn't the shape of an `sv_player` cookie, so it can't match any row."""


class StoredDay(BaseModel):
    """One stored standing, as the player would see it in an access request."""

    model_config = ConfigDict(frozen=True, extra="ignore")

    day: date
    levels_filed: int = Field(ge=0, le=LEVEL_COUNT)
    score_seconds: int = Field(ge=0)


_ROWS = TypeAdapter(list[StoredDay])
_COLUMNS = "day,levels_filed,score_seconds"


def _filter(player_id: str) -> dict[str, str]:
    if not is_player_id(player_id):
        raise InvalidPlayerIdError(
            "That isn't an sv_player value: it should be 32 characters, 0-9 and a-f."
        )
    return {"player_hash": f"eq.{player_hash(player_id)}", "select": _COLUMNS, "order": "day"}


def stored_days(client: httpx.Client, player_id: str) -> list[StoredDay]:
    """Every standing stored for this cookie value, oldest first."""
    response = client.get("/day_results", params=_filter(player_id))
    response.raise_for_status()
    return _ROWS.validate_json(response.content)


def delete_stored_days(client: httpx.Client, player_id: str) -> list[StoredDay]:
    """Delete every standing stored for this cookie value and return what was deleted."""
    response = client.delete(
        "/day_results",
        params=_filter(player_id),
        headers={"Prefer": "return=representation"},
    )
    response.raise_for_status()
    return _ROWS.validate_json(response.content)


def main() -> int:
    parser = argparse.ArgumentParser(description="Show or delete a player's stored standings.")
    parser.add_argument("player_id", help="the value of the player's sv_player cookie")
    parser.add_argument("--delete", action="store_true", help="delete the rows instead of showing")
    args = parser.parse_args()
    player_id: str = args.player_id.strip().lower()

    try:
        client = get_supabase_rest()
        days = (
            delete_stored_days(client, player_id) if args.delete else stored_days(client, player_id)
        )
    except InvalidPlayerIdError as error:
        print(error, file=sys.stderr)
        return 1

    verb = "Deleted" if args.delete else "Found"
    print(f"{verb} {len(days)} stored standing(s) for this cookie.")
    for day in days:
        print(
            f"  {day.day.isoformat()}  levels filed {day.levels_filed}  score {day.score_seconds}s"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
