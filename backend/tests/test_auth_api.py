from fastapi.testclient import TestClient

from app.main import app


def test_sms_send_success() -> None:
    client = TestClient(app)
    resp = client.post("/auth/sms/send", json={"phone": "13800000000"})
    assert resp.status_code == 200
    assert resp.json() == {"sent": True, "mock_code": "123456"}


def test_sms_login_success() -> None:
    client = TestClient(app)
    resp = client.post(
        "/auth/sms/login",
        json={"phone": "13800000000", "code": "123456"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["user"]["phone"] == "13800000000"


def test_sms_login_invalid_code() -> None:
    client = TestClient(app)
    resp = client.post(
        "/auth/sms/login",
        json={"phone": "13800000000", "code": "000000"},
    )
    assert resp.status_code == 422
    body = resp.json()
    assert isinstance(body.get("detail"), list)
    assert body["detail"][0]["loc"] == ["body", "code"]
    assert body["detail"][0]["type"] == "value_error.invalid_sms_code"


def test_sms_send_blank_phone_validation() -> None:
    client = TestClient(app)
    resp = client.post("/auth/sms/send", json={"phone": ""})
    assert resp.status_code == 422
    assert isinstance(resp.json().get("detail"), list)


def test_sms_login_missing_code_validation() -> None:
    client = TestClient(app)
    resp = client.post("/auth/sms/login", json={"phone": "13800000000"})
    assert resp.status_code == 422
    assert isinstance(resp.json().get("detail"), list)
