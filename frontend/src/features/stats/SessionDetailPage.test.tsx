import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SessionDetailPage from "./SessionDetailPage";
import { apiRequest } from "../../shared/api/client";

vi.mock("../../shared/api/client", () => ({
  apiRequest: vi.fn((path: string, method?: string) => {
    if (!method || method === "GET") {
      return Promise.resolve({ recognition_state: "pending_calibration", songs: [{ song_id: 1, total_rounds: 2 }] });
    }
    return Promise.resolve({});
  }),
}));

describe("SessionDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows calibration hint for pending_calibration state", async () => {
    render(
      <MemoryRouter initialEntries={["/stats/session/12"]}>
        <Routes>
          <Route element={<SessionDetailPage initialState="pending_calibration" />} path="/stats/session/:id" />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("识别结果待校准")).toBeInTheDocument();
  });

  it("edits rounds and saves session summary", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/stats/session/9"]}>
        <Routes>
          <Route element={<SessionDetailPage />} path="/stats/session/:id" />
        </Routes>
      </MemoryRouter>
    );

    const input = await screen.findByLabelText("次数");
    fireEvent.change(input, { target: { value: "5" } });
    await user.click(screen.getByRole("button", { name: /保存/ }));

    expect(apiRequest).toHaveBeenLastCalledWith("/sessions/9/summary", "PATCH", {
      songs: [{ song_id: 1, total_rounds: 5 }],
      recognition_state: "pending_calibration",
    });
  });
});
