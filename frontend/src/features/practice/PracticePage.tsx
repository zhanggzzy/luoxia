import { PauseCircleOutlined, PlayCircleOutlined, StopOutlined } from "@ant-design/icons";
import { Button, Card, Col, Row, Space, Typography } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function PracticePage() {
  const navigate = useNavigate();
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!started || paused) {
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [started, paused]);

  const timerLabel = useMemo(() => formatSeconds(elapsedSeconds), [elapsedSeconds]);

  const handleStart = () => {
    setStarted(true);
    setPaused(false);
    setElapsedSeconds(0);
  };

  const handleEnd = () => {
    setStarted(false);
    setPaused(false);
    setElapsedSeconds(0);
    navigate("/summary");
  };

  if (!started) {
    return (
      <div className="page-wrap center-page">
        <Card title="古琴练习" variant="borderless" style={{ width: "100%" }}>
          <Typography.Paragraph type="secondary">开始一次新的练习记录</Typography.Paragraph>
          <Space direction="vertical" size={14} style={{ width: "100%" }}>
            <Button aria-label="开始练习" block icon={<PlayCircleOutlined />} onClick={handleStart} size="large" type="primary">
              开始练习
            </Button>
            <Row gutter={12}>
              <Col span={12}>
                <Button block onClick={() => navigate("/manual")}>补录</Button>
              </Col>
              <Col span={12}>
                <Button block onClick={() => navigate("/stats")}>统计</Button>
              </Col>
            </Row>
          </Space>
        </Card>
      </div>
    );
  }

  return (
    <div className="page-wrap center-page">
      <Card title="练习进行中" variant="borderless" style={{ width: "100%" }}>
        <div aria-label="timer" className="timer-number">
          {timerLabel}
        </div>
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <Button
            aria-label={paused ? "继续" : "暂停"}
            block
            icon={paused ? <PlayCircleOutlined /> : <PauseCircleOutlined />}
            onClick={() => setPaused((value) => !value)}
            size="large"
          >
            {paused ? "继续" : "暂停"}
          </Button>
          <Button aria-label="结束" block danger icon={<StopOutlined />} onClick={handleEnd} size="large" type="primary">
            结束
          </Button>
        </Space>
      </Card>
    </div>
  );
}

