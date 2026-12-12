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
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => (respond = (task) => resolve({ ok: true, json: () => task })))));
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    act(() => agent.setState({ tasks: [{ id: 1, title: "llamar al dentista", done: false }] }));
    await act(async () => respond({ id: 2, title: "comprar leche", done: false }));
    expect(screen.getByText("llamar al dentista")).toBeInTheDocument();
    expect(screen.getByText("comprar leche")).toBeInTheDocument();
  });

  it("adds a task before the list has loaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValueOnce(new Promise(() => {})).mockResolvedValue({ ok: true, json: () => ({ id: 1, title: "comprar leche", done: false }) }));
    render(<TaskList />);
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    expect(await screen.findByText("comprar leche")).toBeInTheDocument();
  });

  it("asks the API to add the task", async () => {
    render(<TaskList />);
    await screen.findByText(/Todavía no hay tareas/);
    respondWith({ id: 1, title: "comprar leche", done: false });
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    expect(fetch).toHaveBeenCalledWith("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "comprar leche" }),
    });
  });

  it("takes titles of up to 200 characters, like the API", async () => {
    render(<TaskList />);
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "a".repeat(201));
    expect(screen.getByPlaceholderText("Agrega una tarea")).toHaveValue("a".repeat(200));
  });

  it("tells the person when the request can't go out, and keeps the title", async () => {
    render(<TaskList />);
    await screen.findByText(/Todavía no hay tareas/);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("No pude agregar la tarea. Intenta otra vez.");
    expect(screen.getByPlaceholderText("Agrega una tarea")).toHaveValue("comprar leche");
  });

  describe("while a task is being added", () => {
    let respond: (task: unknown) => void = () => {};

    beforeEach(async () => {
      render(<TaskList />);
      await screen.findByText(/Todavía no hay tareas/);
      const added = new Promise((resolve) => (respond = (task) => resolve({ ok: true, json: () => task })));
      vi.stubGlobal("fetch", vi.fn().mockReturnValue(added));
      await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    });

    it("doesn't add it twice on a second Enter", async () => {
      await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "{Enter}");
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("keeps what the person starts typing", async () => {
      await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), " y pan");
      await act(async () => respond({ id: 1, title: "comprar leche", done: false }));
      expect(screen.getByPlaceholderText("Agrega una tarea")).toHaveValue("comprar leche y pan");
    });
  });

  it("clears the notice once adding works", async () => {
    render(<TaskList />);
    await screen.findByText(/Todavía no hay tareas/);
    failToRespond();
    await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
    await screen.findByText("No pude agregar la tarea. Intenta otra vez.");
    respondWith({ id: 1, title: "comprar leche", done: false });
    await userEvent.click(screen.getByRole("button", { name: "Agregar" }));
    expect(await screen.findByText("comprar leche")).toBeInTheDocument();
    expect(screen.queryByText("No pude agregar la tarea. Intenta otra vez.")).not.toBeInTheDocument();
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

  describe("completing a task", () => {
    const milk = { id: 1, title: "comprar leche", done: false };

    beforeEach(async () => {
      respondWith([milk]);
      render(<TaskList />);
      await screen.findByText("comprar leche");
    });

    it("asks the API to complete it", async () => {
      respondWith({ ...milk, done: true });
      await userEvent.click(screen.getByRole("checkbox", { name: "comprar leche" }));
      expect(fetch).toHaveBeenCalledWith("/api/tasks/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: true }),
      });
    });

    it("can't undo a done task", async () => {
      respondWith({ ...milk, done: true });
      await userEvent.click(screen.getByRole("checkbox", { name: "comprar leche" }));
      expect(await screen.findByRole("checkbox", { name: "comprar leche", checked: true })).toBeDisabled();
    });

    it("keeps what the agent added while the task was being completed", async () => {
      let respond: (task: unknown) => void = () => {};
      const completed = new Promise((resolve) => (respond = (task) => resolve({ ok: true, json: () => task })));
      vi.stubGlobal("fetch", vi.fn().mockReturnValue(completed));
      await userEvent.click(screen.getByRole("checkbox", { name: "comprar leche" }));
      const dentist = { id: 2, title: "llamar al dentista", done: false };
      act(() => agent.setState({ tasks: [milk, dentist] }));
      await act(async () => respond({ ...milk, done: true }));
      expect(screen.getByText("llamar al dentista")).toBeInTheDocument();
      expect(screen.getByText("comprar leche")).toHaveClass("line-through");
    });

    it("clears the notice once completing works", async () => {
      failToRespond();
      await userEvent.click(screen.getByRole("checkbox", { name: "comprar leche" }));
      await screen.findByText("No pude completar la tarea. Intenta otra vez.");
      respondWith({ ...milk, done: true });
      await userEvent.click(screen.getByRole("checkbox", { name: "comprar leche" }));
      await screen.findByRole("checkbox", { name: "comprar leche", checked: true });
      expect(screen.queryByText("No pude completar la tarea. Intenta otra vez.")).not.toBeInTheDocument();
    });
  });

  describe("deleting a task", () => {
    const milk = { id: 1, title: "comprar leche", done: false };
    const dentist = { id: 2, title: "llamar al dentista", done: false };
    const deleteMilk = () => userEvent.click(screen.getByRole("button", { name: "Borrar comprar leche" }));

    beforeEach(async () => {
      respondWith([milk]);
      render(<TaskList />);
      await screen.findByText("comprar leche");
    });

    it("asks the API to delete it", async () => {
      respondWith(null);
      await deleteMilk();
      expect(fetch).toHaveBeenCalledWith("/api/tasks/1", { method: "DELETE" });
    });

    it("takes it off the list when it was already gone", async () => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }));
      await deleteMilk();
      await waitFor(() => expect(screen.queryByText("comprar leche")).not.toBeInTheDocument());
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("keeps what the agent added while the task was being deleted", async () => {
      let respond: () => void = () => {};
      const deleted = new Promise((resolve) => (respond = () => resolve({ ok: true, status: 204 })));
      vi.stubGlobal("fetch", vi.fn().mockReturnValue(deleted));
      await deleteMilk();
      act(() => agent.setState({ tasks: [milk, dentist] }));
      await act(async () => respond());
      expect(screen.queryByText("comprar leche")).not.toBeInTheDocument();
      expect(screen.getByText("llamar al dentista")).toBeInTheDocument();
    });

    it("clears the notice once deleting works", async () => {
      failToRespond();
      await deleteMilk();
      await screen.findByText("No pude borrar la tarea. Intenta otra vez.");
      respondWith(null);
      await deleteMilk();
      await waitFor(() => expect(screen.queryByText("comprar leche")).not.toBeInTheDocument());
      expect(screen.queryByText("No pude borrar la tarea. Intenta otra vez.")).not.toBeInTheDocument();
    });
  });
});
