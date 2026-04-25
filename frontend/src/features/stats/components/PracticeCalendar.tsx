type PracticeCalendarProps = {
  days: Array<{ date: string; session_count: number; total_seconds: number }>;
};

export default function PracticeCalendar({ days }: PracticeCalendarProps) {
  return (
    <section>
      <h2>练习日历</h2>
      <ul>
        {days.map((day) => (
          <li key={day.date}>{`${day.date} · ${day.session_count} 次 · ${day.total_seconds} 秒`}</li>
        ))}
      </ul>
    </section>
  );
}
