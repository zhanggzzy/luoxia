import { useState } from "react";

import { apiRequest } from "../../shared/api/client";

export default function ManualEntryPage() {
  const [startTime, setStartTime] = useState("2026-04-25T10:00:00+00:00");
  const [endTime, setEndTime] = useState("2026-04-25T10:30:00+00:00");
  const [songId, setSongId] = useState(1);
  const [totalRounds, setTotalRounds] = useState(1);

  const handleSubmit = async () => {
    await apiRequest("/sessions/manual", "POST", {
      user_id: 1,
      start_time: startTime,
      end_time: endTime,
      songs: [{ song_id: songId, total_rounds: totalRounds }],
    });
  };

  return (
    <main className="practice-page">
      <h1>手动补录</h1>
      <p className="subtitle">填写开始结束时间与练习遍数</p>
      <label htmlFor="manual-start">开始时间</label>
      <input id="manual-start" onChange={(event) => setStartTime(event.target.value)} type="text" value={startTime} />
      <label htmlFor="manual-end">结束时间</label>
      <input id="manual-end" onChange={(event) => setEndTime(event.target.value)} type="text" value={endTime} />
      <label htmlFor="manual-song">曲目 ID</label>
      <input
        id="manual-song"
        min={1}
        onChange={(event) => setSongId(Number(event.target.value) || 1)}
        type="number"
        value={songId}
      />
      <label htmlFor="manual-rounds">遍数</label>
      <input
        id="manual-rounds"
        min={1}
        onChange={(event) => setTotalRounds(Number(event.target.value) || 1)}
        type="number"
        value={totalRounds}
      />
      <button className="primary-action" onClick={handleSubmit} type="button">
        提交补录
      </button>
    </main>
  );
}
