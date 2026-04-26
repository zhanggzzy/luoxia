import { Button, Card, Form, Input, Typography } from "antd";
import { Link, useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="page-wrap center-page">
      <Card variant="borderless" title="手机号登录" style={{ width: "100%", maxWidth: 480 }}>
        <Form layout="vertical" onFinish={() => navigate("/practice")}> 
          <Form.Item label="手机号" name="phone" rules={[{ required: true, message: "请输入手机号" }]}>
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item label="验证码" name="code" rules={[{ required: true, message: "请输入验证码" }]}>
            <Input placeholder="123456" />
          </Form.Item>
          <Button block htmlType="submit" size="large" type="primary">
            登录
          </Button>
        </Form>
        <Typography.Paragraph style={{ marginTop: 12 }} type="secondary">
          先体验可直接进入 <Link to="/practice">练习页</Link>
        </Typography.Paragraph>
      </Card>
    </div>
  );
}

