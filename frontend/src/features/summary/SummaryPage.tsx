import { useState } from "react";

import { apiRequest } from "../../shared/api/client";

type SongRow = {
  song_id: number;
  total_rounds: number;
};

export default function SummaryPage() {
  const [sessionId, setSessionId] = useState(1);
  const [songs, setSongs] = useState<SongRow[]>([{ song_id: 1, total_rounds: 1 }]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiRequest(`/sessions/${sessionId}/summary`, "PATCH", { songs });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="practice-page">
      <h1>总结编辑</h1>
      <p className="subtitle">校准每首曲目的遍数后保存</p>

      <label htmlFor="summary-session-id">会话 ID</label>
      <input
        id="summary-session-id"
        min={1}
        onChange={(event) => setSessionId(Number(event.target.value) || 1)}
        type="number"
        value={sessionId}
      />

      {songs.map((song, index) => (
        <div key={song.song_id}>
          <label htmlFor={`rounds-${song.song_id}`}>曲目 {song.song_id} 遍数</label>
          <input
            id={`rounds-${song.song_id}`}
            min={1}
            onChange={(event) => {
              const next = [...songs];
              next[index] = {
                ...next[index],
                total_rounds: Number(event.target.value) || 1,
              };
              setSongs(next);
            }}
            type="number"
            value={song.total_rounds}
          />
        </div>
      ))}

      <button className="primary-action" disabled={saving} onClick={handleSave} type="button">
        保存
      </button>
    </main>
  );
}
