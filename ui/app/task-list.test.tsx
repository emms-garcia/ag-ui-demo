import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { cleanup, resetAgent, respondWith } from "../test/fake-agent";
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
});
