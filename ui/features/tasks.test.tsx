import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { TaskList } from "../app/task-list";
import { agent, failToRespond, resetAgent, respondWith } from "../test/fake-agent";

const feature = await loadFeature("../features/tasks.feature");

describeFeature(
  feature,
  ({ Scenario, BeforeEachScenario, AfterEachScenario }) => {
    // Each step is a test of its own. The page and the agent reset once per scenario.
    BeforeEachScenario(resetAgent);
    AfterEachScenario(cleanup);

    Scenario("Escribir una tarea en la caja", ({ When, Then, And }) => {
      When('escribo "comprar leche" en la caja y presiono Enter', async () => {
        render(<TaskList />);
        respondWith({ id: 1, title: "comprar leche", done: false });
        await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
      });
      Then('mi lista muestra "comprar leche"', async () => {
        expect(await screen.findByText("comprar leche")).toBeInTheDocument();
      });
      And("la caja está vacía", () => {
        expect(screen.getByPlaceholderText("Agrega una tarea")).toHaveValue("");
      });
    });

    Scenario("La caja avisa cuando no pudo agregar la tarea", ({ Given, When, Then, And }) => {
      Given("que mis tareas no se pueden guardar ahora", async () => {
        render(<TaskList />);
        await screen.findByText(/Todavía no hay tareas/);
        failToRespond();
      });
      When('escribo "comprar leche" en la caja y presiono Enter', async () => {
        await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "comprar leche{Enter}");
      });
      Then('veo "No pude agregar la tarea. Intenta otra vez."', async () => {
        expect(await screen.findByRole("alert")).toHaveTextContent("No pude agregar la tarea. Intenta otra vez.");
      });
      And('la caja todavía dice "comprar leche"', () => {
        expect(screen.getByPlaceholderText("Agrega una tarea")).toHaveValue("comprar leche");
      });
    });

    Scenario("Las tareas hechas aparecen tachadas", ({ Given, Then, And }) => {
      Given('que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"', () => {
        agent.state = {
          tasks: [
            { id: 1, title: "comprar leche", done: false },
            { id: 2, title: "llamar al dentista", done: true },
          ],
        };
        render(<TaskList />);
      });
      Then('"llamar al dentista" aparece tachada', () => {
        expect(screen.getByText("llamar al dentista")).toHaveClass("line-through");
      });
      And('"comprar leche" no aparece tachada', () => {
        expect(screen.getByText("comprar leche")).not.toHaveClass("line-through");
      });
    });
  },
  // The API's tests check the other scenarios. Neither checks @wip ones.
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
