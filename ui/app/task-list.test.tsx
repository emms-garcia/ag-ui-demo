import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { agent, resetAgent, respondWith } from "../test/fake-agent";
import { TaskList } from "./task-list";

describe("TaskList", () => {
  beforeEach(resetAgent);
  afterEach(cleanup);

  it("loads the tasks into the list", async () => {
    respondWith([{ id: 1, title: "buy milk", done: false }]);
    render(<TaskList />);
    expect(await screen.findByText("buy milk")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/tasks");
  });

  it("says when there are no tasks", () => {
    render(<TaskList />);
    expect(screen.getByText(/No tasks yet/)).toBeInTheDocument();
  });

  it("disables Add until there is a title", async () => {
    render(<TaskList />);
    const add = screen.getByRole("button", { name: "Add" });
    expect(add).toBeDisabled();
    await userEvent.type(screen.getByPlaceholderText("Add a task"), "   ");
    expect(add).toBeDisabled();
    await userEvent.type(screen.getByPlaceholderText("Add a task"), "buy milk");
    expect(add).toBeEnabled();
  });

  it("keeps what the agent added while a task was being added", async () => {
    render(<TaskList />);
    let respond: (task: unknown) => void = () => {};
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => (respond = (task) => resolve({ json: () => task })))));
    await userEvent.type(screen.getByPlaceholderText("Add a task"), "buy milk{Enter}");
    act(() => agent.setState({ tasks: [{ id: 1, title: "call the dentist", done: false }] }));
    await act(async () => respond({ id: 2, title: "buy milk", done: false }));
    expect(screen.getByText("call the dentist")).toBeInTheDocument();
    expect(screen.getByText("buy milk")).toBeInTheDocument();
  });

  it("adds a task before the list has loaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValueOnce(new Promise(() => {})).mockResolvedValue({ json: () => ({ id: 1, title: "buy milk", done: false }) }));
    render(<TaskList />);
    await userEvent.type(screen.getByPlaceholderText("Add a task"), "buy milk{Enter}");
    expect(await screen.findByText("buy milk")).toBeInTheDocument();
  });
});
