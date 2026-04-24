class SummaryService:
    def aggregate(self, segments: list[dict]) -> dict[int, dict[str, int]]:
        if not segments:
            return {}

        summary: dict[int, dict[str, int]] = {}
        for idx, segment in enumerate(segments):
            self._validate_segment(segment, idx)
            song_id = int(segment["song_id"])
            song_total = summary.setdefault(song_id, {"total_rounds": 0, "total_seconds": 0})
            song_total["total_rounds"] += 1
            song_total["total_seconds"] += int(segment["seconds"])
        return summary

    @staticmethod
    def _validate_segment(segment: dict, idx: int) -> None:
        required_keys = {"song_id", "seconds", "round_index"}
        missing = required_keys.difference(segment.keys())
        if missing:
            raise ValueError(f"Segment at index {idx} is missing required keys: {sorted(missing)}")

        try:
            song_id = int(segment["song_id"])
        except (TypeError, ValueError):
            raise ValueError(f"Segment at index {idx} has invalid song_id: {segment['song_id']!r}") from None

        if song_id <= 0:
            raise ValueError(f"Segment at index {idx} has invalid song_id: {segment['song_id']!r}")

        try:
            seconds = int(segment["seconds"])
        except (TypeError, ValueError):
            raise ValueError(f"Segment at index {idx} has invalid seconds: {segment['seconds']!r}") from None

        if seconds < 0:
            raise ValueError(f"Segment at index {idx} has negative seconds: {seconds}")

        round_index = segment["round_index"]
        if not isinstance(round_index, int) or isinstance(round_index, bool):
            raise ValueError(
                f"Segment at index {idx} has invalid round_index type: {round_index!r}; expected int >= 1"
            )

        if round_index < 1:
            raise ValueError(f"Segment at index {idx} has invalid round_index: {round_index}; expected >= 1")
