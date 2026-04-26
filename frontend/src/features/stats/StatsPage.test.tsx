import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import StatsPage from "./StatsPage";
import { apiRequest } from "../../shared/api/client";

vi.mock("../../shared/api/client", () => ({
  apiRequest: vi.fn((path: string) => {
    if (path.includes("/stats/calendar")) {
      return Promise.resolve({ days: [{ date: "2026-04-25", session_count: 1, total_seconds: 1800 }] });
    }
    if (path.includes("/stats/songs")) {
      return Promise.resolve({ songs: [{ song_id: 1, total_rounds: 3, total_seconds: 600 }] });
    }
    return Promise.resolve({ sessions: [{ id: 1, recognition_state: "ok" }] });
  }),
}));

describe("StatsPage", () => {
  it("loads backend stats and renders sections", async () => {
    render(
      <MemoryRouter>
        <StatsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("会话 #1")).toBeInTheDocument();
    expect(screen.getByText("曲目 1")).toBeInTheDocument();
    expect(screen.getByText("3 遍")).toBeInTheDocument();
    expect(apiRequest).toHaveBeenCalledWith("/stats/calendar?user_id=1");
    expect(apiRequest).toHaveBeenCalledWith("/stats/songs?user_id=1");
    expect(apiRequest).toHaveBeenCalledWith("/stats/sessions?user_id=1");
  });
});
