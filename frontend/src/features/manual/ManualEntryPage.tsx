import { Button, Card, DatePicker, Form, InputNumber, Space, Typography, message } from "antd";
import dayjs from "dayjs";
import { useState } from "react";

import { apiRequest } from "../../shared/api/client";

export default function ManualEntryPage() {
  const [startTime, setStartTime] = useState(dayjs("2026-04-25T10:00:00+00:00"));
  const [endTime, setEndTime] = useState(dayjs("2026-04-25T10:30:00+00:00"));
  const [songId, setSongId] = useState(1);
  const [totalRounds, setTotalRounds] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await apiRequest("/sessions/manual", "POST", {
        user_id: 1,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        songs: [{ song_id: songId, total_rounds: totalRounds }],
      });
      message.success("补录已提交");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrap">
      <Card variant="borderless" title="手动补录">
        <Typography.Paragraph type="secondary">填写开始结束时间与练习遍数</Typography.Paragraph>
        <Form layout="vertical">
          <Space direction="vertical" size={12} style={{ width: "100%" }}>
            <Form.Item label="开始时间">
              <DatePicker
                onChange={(value) => value && setStartTime(value)}
                showTime
                style={{ width: "100%" }}
                value={startTime}
              />
            </Form.Item>
            <Form.Item label="结束时间">
              <DatePicker
                onChange={(value) => value && setEndTime(value)}
                showTime
                style={{ width: "100%" }}
                value={endTime}
              />
            </Form.Item>
            <Form.Item label="曲目 ID">
              <InputNumber min={1} onChange={(value) => setSongId(Number(value) || 1)} style={{ width: "100%" }} value={songId} />
            </Form.Item>
            <Form.Item label="遍数">
              <InputNumber
                min={1}
                onChange={(value) => setTotalRounds(Number(value) || 1)}
                style={{ width: "100%" }}
                value={totalRounds}
              />
            </Form.Item>
            <Button block loading={submitting} onClick={handleSubmit} size="large" type="primary">
              提交补录
            </Button>
          </Space>
        </Form>
      </Card>
    </div>
  );
}

