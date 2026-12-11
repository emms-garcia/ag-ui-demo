import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { TaskList } from "../app/task-list";
import { agent, resetAgent, respondWith } from "../test/fake-agent";

const feature = await loadFeature("../features/done-count.feature");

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
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
