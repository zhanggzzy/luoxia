import pytest

from app.services.summary import SummaryService


def test_merge_same_song_segments_into_summary() -> None:
    service = SummaryService()
    segments = [
        {"song_id": 1, "seconds": 120, "round_index": 1},
        {"song_id": 1, "seconds": 90, "round_index": 2},
        {"song_id": 2, "seconds": 80, "round_index": 1},
    ]

    result = service.aggregate(segments)

    assert result[1]["total_rounds"] == 2
    assert result[1]["total_seconds"] == 210
    assert result[2]["total_rounds"] == 1
    assert result[2]["total_seconds"] == 80


def test_aggregate_returns_empty_summary_for_empty_input() -> None:
    service = SummaryService()

    assert service.aggregate([]) == {}


def test_aggregate_raises_for_negative_seconds() -> None:
    service = SummaryService()
    segments = [{"song_id": 1, "seconds": -1, "round_index": 1}]

    with pytest.raises(ValueError, match="negative seconds"):
        service.aggregate(segments)


def test_aggregate_raises_for_missing_required_keys() -> None:
    service = SummaryService()
    segments = [{"song_id": 1, "seconds": 10}]

    with pytest.raises(ValueError, match="missing required keys"):
        service.aggregate(segments)


def test_aggregate_raises_for_invalid_song_id() -> None:
    service = SummaryService()
    segments = [{"song_id": 0, "seconds": 10, "round_index": 1}]

    with pytest.raises(ValueError, match="invalid song_id"):
        service.aggregate(segments)


@pytest.mark.parametrize("round_index", [0, "one"])
def test_aggregate_raises_for_invalid_round_index(round_index: object) -> None:
    service = SummaryService()
    segments = [{"song_id": 1, "seconds": 10, "round_index": round_index}]

    with pytest.raises(ValueError, match="round_index"):
        service.aggregate(segments)
