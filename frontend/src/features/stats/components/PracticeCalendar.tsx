import { Card, Table, Tag } from "antd";

type PracticeCalendarProps = {
  days: Array<{ date: string; session_count: number; total_seconds: number }>;
};

export default function PracticeCalendar({ days }: PracticeCalendarProps) {
  return (
    <Card className="muted-card" size="small" title="练习日历">
      <Table
        columns={[
          { dataIndex: "date", key: "date", title: "日期" },
          {
            dataIndex: "session_count",
            key: "session_count",
            render: (value: number) => <Tag color="cyan">{`${value} 次`}</Tag>,
            title: "会话数",
          },
          {
            dataIndex: "total_seconds",
            key: "total_seconds",
            render: (value: number) => <Tag color="geekblue">{`${value} 秒`}</Tag>,
            title: "总时长",
          },
        ]}
        dataSource={days.map((item) => ({ ...item, key: item.date }))}
        pagination={false}
        size="small"
      />
    </Card>
  );
}
