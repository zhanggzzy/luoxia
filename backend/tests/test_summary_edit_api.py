import pytest
from fastapi.testclient import TestClient

from app.api import sessions as sessions_api
from app.main import app


def _start_session(client: TestClient) -> int:
    started = client.post('/sessions/start', json={'user_id': 1})
    assert started.status_code == 200
    return started.json()['id']


def _create_finished_session(client: TestClient) -> int:
    sid = _start_session(client)
    stopped = client.post(f'/sessions/{sid}/stop')
    assert stopped.status_code == 200
    return sid


def test_get_and_edit_session_summary() -> None:
    client = TestClient(app)
    sid = _create_finished_session(client)

    fetched = client.get(f'/sessions/{sid}/summary')
    assert fetched.status_code == 200
    assert fetched.json()['recognition_state'] == 'pending_calibration'
    assert fetched.json()['songs'] == []

    patched = client.patch(
        f'/sessions/{sid}/summary',
        json={
            'songs': [
                {'song_id': 1, 'total_rounds': 4, 'total_seconds': 300},
                {'song_id': 2, 'total_rounds': 2},
            ]
        },
    )
    assert patched.status_code == 200
    body = patched.json()
    assert body['recognition_state'] == 'ok'
    assert body['songs'][0] == {'song_id': 1, 'total_rounds': 4, 'total_seconds': 300}
    assert body['songs'][1] == {'song_id': 2, 'total_rounds': 2}

    refetched = client.get(f'/sessions/{sid}/summary')
    assert refetched.status_code == 200
    assert refetched.json() == body


def test_summary_state_transition_between_supported_values() -> None:
    client = TestClient(app)
    sid = _create_finished_session(client)

    to_network_issue = client.patch(
        f'/sessions/{sid}/summary',
        json={
            'songs': [{'song_id': 1, 'total_rounds': 1}],
            'recognition_state': 'network_issue',
        },
    )
    assert to_network_issue.status_code == 200
    assert to_network_issue.json()['recognition_state'] == 'network_issue'

    to_ok = client.patch(
        f'/sessions/{sid}/summary',
        json={'songs': [{'song_id': 1, 'total_rounds': 2}]},
    )
    assert to_ok.status_code == 200
    assert to_ok.json()['recognition_state'] == 'ok'


def test_get_summary_before_stop_returns_409() -> None:
    client = TestClient(app)
    sid = _start_session(client)

    resp = client.get(f'/sessions/{sid}/summary')

    assert resp.status_code == 409
    assert resp.json() == {'detail': {'code': 'SUMMARY_NOT_READY'}}


def test_patch_summary_before_stop_returns_409() -> None:
    client = TestClient(app)
    sid = _start_session(client)

    resp = client.patch(
        f'/sessions/{sid}/summary',
        json={'songs': [{'song_id': 1, 'total_rounds': 1}]},
    )

    assert resp.status_code == 409
    assert resp.json() == {'detail': {'code': 'SUMMARY_NOT_READY'}}


def test_summary_routes_unknown_session_return_404() -> None:
    client = TestClient(app)

    get_resp = client.get('/sessions/999999/summary')
    patch_resp = client.patch(
        '/sessions/999999/summary',
        json={'songs': [{'song_id': 1, 'total_rounds': 1}]},
    )

    assert get_resp.status_code == 404
    assert get_resp.json() == {'detail': {'code': 'SESSION_NOT_FOUND'}}
    assert patch_resp.status_code == 404
    assert patch_resp.json() == {'detail': {'code': 'SESSION_NOT_FOUND'}}


@pytest.mark.parametrize(
    'songs',
    [
        [{'song_id': 0, 'total_rounds': 1}],
        [{'song_id': 1, 'total_rounds': 0}],
        [{'song_id': 1, 'total_rounds': 1, 'total_seconds': -1}],
    ],
)
def test_patch_summary_with_invalid_body_constraints_returns_422(songs: list[dict]) -> None:
    client = TestClient(app)
    sid = _create_finished_session(client)

    resp = client.patch(f'/sessions/{sid}/summary', json={'songs': songs})

    assert resp.status_code == 422


def test_patch_summary_with_invalid_stored_current_state_returns_500() -> None:
    client = TestClient(app)
    sid = _create_finished_session(client)

    sessions_api.session_manager._sessions[sid].summary['recognition_state'] = 'bad_state'

    resp = client.patch(
        f'/sessions/{sid}/summary',
        json={'songs': [{'song_id': 1, 'total_rounds': 1}]},
    )

    assert resp.status_code == 500
    assert resp.json()['detail']['code'] == 'INVALID_STORED_RECOGNITION_STATE'
