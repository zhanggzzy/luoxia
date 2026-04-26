import { Alert, Card, List, Space, Spin, Tag, Typography } from "antd";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiRequest } from "../../shared/api/client";
import PracticeCalendar from "./components/PracticeCalendar";

type CalendarDay = {
  date: string;
  session_count: number;
  total_seconds: number;
};

type SongSummary = {
  song_id: number;
  total_rounds: number;
  total_seconds: number;
};

type SessionSummaryRow = {
  id: number;
  recognition_state: string;
};

export default function StatsPage() {
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [songsSummary, setSongsSummary] = useState<SongSummary[]>([]);
  const [sessions, setSessions] = useState<SessionSummaryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [calendarRes, songsRes, sessionsRes] = await Promise.all([
        apiRequest<{ days: CalendarDay[] }>("/stats/calendar?user_id=1"),
        apiRequest<{ songs: SongSummary[] }>("/stats/songs?user_id=1"),
        apiRequest<{ sessions: SessionSummaryRow[] }>("/stats/sessions?user_id=1"),
      ]);
      setCalendarDays(calendarRes.days ?? []);
      setSongsSummary(songsRes.songs ?? []);
      setSessions(sessionsRes.sessions ?? []);
    };

    load()
      .catch(() => {
        setCalendarDays([]);
        setSongsSummary([]);
        setSessions([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-wrap center-page">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="page-wrap stack-gap">
      <Typography.Title level={2} style={{ marginBottom: 0 }}>
        统计
      </Typography.Title>
      <PracticeCalendar days={calendarDays} />

      <Card size="small" title="曲目汇总">
        {songsSummary.length === 0 ? (
          <Alert message="暂无曲目数据" type="info" />
        ) : (
          <List
            dataSource={songsSummary}
            renderItem={(song) => (
              <List.Item>
                <Space>
                  <Tag color="purple">{`曲目 ${song.song_id}`}</Tag>
                  <span>{`${song.total_rounds} 遍`}</span>
                  <span>{`${song.total_seconds} 秒`}</span>
                </Space>
              </List.Item>
            )}
          />
        )}
      </Card>

      <Card size="small" title="会话列表">
        {sessions.length === 0 ? (
          <Alert message="暂无会话记录" type="info" />
        ) : (
          <List
            dataSource={sessions}
            renderItem={(session) => (
              <List.Item>
                <Space>
                  <Link to={`/stats/session/${session.id}`}>{`会话 #${session.id}`}</Link>
                  <Tag color={session.recognition_state === "ok" ? "green" : "orange"}>{session.recognition_state}</Tag>
                </Space>
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
}
