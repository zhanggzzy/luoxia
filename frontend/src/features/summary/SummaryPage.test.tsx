import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import SummaryPage from "./SummaryPage";
import { apiRequest } from "../../shared/api/client";

vi.mock("../../shared/api/client", () => ({
  apiRequest: vi.fn(() => Promise.resolve({})),
}));

describe("SummaryPage", () => {
  it("edits rounds and triggers PATCH save", async () => {
    const user = userEvent.setup();
    render(<SummaryPage />);

    const roundsInput = screen.getByLabelText("曲目 1 遍数");
    await user.clear(roundsInput);
    await user.type(roundsInput, "4");

    await user.click(screen.getByRole("button", { name: "保存" }));

    expect(apiRequest).toHaveBeenCalledWith("/sessions/1/summary", "PATCH", {
      songs: [{ song_id: 1, total_rounds: 4 }],
    });
  });
});
