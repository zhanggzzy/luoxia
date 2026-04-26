import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import PracticePage from "./PracticePage";

describe("PracticePage", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows start, then pause/end, then returns to start state on end", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PracticePage />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: /开始练习/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "暂停" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "结束" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /开始练习/ }));

    expect(screen.getByRole("button", { name: /暂停/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /结束/ })).toBeInTheDocument();
    expect(screen.getByLabelText("timer")).toHaveTextContent("00:00");

    await user.click(screen.getByRole("button", { name: /结束/ }));

    expect(screen.getByRole("button", { name: /开始练习/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /暂停/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /结束/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /开始练习/ }));
    expect(screen.getByLabelText("timer")).toHaveTextContent("00:00");
  });

  it("pauses timer progression and toggles pause label", () => {
    vi.useFakeTimers();
    render(
      <MemoryRouter>
        <PracticePage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /开始练习/ }));

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByLabelText("timer")).toHaveTextContent("00:02");

    fireEvent.click(screen.getByRole("button", { name: /暂停/ }));
    expect(screen.getByRole("button", { name: /继续/ })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByLabelText("timer")).toHaveTextContent("00:02");
  });
});
