from typing import Literal


RecognitionState = Literal["ok", "pending_calibration", "network_issue"]


class CalibrationService:
    _valid_states = {"ok", "pending_calibration", "network_issue"}

    def resolve_state_after_summary_edit(
        self, current_state: str, requested_state: RecognitionState | None
    ) -> RecognitionState:
        self._validate_state(current_state)
        if requested_state is not None:
            self._validate_state(requested_state)
            return requested_state
        return "ok"

    def _validate_state(self, state: str) -> None:
        if state not in self._valid_states:
            raise ValueError(f"unsupported recognition_state: {state}")
