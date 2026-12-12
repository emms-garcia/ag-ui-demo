import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { agent, failToRespond, neverRespond, replaceAgent, resetAgent, respondWith } from "../test/fake-agent";
import { TaskList } from "./task-list";

describe("TaskList", () => {
  beforeEach(resetAgent);
  afterEach(cleanup);

  it("loads the tasks into the list", async () => {
    respondWith([{ id: 1, title: "comprar leche", done: false }]);
    render(<TaskList />);
    expect(await screen.findByText("comprar leche")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/tasks");
  });

  it("says when there are no tasks once they've loaded", async () => {
    render(<TaskList />);
    expect(await screen.findByText(/Todavía no hay tareas/)).toBeInTheDocument();
  });

  it("disables Add until there is a title", async () => {
    render(<TaskList />);
    const add = screen.getByRole("button", { name: "Agregar" });
    expect(add).toBeDisabled();
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "   ");
    expect(add).toBeDisabled();
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche");
    expect(add).toBeEnabled();
  });

  it("keeps what the agent added while a task was being added", async () => {
    render(<TaskList />);
    let respond: (task: unknown) => void = () => {};
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => (respond = (task) => resolve({ json: () => task })))));
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    act(() => agent.setState({ tasks: [{ id: 1, title: "llamar al dentista", done: false }] }));
    await act(async () => respond({ id: 2, title: "comprar leche", done: false }));
    expect(screen.getByText("llamar al dentista")).toBeInTheDocument();
    expect(screen.getByText("comprar leche")).toBeInTheDocument();
  });

  it("adds a task before the list has loaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValueOnce(new Promise(() => {})).mockResolvedValue({ json: () => ({ id: 1, title: "comprar leche", done: false }) }));
    render(<TaskList />);
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    expect(await screen.findByText("comprar leche")).toBeInTheDocument();
  });

  it("doesn't say it's loading when the agent already has tasks", () => {
    neverRespond();
    agent.state = { tasks: [{ id: 1, title: "comprar leche", done: false }] };
    render(<TaskList />);
    expect(screen.queryByText("Cargando tus tareas…")).not.toBeInTheDocument();
  });

  it("says it's loading again while retrying", async () => {
    failToRespond();
    render(<TaskList />);
    await screen.findByRole("alert");
    neverRespond();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(screen.getByRole("status")).toHaveTextContent("Cargando tus tareas…");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says it's loading again when CopilotKit swaps in the real agent after the first load", async () => {
    respondWith([{ id: 1, title: "comprar leche", done: false }]);
    render(<TaskList />);
    await screen.findByText("comprar leche");
    neverRespond();
    replaceAgent();
    expect(screen.getByText("Cargando tus tareas…")).toBeInTheDocument();
  });

  describe("when CopilotKit swaps in the real agent while the first load is out", () => {
    const answers: ((response: unknown) => void)[] = [];
    const ok = (body: unknown) => ({ ok: true, json: () => Promise.resolve(body) });
    const failed = { ok: false, json: () => Promise.resolve({}) };

    beforeEach(async () => {
      answers.length = 0;
      vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => answers.push(resolve))));
      render(<TaskList />);
      replaceAgent();
      await waitFor(() => expect(answers).toHaveLength(2));
    });

    it("ignores the first load when it succeeds before the second", async () => {
      await act(async () => answers[0](ok([])));
      expect(screen.getByText("Cargando tus tareas…")).toBeInTheDocument();
    });

    it("ignores the first load when it fails after the second", async () => {
      await act(async () => answers[1](ok([])));
      await act(async () => answers[0](failed));
      expect(screen.getByText(/Todavía no hay tareas/)).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("ignores the first load when it succeeds after the second", async () => {
      await act(async () => answers[1](ok([])));
      await act(async () => answers[0](ok([{ id: 1, title: "comprar leche", done: false }])));
      expect(screen.getByText(/Todavía no hay tareas/)).toBeInTheDocument();
    });
  });
});
