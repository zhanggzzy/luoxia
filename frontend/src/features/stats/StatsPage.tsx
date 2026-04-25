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

    load().catch(() => {
      setCalendarDays([]);
      setSongsSummary([]);
      setSessions([]);
    });
  }, []);

  return (
    <main className="practice-page">
      <h1>统计</h1>
      <PracticeCalendar days={calendarDays} />

      <section>
        <h2>曲目汇总</h2>
        <ul>
          {songsSummary.map((song) => (
            <li key={song.song_id}>{`曲目 ${song.song_id} · ${song.total_rounds} 遍`}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>会话列表</h2>
        <ul>
          {sessions.map((session) => (
            <li key={session.id}>
              <Link to={`/stats/session/${session.id}`}>{`会话 #${session.id}`}</Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
