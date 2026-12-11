Feature: Tasks
  As someone with a lot to do
  I want to manage my tasks from the list or by chatting with an agent
  So that I can keep track of them the way that suits me at the moment

  Scenario: Adding a task from the list
    When I add "buy milk" from the list
    Then my list shows "buy milk"

  @webapp
  Scenario: Typing a task in the box
    When I type "buy milk" in the box and press Enter
    Then my list shows "buy milk"
    And the box is empty

  @webapp
  Scenario: Done tasks are crossed out
    Given my list has "buy milk" and the done "call the dentist"
    Then "call the dentist" is crossed out
    And "buy milk" is not crossed out

  Scenario: Adding a task through the agent
    When I ask the agent to add "call the dentist"
    Then my list shows "call the dentist"

  Scenario: Completing a task through the agent
    Given the agent added "call the dentist"
    When I ask the agent to complete "call the dentist"
    Then "call the dentist" is done

  Scenario: Deleting a task through the agent
    Given the agent added "call the dentist"
    When I ask the agent to delete "call the dentist"
    Then my list is empty

  Scenario: The agent sees the tasks added from the list
    Given I added "buy milk" from the list
    When I send the agent a message
    Then the agent sees "buy milk"
