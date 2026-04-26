import { Alert, Button, Card, Form, InputNumber, Space, Spin, Typography, message } from "antd";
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
};

function shouldShowCalibrationHint(state: string): boolean {
  return state === "pending_calibration" || state === "network_issue";
}

export default function SessionDetailPage({ initialState }: SessionDetailPageProps) {
  const params = useParams<{ id: string }>();
  const sessionId = params.id ?? "-";
  const [songs, setSongs] = useState<SongRow[]>([{ song_id: 1, total_rounds: 1 }]);
  const [currentState, setCurrentState] = useState(initialState ?? "ok");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.id) {
      setLoading(false);
      return;
    }

    apiRequest<SessionSummaryResponse>(`/sessions/${params.id}/summary`)
      .then((data) => {
        setCurrentState(data.recognition_state ?? "ok");
        if (Array.isArray(data.songs) && data.songs.length > 0) {
          setSongs(data.songs);
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleSave = async () => {
    if (!params.id) {
      return;
    }
    await apiRequest(`/sessions/${params.id}/summary`, "PATCH", {
      songs,
      recognition_state: currentState,
    });
    message.success("会话已保存");
  };

  if (loading) {
    return (
      <div className="page-wrap center-page">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="page-wrap">
      <Card variant="borderless" title={`会话详情 #${sessionId}`}>
        {shouldShowCalibrationHint(currentState) && (
          <Alert message="识别结果待校准" showIcon style={{ marginBottom: 16 }} type="warning" />
        )}

        <Typography.Paragraph type="secondary">可编辑该次练琴的曲目遍数并保存</Typography.Paragraph>

        <Form layout="vertical">
          <Space direction="vertical" style={{ width: "100%" }}>
            {songs.map((song, index) => (
              <Form.Item key={`${song.song_id}-${index}`} label="次数">
                <InputNumber
                  aria-label="次数"
                  min={1}
                  onChange={(value) => {
                    const next = [...songs];
                    next[index] = { ...next[index], total_rounds: Number(value) || 1 };
                    setSongs(next);
                  }}
                  style={{ width: "100%" }}
                  value={song.total_rounds}
                />
              </Form.Item>
            ))}
          </Space>
          <Button aria-label="保存" block onClick={handleSave} size="large" type="primary">
            保存
          </Button>
        </Form>
      </Card>
    </div>
  );
}

