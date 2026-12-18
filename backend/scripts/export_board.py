"""Export a board for the marketing videos: its view before and after every move a player who
follows hints would make, so a video can show a real board being solved step by step.

    uv run python -m scripts.export_board --training 1 --out board.json
    uv run python -m scripts.export_board --layout "...C." "....." ".C..C" "....." "...C." \\
        --clue 7 --clue 13 --clue 18 --out board.json
    uv run python -m scripts.export_board --layout ... --lies --clue 16:+1 --clue 20:-1 ...
    uv run python -m scripts.export_board --training 3 --move select:16 --move stamp:16 ...

A `--move` is played before the hints take over, so a video can show a method in its own order:
`select:cell` lights a number's lines, `stamp:cell` stamps a Party record False, `clear:cell` and
`mark:cell` clear a safe cell and mark a camera. Each is checked against the record: a video never
shows a wrong move or a true record stamped.

A `--clue` is a given number: `cell` shows the true count, `cell:+1` or `cell:-1` makes it a false
Party record (with `--lies`, exactly one per row). Every view is built by `build_game_view`, the
same projection the API sends, so a film's numbers always come from the server's rules. The films
that read it live in `videos/films/`, kept on the owner's machine and out of git
(.claude/rules/tiktok-videos.md).

The steps give the camera positions away: export training records and drawn boards only, never a
live daily record.
"""

import argparse
import sys
from pathlib import Path
from typing import Literal

from app.models.game import ClearOutcome, Game, GameStatus
from app.models.hint import ClueHint, DeductionHint, Hint
from app.models.puzzle import Board, Clue, Puzzle
from app.schemas.base import ApiModel
from app.schemas.games import GameView, HintView
from app.services.errors import InvalidMoveError, UnknownLevelError
from app.services.game_rules import clear_cell, toggle_mark, toggle_stamp
from app.services.game_view import build_game_view, build_hint_view
from app.services.hints import find_hint
from app.services.puzzle.grading import UngradableRecordError, grade_puzzle
from app.services.puzzle.layout import board_from_layout
from app.services.training_records import training_record

# Videos never show the clock, so every export is played at one fixed moment.
_NOW = 0.0
# More moves than any board a video can show has cells.
_MAX_STEPS = 400


class BoardExportError(Exception):
    """The board can't be solved by following hints: a video challenge must be fair."""


type Move = Literal["select", "clear", "mark", "stamp"]
_MOVES: tuple[Move, ...] = ("select", "clear", "mark", "stamp")


class ExportStep(ApiModel):
    """One move: the move made on `cell`, the hint that proves it (none for a scripted move), and
    the record after it. A `select` only lights a number's lines, so its record is unchanged."""

    move: Move
    cell: int
    hint: HintView | None
    after: GameView


class ScriptedMove(ApiModel):
    """A move a video makes on purpose before the hints take over."""

    move: Move
    cell: int


class BoardExport(ApiModel):
    """A board as a video plays it: the record as dealt, then one step per move until filed."""

    source: str
    start: GameView
    steps: list[ExportStep]


def export_game(game: Game, source: str, script: tuple[ScriptedMove, ...] = ()) -> BoardExport:
    """Play `script`, then `game` by hints alone, and record every view. Raises BoardExportError
    if a scripted move is wrong, or the hints run out before the record is filed, or ever call a
    camera safe."""
    start = build_game_view(game, _NOW)
    steps: list[ExportStep] = []
    for scripted in script:
        game = _play(game, scripted, source)
        steps.append(
            ExportStep(
                move=scripted.move,
                cell=scripted.cell,
                hint=None,
                after=build_game_view(game, _NOW),
            )
        )
    for _ in range(_MAX_STEPS):
        if game.status is GameStatus.WON:
            return BoardExport(source=source, start=start, steps=steps)
        if game.status is GameStatus.LOST:
            raise BoardExportError(f"{source}: a hint sent the player onto a camera")
        hint = find_hint(game)
        game, move, cell = _follow(game, hint, source)
        steps.append(
            ExportStep(
                move=move,
                cell=cell,
                hint=build_hint_view(hint),
                after=build_game_view(game, _NOW),
            )
        )
    raise BoardExportError(f"{source}: not filed within {_MAX_STEPS} moves")


def _play(game: Game, scripted: ScriptedMove, source: str) -> Game:
    """Make a scripted move, refusing any a player who knew the board would not make."""
    cell = scripted.cell
    puzzle = game.puzzle
    where = f"{source}: {scripted.move} {cell}"
    if not 0 <= cell < puzzle.board.size:
        raise BoardExportError(f"{where}: the cell is off the board")
    match scripted.move:
        case "select":
            if puzzle.clue_at(cell) is None and cell not in game.cleared:
                raise BoardExportError(f"{where}: only a number can be selected")
            return game
        case "stamp":
            clue = puzzle.clue_at(cell)
            if clue is None or not clue.liar:
                raise BoardExportError(f"{where}: only a false Party record is stamped")
            if cell in game.stamps:
                raise BoardExportError(f"{where}: it is stamped already; a second stamp lifts it")
            return toggle_stamp(game, cell)
        case "mark":
            if not puzzle.board.cameras[cell]:
                raise BoardExportError(f"{where}: there is no camera there")
            if cell in game.marks:
                raise BoardExportError(f"{where}: it is marked already; a second mark lifts it")
            return toggle_mark(game, cell)
        case "clear":
            after, outcome = clear_cell(game, cell, _NOW)
            if outcome is ClearOutcome.SEEN:
                raise BoardExportError(f"{where}: a camera can see it")
            return after


def parse_move(text: str) -> ScriptedMove:
    """`kind:cell`, as `--move` takes it."""
    kind, _, cell_text = text.partition(":")
    for move in _MOVES:
        if kind == move and cell_text.isdigit():
            return ScriptedMove(move=move, cell=int(cell_text))
    raise BoardExportError(f"move {text}: write it as one of {', '.join(_MOVES)}, then :cell")


def _follow(game: Game, hint: Hint, source: str) -> tuple[Game, Literal["clear", "mark"], int]:
    """Make the move `hint` proves. Only proofs count: a board that needs a guess is unfair."""
    match hint:
        case ClueHint(cell=cell, is_camera=True) | DeductionHint(cell=cell, is_camera=True):
            return toggle_mark(game, cell), "mark", cell
        case ClueHint(cell=cell) | DeductionHint(cell=cell):
            after, outcome = clear_cell(game, cell, _NOW)
            if outcome is ClearOutcome.SEEN:
                raise BoardExportError(f"{source}: a hint called camera {cell} safe")
            return after, "clear", cell
        case _:
            raise BoardExportError(f"{source}: nothing proves the next move ({hint})")


def training_game(level: int) -> Game:
    """A fresh game of `level`'s training record."""
    record = training_record(level)
    return Game(puzzle=record.puzzle, rating=record.rating, started_at=_NOW)


def drawn_game(layout: list[str], clues: list[str], *, lies: bool) -> Game:
    """A fresh game of a hand-drawn board. `clues` are `cell` or `cell:+1` / `cell:-1`."""
    board = board_from_layout(layout, lies=lies)
    given = tuple(_parse_clue(text, board.truth) for text in clues)
    _check_clues(board, given, lies=lies)
    try:
        rating = grade_puzzle(board, given).rating
    except UngradableRecordError as error:
        raise BoardExportError("drawn board: it needs a guess somewhere") from error
    return Game(puzzle=Puzzle(seed=0, board=board, clues=given), rating=rating, started_at=_NOW)


def _check_clues(board: Board, clues: tuple[Clue, ...], *, lies: bool) -> None:
    """Refuse a drawing the game would never deal, since the solver and the hints assume its rules:
    a number stands on a floor cell, one per cell, and with lies every row holding numbers has
    exactly one false Party record (rows without numbers have none); without lies, none at all."""
    seen: set[int] = set()
    for clue in clues:
        if board.walls[clue.cell] or board.cameras[clue.cell]:
            raise BoardExportError(f"clue {clue.cell}: a number stands on a floor cell only")
        if clue.cell in seen:
            raise BoardExportError(f"clue {clue.cell}: the cell has two numbers")
        seen.add(clue.cell)
    if not lies:
        if any(clue.liar for clue in clues):
            raise BoardExportError("a false Party record needs --lies")
        return
    for row in sorted({clue.cell // board.cols for clue in clues}):
        liars = sum(clue.liar for clue in clues if clue.cell // board.cols == row)
        if liars != 1:
            raise BoardExportError(
                f"row {row}: it has {liars} false Party records; a row with numbers has exactly one"
            )


def _parse_clue(text: str, truth: tuple[int, ...]) -> Clue:
    cell_text, _, offset_text = text.partition(":")
    cell = int(cell_text)
    if not 0 <= cell < len(truth):
        raise BoardExportError(f"clue {text}: cell {cell} is off the board")
    offset = int(offset_text) if offset_text else 0
    if offset not in (-1, 0, 1):
        raise BoardExportError(f"clue {text}: a Party record is off by exactly one")
    shown = truth[cell] + offset
    if shown < 0:
        raise BoardExportError(f"clue {text}: a count can't be negative")
    return Clue(cell=cell, shown=shown, liar=offset != 0)


def main() -> int:
    parser = argparse.ArgumentParser(description="Export a board and its solve for the videos.")
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--training", type=int, help="a training record's level (1 to 4)")
    source.add_argument("--layout", nargs="+", help="rows of '#' wall, 'C' camera, '.' floor")
    parser.add_argument("--clue", action="append", default=[], help="cell, or cell:+1 / cell:-1")
    parser.add_argument("--lies", action="store_true", help="the board has Party records")
    parser.add_argument(
        "--move", action="append", default=[], help="select/clear/mark/stamp:cell, played first"
    )
    parser.add_argument("--out", type=Path, help="where to write the JSON (default: stdout)")
    args = parser.parse_args()

    try:
        script = tuple(parse_move(text) for text in args.move)
        if args.training is not None:
            game = training_game(args.training)
            export = export_game(game, f"training {args.training}", script)
        else:
            game = drawn_game(args.layout, args.clue, lies=args.lies)
            export = export_game(game, "drawn board", script)
    except (BoardExportError, UnknownLevelError, InvalidMoveError, ValueError) as error:
        print(f"Refusing: {error}", file=sys.stderr)
        return 1

    text = export.model_dump_json(by_alias=True, indent=2) + "\n"
    if args.out is None:
        sys.stdout.write(text)
    else:
        args.out.write_text(text, encoding="utf-8")
        print(f"Wrote {len(export.steps)} steps to {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
