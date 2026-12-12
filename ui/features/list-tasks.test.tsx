import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { TaskList } from "../app/task-list";
import { agent, failToRespond, neverRespond, resetAgent, respondWith } from "../test/fake-agent";

const feature = await loadFeature("../features/list-tasks.feature");

const MILK = { id: 1, title: "comprar leche", done: false };
const DENTIST = { id: 2, title: "llamar al dentista", done: true };

function showMilkAndDoneDentist() {
  agent.state = { tasks: [MILK, DENTIST] };
  // The list loads the same tasks, so the load does not empty it.
  respondWith([MILK, DENTIST]);
  render(<TaskList />);
}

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

    Scenario("Las tareas hechas aparecen tachadas", ({ Given, Then, And }) => {
      Given('que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"', showMilkAndDoneDentist);
      Then('"llamar al dentista" aparece tachada', () => {
        expect(screen.getByText("llamar al dentista")).toHaveClass("line-through");
      });
      And('"comprar leche" no aparece tachada', () => {
        expect(screen.getByText("comprar leche")).not.toHaveClass("line-through");
      });
    });

    Scenario("Ver cuántas tareas están hechas", ({ Given, Then }) => {
      Given('que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"', showMilkAndDoneDentist);
      Then('veo "Hechas: 1 de 2"', async () => {
        expect(await screen.findByText("Hechas: 1 de 2")).toBeInTheDocument();
      });
    });

    Scenario("El conteo cambia cuando el agente completa una tarea", ({ Given, When, Then }) => {
      Given('que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"', showMilkAndDoneDentist);
      When('le pido al agente que complete "comprar leche"', () => {
        act(() => agent.setState({ tasks: [{ ...MILK, done: true }, DENTIST] }));
      });
      Then('veo "Hechas: 2 de 2"', () => {
        expect(screen.getByText("Hechas: 2 de 2")).toBeInTheDocument();
      });
    });

    Scenario("El conteo cambia cuando agrego una tarea desde la lista", ({ Given, When, Then }) => {
      Given('que mi lista tiene "comprar leche" y la tarea hecha "llamar al dentista"', showMilkAndDoneDentist);
      When('escribo "pagar la luz" en la caja y presiono Enter', async () => {
        respondWith({ id: 3, title: "pagar la luz", done: false });
        await userEvent.type(screen.getByPlaceholderText("Agrega una tarea"), "pagar la luz{Enter}");
      });
      Then('veo "Hechas: 1 de 3"', async () => {
        expect(await screen.findByText("Hechas: 1 de 3")).toBeInTheDocument();
      });
    });

    Scenario("Sin tareas no hay conteo", ({ Given, Then }) => {
      Given("que no tengo tareas", () => {
        render(<TaskList />);
      });
      Then("no veo cuántas tareas están hechas", () => {
        expect(screen.queryByText(/Hechas:/)).not.toBeInTheDocument();
      });
    });
  },
  // The API's tests check the other scenarios. Neither checks @wip ones.
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
