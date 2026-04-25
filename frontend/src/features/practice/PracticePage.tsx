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

  const handleEnd = () => {
    setStarted(false);
    setPaused(false);
    setElapsedSeconds(0);
  };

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

  if (!started) {
    return (
      <main className="practice-page">
        <h1>古琴练习</h1>
        <p className="subtitle">开始一次新的练习记录</p>
        <button className="primary-action" onClick={() => setStarted(true)} type="button">
          开始练习
        </button>
        <div className="secondary-actions">
          <button className="secondary-action" onClick={() => navigate("/manual")} type="button">
            补录
          </button>
          <button className="secondary-action" onClick={() => navigate("/stats")} type="button">
            统计
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="practice-page">
      <h1>练习进行中</h1>
      <p className="timer" aria-label="timer">
        {timerLabel}
      </p>
      <div className="active-actions">
        <button className="secondary-action" onClick={() => setPaused((value) => !value)} type="button">
          {paused ? "继续" : "暂停"}
        </button>
        <button className="danger-action" onClick={handleEnd} type="button">
          结束
        </button>
      </div>
    </main>
  );
}
