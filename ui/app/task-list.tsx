"use client";

import { useAgent } from "@copilotkit/react-core/v2";
import { type FormEvent, useEffect, useState } from "react";

export type Task = { id: number; title: string; done: boolean };

export function TaskList() {
  const { agent } = useAgent({ agentId: "tasks" });
  const [title, setTitle] = useState("");
  const tasks: Task[] = agent.state.tasks ?? [];
  const doneCount = tasks.filter((task) => task.done).length;

  useEffect(() => {
    fetch("/api/tasks")
      .then((response) => response.json())
      .then((loaded: Task[]) => agent.setState({ ...agent.state, tasks: loaded }));
  }, [agent]);

  async function addTask(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const task: Task = await response.json();
    // Append to the latest list. The agent may have changed it while the request was out.
    agent.setState({ ...agent.state, tasks: [...(agent.state.tasks ?? []), task] });
    setTitle("");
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
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 outline-none focus:border-zinc-500"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded-lg bg-zinc-900 px-5 py-2 font-medium text-white disabled:opacity-30"
        >
          Agregar
        </button>
      </form>
      <ul className="flex flex-col gap-2">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3">
            <span
              className={`flex size-5 items-center justify-center rounded-full border text-xs ${
                task.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-300"
              }`}
            >
              {task.done && "✓"}
            </span>
            <span className={task.done ? "text-zinc-400 line-through" : ""}>{task.title}</span>
          </li>
        ))}
      </ul>
      {tasks.length === 0 && <p className="text-zinc-500">Todavía no hay tareas. Agrega una aquí o pídesela al agente.</p>}
    </section>
  );
}
