import { Button, Card, Form, InputNumber, Space, Typography, message } from "antd";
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
      message.success("保存成功");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-wrap">
      <Card variant="borderless" title="练习总结编辑">
        <Typography.Paragraph type="secondary">校准每首曲目的遍数后保存</Typography.Paragraph>

        <Form layout="vertical">
          <Form.Item label="会话 ID">
            <InputNumber min={1} onChange={(value) => setSessionId(Number(value) || 1)} style={{ width: "100%" }} value={sessionId} />
          </Form.Item>

          <Space direction="vertical" style={{ width: "100%" }}>
            {songs.map((song, index) => (
              <Form.Item key={song.song_id} label={`曲目 ${song.song_id} 遍数`}>
                <InputNumber
                  aria-label={`曲目 ${song.song_id} 遍数`}
                  min={1}
                  onChange={(value) => {
                    const next = [...songs];
                    next[index] = {
                      ...next[index],
                      total_rounds: Number(value) || 1,
                    };
                    setSongs(next);
                  }}
                  style={{ width: "100%" }}
                  value={song.total_rounds}
                />
              </Form.Item>
            ))}
          </Space>

          <Button aria-label="保存" block disabled={saving} onClick={handleSave} size="large" type="primary">
            保存
          </Button>
        </Form>
      </Card>
    </div>
  );
}

