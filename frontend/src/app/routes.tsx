import { Navigate, type RouteObject } from "react-router-dom";

import LoginPage from "../features/auth/LoginPage";
import PracticePage from "../features/practice/PracticePage";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="practice-page">
      <h1>{title}</h1>
      <p className="subtitle">页面开发中</p>
    </main>
  );
}

export const appRoutes: RouteObject[] = [
  { path: "/", element: <Navigate to="/practice" replace /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/practice", element: <PracticePage /> },
  { path: "/manual", element: <PlaceholderPage title="手动补录" /> },
  { path: "/stats", element: <PlaceholderPage title="统计" /> },
];
