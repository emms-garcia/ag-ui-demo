import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { expect, vi } from "vitest";

import { WakeUp } from "../app/wake-up";
import { sleepingApi } from "../test/fake-api";

const feature = await loadFeature("../features/wake-up.feature");

let api: ReturnType<typeof sleepingApi>;

function openTheApp() {
  render(<WakeUp>la app</WakeUp>);
}

function canUseTheApp() {
  expect(screen.getByText("la app")).not.toHaveAttribute("inert");
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
}

async function wait(ms: number) {
  await act(async () => vi.advanceTimersByTimeAsync(ms));
}

describeFeature(
  feature,
  ({ Scenario, BeforeEachScenario, AfterEachScenario }) => {
    BeforeEachScenario(() => {
      vi.useFakeTimers();
      api = sleepingApi();
    });
    AfterEachScenario(() => {
      cleanup();
      vi.useRealTimers();
    });

    Scenario("La app avisa mientras despierta", ({ Given, When, Then }) => {
      Given("que la app está dormida", () => {});
      When("abro la app", async () => {
        openTheApp();
        await wait(1000);
      });
      Then('veo "Despertando la app…"', () => {
        expect(screen.getByRole("status")).toHaveTextContent("Despertando la app…");
      });
    });

    Scenario("El aviso se quita cuando la app despierta", ({ Given, When, Then, And }) => {
      Given("que abrí la app mientras estaba dormida", async () => {
        openTheApp();
        await wait(1000);
      });
      When("la app despierta", async () => {
        await act(async () => api.wake());
      });
      Then('ya no veo "Despertando la app…"', () => {
        expect(screen.queryByText(/Despertando la app…/)).not.toBeInTheDocument();
      });
      And("puedo usar la app", canUseTheApp);
    });

    Scenario("La app avisa cuando no pudo despertar", ({ Given, When, Then }) => {
      Given("que la app no despierta", () => {});
      When("abro la app y pasan 2 minutos", async () => {
        openTheApp();
        await wait(2 * 60 * 1000);
      });
      Then('veo "No pude despertar la app."', () => {
        expect(screen.getByRole("alert")).toHaveTextContent("No pude despertar la app.");
      });
    });

    Scenario("Volver a intentar despertar la app", ({ Given, When, Then }) => {
      Given("que la app no pudo despertar", async () => {
        openTheApp();
        await wait(2 * 60 * 1000);
      });
      When("lo vuelvo a intentar y esta vez despierta", async () => {
        api.wake();
        // user-event waits on timers, which are fake here.
        fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
        await wait(0);
      });
      Then("puedo usar la app", canUseTheApp);
    });
  },
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
