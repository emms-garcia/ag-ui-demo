import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { TaskList } from "../app/task-list";
import { failToRespond, resetAgent, respondWith } from "../test/fake-agent";

const feature = await loadFeature("../features/delete-from-list.feature");

async function showMyList() {
  respondWith([
    { id: 1, title: "comprar leche", done: false },
    { id: 2, title: "llamar al dentista", done: false },
  ]);
  render(<TaskList />);
  await screen.findByText("comprar leche");
}

async function deleteMilk() {
  await userEvent.click(screen.getByRole("button", { name: "Borrar comprar leche" }));
}

describeFeature(
  feature,
  ({ Scenario, BeforeEachScenario, AfterEachScenario }) => {
    BeforeEachScenario(resetAgent);
    AfterEachScenario(cleanup);

    Scenario("La tarea borrada sale de la lista", ({ Given, When, Then, And }) => {
      Given('que mi lista tiene "comprar leche" y "llamar al dentista"', showMyList);
      When('borro "comprar leche" desde la lista', async () => {
        respondWith(null);
        await deleteMilk();
      });
      Then('mi lista ya no muestra "comprar leche"', async () => {
        await waitFor(() => expect(screen.queryByText("comprar leche")).not.toBeInTheDocument());
      });
      And('mi lista muestra "llamar al dentista"', () => {
        expect(screen.getByText("llamar al dentista")).toBeInTheDocument();
      });
    });

    Scenario("La lista avisa cuando no pudo borrar la tarea", ({ Given, And, When, Then }) => {
      Given('que mi lista tiene "comprar leche" y "llamar al dentista"', showMyList);
      And("que mis tareas no se pueden guardar ahora", () => {
        failToRespond();
      });
      When('borro "comprar leche" desde la lista', deleteMilk);
      Then('veo "No pude borrar la tarea. Intenta otra vez."', async () => {
        expect(await screen.findByRole("alert")).toHaveTextContent("No pude borrar la tarea. Intenta otra vez.");
      });
      And('mi lista muestra "comprar leche"', () => {
        expect(screen.getByText("comprar leche")).toBeInTheDocument();
      });
    });
  },
  // The API's tests check the other scenarios. Neither checks @wip ones.
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
