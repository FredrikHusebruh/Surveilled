import pytest

from app.schemas.games import CellView, GivenCell, ObservationCell
from app.services.training_records import TRAINING_LEVELS, training_record
from scripts.export_board import (
    BoardExportError,
    drawn_game,
    export_game,
    parse_move,
    training_game,
)


@pytest.mark.parametrize("level", TRAINING_LEVELS)
def test_a_training_export_marks_every_camera_and_clears_every_safe_cell(level: int) -> None:
    board = training_record(level).puzzle.board
    export = export_game(training_game(level), f"training {level}")

    marked = {step.cell for step in export.steps if step.move == "mark"}
    cleared = {cell for step in export.steps for cell in _opened(step.after.cells)}
    assert marked == {cell for cell in range(board.size) if board.cameras[cell]}
    assert cleared | _opened(export.start.cells) == set(board.safe_cells)
    assert export.steps[-1].after.status == "won"


def test_a_drawn_board_plays_like_the_training_record_it_redraws() -> None:
    # Training record III, drawn again: its Party records are the clues with an offset.
    layout = ["...C.", "CC...", ".#...", "#.#..", "..CC."]
    game = drawn_game(layout, ["16:+1", "0", "1:+1", "20:-1", "24"], lies=True)

    drawn = export_game(game, "drawn board")
    trained = export_game(training_game(3), "training 3")

    assert drawn.start.cells == trained.start.cells
    assert drawn.steps[-1].after.status == "won"


def test_a_board_that_needs_a_guess_is_refused() -> None:
    # Two cells, one camera, no numbers: nothing proves which one it is.
    with pytest.raises(BoardExportError):
        drawn_game(["C."], [], lies=False)


def test_scripted_moves_play_first_then_the_hints_file_the_record() -> None:
    # Training record III's method: the lone red 1 at 16 lies, so 21 is safe; then 20 lies.
    script = tuple(parse_move(text) for text in ("select:16", "stamp:16", "clear:21", "stamp:20"))
    export = export_game(training_game(3), "training 3", script)

    first = export.steps[:4]
    assert [(step.move, step.cell, step.hint) for step in first] == [
        ("select", 16, None),
        ("stamp", 16, None),
        ("clear", 21, None),
        ("stamp", 20, None),
    ]
    assert first[0].after == export.start
    assert first[1].after.cells[16] == GivenCell(value=1, stamped=True)
    assert first[2].after.cells[21] == ObservationCell(value=2)
    assert all(step.hint is not None for step in export.steps[4:])
    assert export.steps[-1].after.status == "won"


@pytest.mark.parametrize(
    "text",
    [
        "stamp:24",  # a true Party record
        "mark:21",  # no camera there
        "select:2",  # a hidden cell, not a number
        "clear:3",  # a camera
        "stamp:30",  # off the board
    ],
)
def test_a_wrong_scripted_move_is_refused(text: str) -> None:
    with pytest.raises(BoardExportError):
        export_game(training_game(3), "training 3", (parse_move(text),))


@pytest.mark.parametrize(
    "script",
    [
        ("mark:3", "mark:3"),  # the second mark would lift a right one
        ("stamp:16", "stamp:16"),  # the second stamp would lift a right one
    ],
)
def test_a_scripted_move_that_undoes_a_right_one_is_refused(script: tuple[str, ...]) -> None:
    with pytest.raises(BoardExportError):
        export_game(training_game(3), "training 3", tuple(parse_move(text) for text in script))


_LAYOUT_III = ["...C.", "CC...", ".#...", "#.#..", "..CC."]


@pytest.mark.parametrize(
    ("clues", "lies"),
    [
        (["3"], False),  # a number on a camera
        (["11"], False),  # a number on a wall
        (["16:+1", "16:+1", "0", "1:+1", "20:-1", "24"], True),  # two numbers on one cell
        (["16:+1", "0:+1", "1:+1", "20:-1", "24"], True),  # two liars in row 0
        (["16:+1", "0", "1", "20:-1", "24"], True),  # no liar in row 0
        (["16:+1", "0", "1:+1"], False),  # a liar without --lies
    ],
)
def test_a_drawn_board_the_game_would_never_deal_is_refused(clues: list[str], lies: bool) -> None:
    with pytest.raises(BoardExportError):
        drawn_game(_LAYOUT_III, clues, lies=lies)


@pytest.mark.parametrize("text", ["peek:3", "clear", "clear:x"])
def test_a_badly_written_move_is_refused(text: str) -> None:
    with pytest.raises(BoardExportError):
        parse_move(text)


def _opened(cells: list[CellView]) -> set[int]:
    """Cells that show a number: given at the start or cleared since."""
    return {index for index, cell in enumerate(cells) if cell.kind in ("observation", "given")}
