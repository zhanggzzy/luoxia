import { BrowserRouter, useRoutes } from "react-router-dom";

import { appRoutes } from "./app/routes";
import "./styles.css";

function AppRouter() {
  return useRoutes(appRoutes);
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <AppRouter />
      </div>
    </BrowserRouter>
  );
}
