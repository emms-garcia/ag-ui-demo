import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect } from "vitest";

import { TaskList } from "../app/task-list";
import { agent, resetAgent, respondWith } from "../test/fake-agent";

const feature = await loadFeature("../features/tasks.feature");

describeFeature(
  feature,
  ({ Scenario, BeforeEachScenario, AfterEachScenario }) => {
    // Each step is a test of its own. The page and the agent reset once per scenario.
    BeforeEachScenario(resetAgent);
    AfterEachScenario(cleanup);

    Scenario("Typing a task in the box", ({ When, Then, And }) => {
      When('I type "buy milk" in the box and press Enter', async () => {
        render(<TaskList />);
        respondWith({ id: 1, title: "buy milk", done: false });
        await userEvent.type(screen.getByPlaceholderText("Add a task"), "buy milk{Enter}");
      });
      Then('my list shows "buy milk"', async () => {
        expect(await screen.findByText("buy milk")).toBeInTheDocument();
      });
      And("the box is empty", () => {
        expect(screen.getByPlaceholderText("Add a task")).toHaveValue("");
      });
    });

    Scenario("Done tasks are crossed out", ({ Given, Then, And }) => {
      Given('my list has "buy milk" and the done "call the dentist"', () => {
        agent.state = {
          tasks: [
            { id: 1, title: "buy milk", done: false },
            { id: 2, title: "call the dentist", done: true },
          ],
        };
        render(<TaskList />);
      });
      Then('"call the dentist" is crossed out', () => {
        expect(screen.getByText("call the dentist")).toHaveClass("line-through");
      });
      And('"buy milk" is not crossed out', () => {
        expect(screen.getByText("buy milk")).not.toHaveClass("line-through");
      });
    });
  },
  // The API's tests check the other scenarios. Neither checks @wip ones.
  { includeTags: ["webapp"], excludeTags: ["wip"] },
);
