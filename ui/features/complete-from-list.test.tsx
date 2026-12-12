import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { TaskList } from "../app/task-list";
import { failToRespond, resetAgent, respondWith } from "../test/fake-agent";

const feature = await loadFeature("../features/complete-from-list.feature");
const MILK = { id: 1, title: "comprar leche", done: false };

async function showMyList() {
  respondWith([MILK]);
  render(<TaskList />);
  await screen.findByText("comprar leche");
}

describeFeature(
  feature,
  ({ Scenario, BeforeEachScenario, AfterEachScenario }) => {
    BeforeEachScenario(resetAgent);
    AfterEachScenario(cleanup);

    Scenario("Marcar una tarea como hecha", ({ Given, When, Then, And }) => {
      Given('que mi lista tiene "comprar leche"', showMyList);
      When('marco "comprar leche" como hecha', async () => {
        respondWith({ ...MILK, done: true });
        await userEvent.click(screen.getByRole("checkbox", { name: "comprar leche" }));
      });
      Then('"comprar leche" aparece tachada', async () => {
        expect(await screen.findByText("comprar leche")).toHaveClass("line-through");
      });
      And('veo "Hechas: 1 de 1"', () => {
        expect(screen.getByText("Hechas: 1 de 1")).toBeInTheDocument();
      });
    });

    Scenario("La lista avisa cuando no pudo completar la tarea", ({ Given, And, When, Then }) => {
      Given('que mi lista tiene "comprar leche"', showMyList);
      And("que mis tareas no se pueden guardar ahora", () => {
        failToRespond();
      });
      When('marco "comprar leche" como hecha', async () => {
        await userEvent.click(screen.getByRole("checkbox", { name: "comprar leche" }));
      });
      Then('veo "No pude completar la tarea. Intenta otra vez."', async () => {
        expect(await screen.findByRole("alert")).toHaveTextContent("No pude completar la tarea. Intenta otra vez.");
      });
      And('"comprar leche" no aparece tachada', () => {
        expect(screen.getByText("comprar leche")).not.toHaveClass("line-through");
      });
    });
  },
  // The API's tests check the other scenarios. Neither checks @wip ones.
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
