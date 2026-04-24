from fastapi.testclient import TestClient

from app.main import app


def test_session_lifecycle() -> None:
    client = TestClient(app)

    started = client.post("/sessions/start", json={"user_id": 1})
    assert started.status_code == 200
    sid = started.json()["id"]

    paused = client.post(f"/sessions/{sid}/pause")
    assert paused.status_code == 200
    assert paused.json()["status"] == "paused"

    resumed = client.post(f"/sessions/{sid}/resume")
    assert resumed.status_code == 200
    assert resumed.json()["status"] == "active"

    stopped = client.post(f"/sessions/{sid}/stop")
    assert stopped.status_code == 200
    body = stopped.json()
    assert body["status"] == "finished"
    assert "summary" in body
    assert body["summary"]["recognition_state"] == "pending_calibration"


def test_session_not_found_returns_404() -> None:
    client = TestClient(app)
    resp = client.post("/sessions/99999/pause")
    assert resp.status_code == 404
    assert resp.json() == {"detail": {"code": "SESSION_NOT_FOUND"}}


def test_invalid_session_transition_returns_409() -> None:
    client = TestClient(app)
    started = client.post("/sessions/start", json={"user_id": 1})
    sid = started.json()["id"]

    resp = client.post(f"/sessions/{sid}/resume")
    assert resp.status_code == 409
    body = resp.json()
    assert body["detail"]["code"] == "INVALID_SESSION_STATUS"
    assert body["detail"]["expected"] == "paused"
