# CLI Command Contracts: Phase I Console Todo App

**Feature**: 003-console-todo-app
**Date**: 2026-01-31

## Overview

Phase I has no REST API or MCP tools. All interaction happens through terminal commands in an interactive loop. This document defines the exact contract for each command.

## Prompt

The application displays this prompt on each iteration:

```
todo>
```

User types a command after the prompt. Input is trimmed and lowercased before matching.

---

## Command: `add`

**Trigger**: User types `add`

**Interaction Flow**:
```
todo> add
Enter task title: Buy groceries
Enter description (optional): Milk, eggs, bread
Task added: Buy groceries (ID: 1)
```

**Prompts issued**:
1. `"Enter task title: "` -- waits for user input
2. `"Enter description (optional): "` -- waits for user input (empty is OK)

**Success output**: `"Task added: {title} (ID: {id})"`

**Error outputs**:
- Empty/whitespace title: `"Title is required."`
- Title > 200 chars: `"Title must be between 1 and 200 characters."`
- Description > 1000 chars: `"Description cannot exceed 1000 characters."`

---

## Command: `list`

**Trigger**: User types `list`, `l`, or presses Enter with no input

**Interaction Flow (with tasks)**:
```
todo> list
ID | Title                | Description          | Status
1  | Buy groceries        | Milk, eggs, bread    | Pending
2  | Finish report        |                      | Completed
```

**Interaction Flow (empty list)**:
```
todo> list
No tasks yet.
```

**Prompts issued**: None

**Output format**: Tabular with columns: ID (left-aligned), Title (left-aligned, max 20 chars), Description (left-aligned, max 20 chars, truncated with "..."), Status ("Pending" or "Completed")

---

## Command: `update {id}`

**Trigger**: User types `update` followed by a task ID

**Interaction Flow**:
```
todo> update 1
New title (leave blank to keep): Buy almond milk
New description (leave blank to keep):
Task updated.
```

**Prompts issued**:
1. `"New title (leave blank to keep): "` -- blank keeps existing
2. `"New description (leave blank to keep): "` -- blank keeps existing

**Success output**: `"Task updated."`

**Error outputs**:
- ID not found: `"Task not found."`
- No ID provided: `"Invalid task ID. Please enter a number."`
- Non-integer ID: `"Invalid task ID. Please enter a number."`

---

## Command: `delete {id}`

**Trigger**: User types `delete` followed by a task ID

**Interaction Flow**:
```
todo> delete 2
Task deleted.
```

**Prompts issued**: None (no confirmation required)

**Success output**: `"Task deleted."`

**Error outputs**:
- ID not found: `"Task not found."`
- No ID / non-integer ID: `"Invalid task ID. Please enter a number."`

---

## Command: `complete {id}`

**Trigger**: User types `complete` followed by a task ID

**Interaction Flow**:
```
todo> complete 1
Task marked as Completed
```

**Prompts issued**: None

**Success output**: `"Task marked as Completed"`

**Error outputs**:
- ID not found: `"Task not found."`
- No ID / non-integer ID: `"Invalid task ID. Please enter a number."`

**Idempotent**: Completing an already-completed task is not an error. Outputs the same confirmation.

---

## Command: `uncomplete {id}`

**Trigger**: User types `uncomplete` followed by a task ID

**Interaction Flow**:
```
todo> uncomplete 1
Task marked as Pending
```

**Prompts issued**: None

**Success output**: `"Task marked as Pending"`

**Error outputs**:
- ID not found: `"Task not found."`
- No ID / non-integer ID: `"Invalid task ID. Please enter a number."`

**Idempotent**: Uncompleting an already-pending task is not an error. Outputs the same confirmation.

---

## Command: `quit` / `q`

**Trigger**: User types `quit` or `q`

**Interaction Flow**:
```
todo> quit
Goodbye!
```

**Prompts issued**: None

**Output**: `"Goodbye!"`

**Behavior**: Exits the main loop and terminates the application.

---

## Special: Ctrl+C (KeyboardInterrupt)

**Trigger**: User presses Ctrl+C at any point

**Output**: `"Goodbye!"`

**Behavior**: Application exits gracefully. No traceback.

---

## Special: Unknown Command

**Trigger**: User types any unrecognized command

**Interaction Flow**:
```
todo> xyz
Unknown command. Try: add, list, update, delete, complete, quit
```

**Output**: `"Unknown command. Try: add, list, update, delete, complete, quit"`
