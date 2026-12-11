# Product
This file decides what the app should do. Scenarios in `features/` give examples of it. A change that conflicts with
this file amends it in the same pull request, with a person's approval. Agents propose changes to it and never make them
on their own.

## What it is
A task list for one person. They manage it by typing in the list or by chatting with an agent, whichever suits them at
the moment.

## What it does
- A task has a title and is either open or done.
- The list and the agent are two ways to do the same things. The agent always sees the current list, including tasks
  added from the list.
- From the list, the person can add tasks. Through the agent, they can add, complete and delete them.

## Rules
- A task belongs to its user. Nobody sees or changes another user's tasks.
- The agent changes tasks only when the person asks it to. It never deletes a task on its own initiative.
- The agent refers to tasks by their title, never by their id.
- A title is 1 to 200 characters and isn't blank.
- Tasks are kept. Conversations aren't. A reload, a restart or a deploy starts the chat over.

## Out of scope for now
- Sign-in and more than one user. The app has a single seeded user.
- Priorities, due dates, reminders, recurring tasks and sharing.
- Editing a task's title.
