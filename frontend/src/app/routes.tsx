import { Navigate, type RouteObject } from "react-router-dom";

import LoginPage from "../features/auth/LoginPage";
import ManualEntryPage from "../features/manual/ManualEntryPage";
import PracticePage from "../features/practice/PracticePage";
import SummaryPage from "../features/summary/SummaryPage";
import SessionDetailPage from "../features/stats/SessionDetailPage";
import StatsPage from "../features/stats/StatsPage";

export const appRoutes: RouteObject[] = [
  { path: "/", element: <Navigate to="/practice" replace /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/practice", element: <PracticePage /> },
  { path: "/summary", element: <SummaryPage /> },
  { path: "/manual", element: <ManualEntryPage /> },
  { path: "/stats", element: <StatsPage /> },
  { path: "/stats/session/:id", element: <SessionDetailPage /> },
];
