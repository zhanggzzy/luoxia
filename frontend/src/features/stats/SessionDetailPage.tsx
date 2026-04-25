import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { apiRequest } from "../../shared/api/client";

type SongRow = {
  song_id: number;
  total_rounds: number;
  total_seconds?: number;
};

type SessionSummaryResponse = {
  recognition_state: string;
  songs: SongRow[];
};

type SessionDetailPageProps = {
  initialState?: string;
  recognitionState?: string;
};

function shouldShowCalibrationHint(state: string): boolean {
  return state === "pending_calibration" || state === "network_issue";
}

export default function SessionDetailPage({ initialState, recognitionState }: SessionDetailPageProps) {
  const params = useParams<{ id: string }>();
  const sessionId = params.id ?? "-";
  const [songs, setSongs] = useState<SongRow[]>([{ song_id: 1, total_rounds: 1 }]);
  const [currentState, setCurrentState] = useState(initialState ?? recognitionState ?? "ok");

  useEffect(() => {
    if (!params.id) {
      return;
    }

    apiRequest<SessionSummaryResponse>(`/sessions/${params.id}/summary`)
      .then((data) => {
        setCurrentState(data.recognition_state ?? "ok");
        if (Array.isArray(data.songs) && data.songs.length > 0) {
          setSongs(data.songs);
        }
      })
      .catch(() => {
        setSongs([{ song_id: 1, total_rounds: 1 }]);
      });
  }, [params.id]);

  const handleSave = async () => {
    if (!params.id) {
      return;
    }
    await apiRequest(`/sessions/${params.id}/summary`, "PATCH", {
      songs,
      recognition_state: currentState,
    });
  };

  return (
    <main className="practice-page">
      <h1>{`会话详情 #${sessionId}`}</h1>
      {shouldShowCalibrationHint(currentState) && <p className="subtitle">识别结果待校准</p>}

      {songs.map((song, index) => (
        <div key={`${song.song_id}-${index}`}>
          <label htmlFor={`detail-rounds-${index}`}>次数</label>
          <input
            id={`detail-rounds-${index}`}
            min={1}
            onChange={(event) => {
              const next = [...songs];
              next[index] = { ...next[index], total_rounds: Number(event.target.value) || 1 };
              setSongs(next);
            }}
            type="number"
            value={song.total_rounds}
          />
        </div>
      ))}

      <button className="primary-action" onClick={handleSave} type="button">
        保存
      </button>
    </main>
  );
}
