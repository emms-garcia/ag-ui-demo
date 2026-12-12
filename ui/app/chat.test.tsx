import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { failRun, failToLoad } from "../test/fake-chat";
import { Chat } from "./chat";

describe("Chat", () => {
  afterEach(cleanup);

  it("doesn't show the notice for an error that isn't the agent's", () => {
    render(<Chat />);
    failToLoad();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the notice when an error that isn't the agent's comes after", () => {
    render(<Chat />);
    failRun();
    failToLoad();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
