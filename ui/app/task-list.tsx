"use client";

import { useAgent } from "@copilotkit/react-core/v2";
import { type FormEvent, useEffect, useState } from "react";

export type Task = { id: number; title: string; done: boolean };

export function TaskList() {
  const { agent } = useAgent({ agentId: "tasks" });
  const [title, setTitle] = useState("");
  const [addFailed, setAddFailed] = useState(false);
  const [completeFailed, setCompleteFailed] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  // One add at a time, so a second Enter doesn't add the task twice.
  const [adding, setAdding] = useState(false);
  // Retrying bumps this, which loads the tasks again.
  const [attempt, setAttempt] = useState(0);
  // The list is loaded only once a load for the current agent and attempt has finished.
  const [load, setLoad] = useState<{ agent: typeof agent; attempt: number; ok: boolean } | null>(null);
  const loading = load?.agent === agent && load.attempt === attempt ? (load.ok ? "loaded" : "failed") : "loading";
  const tasks: Task[] = agent.state.tasks ?? [];
  const doneCount = tasks.filter((task) => task.done).length;

  useEffect(() => {
    // CopilotKit swaps in the real agent once the runtime connects. A load for the agent it replaced is stale.
    let stale = false;
    fetch("/api/tasks")
      .then((response) => {
        if (!response.ok) throw new Error(`Loading the tasks failed with ${response.status}`);
        return response.json();
      })
      .then((loaded: Task[]) => {
        if (stale) return;
        agent.setState({ ...agent.state, tasks: loaded });
        setLoad({ agent, attempt, ok: true });
      })
      .catch(() => {
        if (!stale) setLoad({ agent, attempt, ok: false });
      });
    return () => {
      stale = true;
    };
  }, [agent, attempt]);

  function retry() {
    setAttempt((count) => count + 1);
  }

  async function addTask(event: FormEvent) {
    event.preventDefault();
    setAddFailed(false);
    setAdding(true);
    const sent = title;
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: sent }),
      });
      if (!response.ok) throw new Error(`Adding the task failed with ${response.status}`);
      const task: Task = await response.json();
      // Append to the latest list. The agent may have changed it while the request was out.
      agent.setState({ ...agent.state, tasks: [...(agent.state.tasks ?? []), task] });
      // Keep whatever the person started typing while the task was being added.
      setTitle((current) => (current === sent ? "" : current));
    } catch {
      // The title stays in the box, so the person can try again.
      setAddFailed(true);
    } finally {
      setAdding(false);
    }
  }

  async function completeTask(id: number) {
    setCompleteFailed(false);
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: true }),
      });
      if (!response.ok) throw new Error(`Completing the task failed with ${response.status}`);
      const completed: Task = await response.json();
      // Update the latest list. The agent may have changed it while the request was out.
      // A task can only be clicked once the agent has tasks.
      const latest: Task[] = agent.state.tasks;
      agent.setState({ ...agent.state, tasks: latest.map((task) => (task.id === completed.id ? completed : task)) });
    } catch {
      setCompleteFailed(true);
    }
  }

  async function deleteTask(id: number) {
    setDeleteFailed(false);
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      // Not found means it's already gone, for example deleted by the agent.
      if (!response.ok && response.status !== 404) throw new Error(`Deleting the task failed with ${response.status}`);
      // Update the latest list. The agent may have changed it while the request was out.
      // A task can only be clicked once the agent has tasks.
      const latest: Task[] = agent.state.tasks;
      agent.setState({ ...agent.state, tasks: latest.filter((task) => task.id !== id) });
    } catch {
      setDeleteFailed(true);
    }
  }

  return (
    <section className="flex flex-col gap-6 overflow-y-auto bg-zinc-50 p-10">
      <div className="flex items-baseline justify-between">
        <h1 className="text-3xl font-semibold">Tareas</h1>
        {tasks.length > 0 && <p className="text-zinc-500">{`Hechas: ${doneCount} de ${tasks.length}`}</p>}
      </div>
      <form onSubmit={addTask} className="flex gap-2">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Agrega una tarea"
          // The API takes titles of up to 200 characters.
          maxLength={200}
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 outline-none focus:border-zinc-500"
        />
        <button
          type="submit"
          disabled={!title.trim() || adding}
          className="rounded-lg bg-zinc-900 px-5 py-2 font-medium text-white disabled:opacity-30"
        >
          Agregar
        </button>
      </form>
      {addFailed && (
        <p role="alert" className="text-red-800">
          No pude agregar la tarea. Intenta otra vez.
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3">
            {/* A task can be completed but not undone, like with the agent (specs/product.md). */}
            <button
              type="button"
              role="checkbox"
              aria-checked={task.done}
              aria-label={task.title}
              disabled={task.done}
              onClick={() => completeTask(task.id)}
              className={`flex size-5 items-center justify-center rounded-full border text-xs ${
                task.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-300 hover:border-emerald-500"
              }`}
            >
              {task.done && "✓"}
            </button>
            <span className={`flex-1 wrap-anywhere ${task.done ? "text-zinc-400 line-through" : ""}`}>{task.title}</span>
            <button
              type="button"
              aria-label={`Borrar ${task.title}`}
              onClick={() => deleteTask(task.id)}
              className="text-zinc-400 hover:text-red-700"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      {deleteFailed && (
        <p role="alert" className="text-red-800">
          No pude borrar la tarea. Intenta otra vez.
        </p>
      )}
      {completeFailed && (
        <p role="alert" className="text-red-800">
          No pude completar la tarea. Intenta otra vez.
        </p>
      )}
      {loading === "loading" && tasks.length === 0 && (
        <p role="status" className="text-zinc-500">
          Cargando tus tareas…
        </p>
      )}
      {loading === "failed" && (
        <div role="alert" className="flex items-center gap-3 rounded-lg bg-red-50 px-4 py-3 text-red-800">
          <p className="flex-1">No pude cargar tus tareas.</p>
          <button type="button" onClick={retry} className="font-medium underline">
            Reintentar
          </button>
        </div>
      )}
      {loading === "loaded" && tasks.length === 0 && (
        <p className="text-zinc-500">Todavía no hay tareas. Agrega una aquí o pídesela al agente.</p>
      )}
    </section>
  );
}
