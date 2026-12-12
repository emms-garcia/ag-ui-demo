import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { TaskList } from "../app/task-list";
import { failToRespond, neverRespond, resetAgent, respondWith } from "../test/fake-agent";

const feature = await loadFeature("../features/task-list-loading.feature");

describeFeature(
  feature,
  ({ Scenario, BeforeEachScenario, AfterEachScenario }) => {
    BeforeEachScenario(resetAgent);
    AfterEachScenario(cleanup);

    Scenario("La lista avisa mientras carga", ({ Given, When, Then, And }) => {
      Given("que mis tareas tardan en llegar", () => {
        neverRespond();
      });
      When("abro mi lista", () => {
        render(<TaskList />);
      });
      Then('veo "Cargando tus tareas…"', () => {
        expect(screen.getByRole("status")).toHaveTextContent("Cargando tus tareas…");
      });
      And('no veo "Todavía no hay tareas"', () => {
        expect(screen.queryByText(/Todavía no hay tareas/)).not.toBeInTheDocument();
      });
    });

    Scenario("La lista avisa cuando no pudo cargar", ({ Given, When, Then, And }) => {
      Given("que mis tareas no cargan", () => {
        failToRespond();
      });
      When("abro mi lista", () => {
        render(<TaskList />);
      });
      Then('veo "No pude cargar tus tareas."', async () => {
        expect(await screen.findByText("No pude cargar tus tareas.")).toBeInTheDocument();
      });
      And('no veo "Todavía no hay tareas"', () => {
        expect(screen.queryByText(/Todavía no hay tareas/)).not.toBeInTheDocument();
      });
    });

    Scenario("Volver a intentar cargar la lista", ({ Given, When, Then }) => {
      Given("que mis tareas no cargaron", async () => {
        failToRespond();
        render(<TaskList />);
        await screen.findByText("No pude cargar tus tareas.");
      });
      When('lo vuelvo a intentar y esta vez llega "comprar leche"', async () => {
        respondWith([{ id: 1, title: "comprar leche", done: false }]);
        await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
      });
      Then('mi lista muestra "comprar leche"', async () => {
        expect(await screen.findByText("comprar leche")).toBeInTheDocument();
      });
    });
  },
  // Neither test suite checks @wip scenarios.
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
