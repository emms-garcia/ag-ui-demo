import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { Chat } from "../app/chat";
import { startRun } from "../test/fake-agent";
import { failRun } from "../test/fake-chat";

const feature = await loadFeature("../features/chat.feature");
const NOTICE = "No pude responder. Intenta otra vez.";

describeFeature(
  feature,
  ({ Scenario, AfterEachScenario }) => {
    AfterEachScenario(cleanup);

    Scenario("El chat avisa cuando el agente falla", ({ When, Then }) => {
      When("el agente falla al responder", () => {
        render(<Chat />);
        failRun();
      });
      Then(`el chat dice "${NOTICE}"`, () => {
        expect(screen.getByRole("alert")).toHaveTextContent(NOTICE);
      });
    });

    Scenario("El aviso se quita cuando vuelvo a escribir", ({ Given, When, Then }) => {
      Given("que el agente falló al responder", () => {
        render(<Chat />);
        failRun();
      });
      When("le vuelvo a escribir al agente", () => {
        startRun();
      });
      Then(`el chat ya no dice "${NOTICE}"`, () => {
        expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
      });
    });

    Scenario("Cerrar el aviso", ({ Given, When, Then }) => {
      Given("que el agente falló al responder", () => {
        render(<Chat />);
        failRun();
      });
      When("cierro el aviso", async () => {
        await userEvent.click(screen.getByRole("button", { name: "Cerrar el aviso" }));
      });
      Then(`el chat ya no dice "${NOTICE}"`, () => {
        expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
      });
    });
  },
  // Neither test suite checks @wip scenarios.
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
