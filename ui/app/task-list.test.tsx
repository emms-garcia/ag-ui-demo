import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TaskList } from "./task-list";

type Task = { id: number; title: string; done: boolean };

// A stand-in for the agent's shared state, which useAgent returns.
const agent = { state: { tasks: [] as Task[] }, setState: vi.fn() };

vi.mock("@copilotkit/react-core/v2", () => ({ useAgent: () => ({ agent }) }));

function respondWith(body: unknown) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: () => Promise.resolve(body) }));
}

describe("TaskList", () => {
  beforeEach(() => {
    agent.state = { tasks: [] };
    agent.setState.mockReset();
    respondWith([]);
  });

  it("loads the tasks into the agent's state", async () => {
    const tasks = [{ id: 1, title: "buy milk", done: false }];
    respondWith(tasks);
    render(<TaskList />);
    await waitFor(() => expect(agent.setState).toHaveBeenCalledWith({ tasks }));
    expect(fetch).toHaveBeenCalledWith("/api/tasks");
  });

  it("shows the tasks in the agent's state", () => {
    agent.state = { tasks: [{ id: 1, title: "buy milk", done: false }, { id: 2, title: "call the dentist", done: true }] };
    render(<TaskList />);
    expect(screen.getByText("buy milk")).not.toHaveClass("line-through");
    expect(screen.getByText("call the dentist")).toHaveClass("line-through");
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

  it("adds a task to the list and clears the box", async () => {
    agent.state = { tasks: [{ id: 1, title: "call the dentist", done: false }] };
    render(<TaskList />);
    respondWith({ id: 2, title: "buy milk", done: false });
    const input = screen.getByPlaceholderText("Add a task");
    await userEvent.type(input, "buy milk{Enter}");
    expect(fetch).toHaveBeenCalledWith("/api/tasks", expect.objectContaining({ method: "POST", body: JSON.stringify({ title: "buy milk" }) }));
    expect(agent.setState).toHaveBeenLastCalledWith({
      tasks: [
        { id: 1, title: "call the dentist", done: false },
        { id: 2, title: "buy milk", done: false },
      ],
    });
    expect(input).toHaveValue("");
  });
});
