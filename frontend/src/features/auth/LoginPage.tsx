import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <main className="login-page">
      <h1>登录</h1>
      <p>使用手机号继续</p>
      <button className="primary-action" type="button">
        获取验证码
      </button>
      <p>
        登录后前往 <Link to="/practice">练习页</Link>
      </p>
    </main>
  );
}
