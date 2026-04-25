import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.session_manager import session_manager


@pytest.fixture(autouse=True)
def _reset_session_state() -> None:
    session_manager.reset()


def _manual_payload(
    user_id: int,
    start_time: str = '2026-04-25T10:00:00+00:00',
    end_time: str = '2026-04-25T10:30:00+00:00',
) -> dict:
    return {
        'user_id': user_id,
        'start_time': start_time,
        'end_time': end_time,
        'songs': [
            {'song_id': 1, 'total_rounds': 3, 'total_seconds': 600},
            {'song_id': 2, 'total_rounds': 2},
        ],
    }


def test_manual_session_creation_and_stats_endpoints() -> None:
    client = TestClient(app)

    created = client.post('/sessions/manual', json=_manual_payload(user_id=501))

    assert created.status_code == 200
    created_body = created.json()
    assert 'id' in created_body
    assert created_body['status'] == 'finished'
    assert created_body['summary']['recognition_state'] == 'ok'
    assert isinstance(created_body['summary']['songs'], list)

    calendar = client.get('/stats/calendar', params={'user_id': 501})
    assert calendar.status_code == 200
    calendar_body = calendar.json()
    assert calendar_body['user_id'] == 501
    assert isinstance(calendar_body['days'], list)
    assert len(calendar_body['days']) == 1
    assert set(calendar_body['days'][0].keys()) == {'date', 'session_count', 'total_seconds'}
    assert calendar_body['days'][0]['session_count'] == 1
    assert calendar_body['days'][0]['total_seconds'] == 1800

    songs = client.get('/stats/songs', params={'user_id': 501})
    assert songs.status_code == 200
    songs_body = songs.json()
    assert songs_body['user_id'] == 501
    assert isinstance(songs_body['songs'], list)
    assert {item['song_id'] for item in songs_body['songs']} == {1, 2}
    assert all({'song_id', 'total_rounds', 'total_seconds'} <= item.keys() for item in songs_body['songs'])

    sessions = client.get('/stats/sessions', params={'user_id': 501})
    assert sessions.status_code == 200
    sessions_body = sessions.json()
    assert sessions_body['user_id'] == 501
    assert isinstance(sessions_body['sessions'], list)
    assert len(sessions_body['sessions']) == 1
    session_row = sessions_body['sessions'][0]
    assert session_row['id'] == created_body['id']
    assert {'id', 'status', 'start_time', 'end_time', 'total_seconds', 'recognition_state', 'songs'} <= session_row.keys()
    assert session_row['recognition_state'] == 'ok'


def test_manual_invalid_time_range_returns_422() -> None:
    client = TestClient(app)

    resp = client.post(
        '/sessions/manual',
        json=_manual_payload(
            user_id=501,
            start_time='2026-04-25T10:30:00+00:00',
            end_time='2026-04-25T10:00:00+00:00',
        ),
    )

    assert resp.status_code == 422
    assert resp.json() == {'detail': {'code': 'INVALID_TIME_RANGE'}}


def test_manual_mixed_or_invalid_timezone_returns_422() -> None:
    client = TestClient(app)

    mixed = client.post(
        '/sessions/manual',
        json=_manual_payload(
            user_id=501,
            start_time='2026-04-25T10:00:00+00:00',
            end_time='2026-04-25T10:30:00+08:00',
        ),
    )
    invalid = client.post(
        '/sessions/manual',
        json=_manual_payload(
            user_id=501,
            start_time='2026-04-25T10:00:00',
            end_time='2026-04-25T10:30:00+00:00',
        ),
    )

    assert mixed.status_code == 422
    assert mixed.json() == {'detail': {'code': 'INVALID_TIMEZONE'}}
    assert invalid.status_code == 422
    assert invalid.json() == {'detail': {'code': 'INVALID_TIMEZONE'}}


def test_stats_filtering_by_user_excludes_other_users() -> None:
    client = TestClient(app)

    first = client.post('/sessions/manual', json=_manual_payload(user_id=501))
    second = client.post(
        '/sessions/manual',
        json=_manual_payload(
            user_id=999,
            start_time='2026-04-26T09:00:00+00:00',
            end_time='2026-04-26T09:20:00+00:00',
        ),
    )
    assert first.status_code == 200
    assert second.status_code == 200

    calendar_501 = client.get('/stats/calendar', params={'user_id': 501})
    songs_501 = client.get('/stats/songs', params={'user_id': 501})
    sessions_501 = client.get('/stats/sessions', params={'user_id': 501})

    assert calendar_501.status_code == 200
    assert songs_501.status_code == 200
    assert sessions_501.status_code == 200

    assert len(calendar_501.json()['days']) == 1
    assert calendar_501.json()['days'][0]['session_count'] == 1
    assert len(songs_501.json()['songs']) == 2
    assert len(sessions_501.json()['sessions']) == 1
    assert sessions_501.json()['sessions'][0]['id'] == first.json()['id']
