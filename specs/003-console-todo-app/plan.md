# Implementation Plan: Phase I Console Todo App

**Branch**: `003-console-todo-app` | **Date**: 2026-01-31 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/003-console-todo-app/spec.md`

## Summary

Build a single-user, in-memory Python console application that provides full CRUD operations for todo tasks via a text-based menu loop. The application uses only the Python standard library, stores tasks as a list of dictionaries in memory, and handles all user input gracefully without crashes. Single file at `src/todo.py`, runnable with `python src/todo.py`.

## Technical Context

**Language/Version**: Python 3.8+ (standard library only, per P1-TECH-001)
**Primary Dependencies**: None -- standard library only (datetime, typing)
**Storage**: In-memory `list[dict]` (per P1-TECH-002). No files, no database.
**Testing**: Python unittest (standard library) + manual testing via terminal
**Target Platform**: Any terminal/command-line environment with Python 3.8+
**Project Type**: Single project -- one Python file
**Performance Goals**: Application starts in <2 seconds, all operations respond in <1 second (trivial for in-memory operations)
**Constraints**: No external packages (pip install forbidden), no filesystem/network I/O, no eval/exec
**Scale/Scope**: Single user, up to ~100 tasks in-memory, single session (data lost on exit)

## Constitution Check

*GATE: Must pass before Phase 0 research. All 44 principles reviewed.*

| Principle | Status | Notes |
|-----------|--------|-------|
| P1-TECH-001 (stdlib only) | PASS | No external packages used |
| P1-TECH-002 (in-memory list[dict]) | PASS | Tasks stored as `list[dict]` |
| P1-TECH-003 (python src/todo.py) | PASS | Single entry point |
| P1-CODE-001 (PEP 8) | PASS | Will enforce during implementation |
| P1-CODE-002 (type hints) | PASS | All functions will have type hints |
| P1-CODE-003 (SRP functions) | PASS | Separate function per CRUD operation |
| P1-CODE-004 (pure functions) | PASS | Data functions accept/return data |
| P1-CODE-005 (main loop separated) | PASS | `main()` handles I/O, helpers handle data |
| P1-CODE-006 (30-line limit) | PASS | Will enforce during implementation |
| P1-DATA-001 (task dict schema) | PASS | Exact keys: id, title, description, completed, created_at |
| P1-DATA-002 (no ID reuse) | PASS | next_id = max(ids) + 1 or 1 |
| P1-DATA-003 (module-level list) | PASS | `tasks: list[dict] = []` at module level |
| P1-UI-001 (menu commands) | PASS | add, list, update, delete, complete, uncomplete, quit/q |
| P1-UI-002 (empty = list) | PASS | Empty input defaults to list |
| P1-UI-003 (tabular format) | PASS | ID, Title, Description, Status columns |
| P1-UI-004 (empty message) | PASS | "No tasks yet." |
| P1-UI-005 (Ctrl+C) | PASS | KeyboardInterrupt caught, prints "Goodbye!" |
| P1-ERR-001 to 005 | PASS | All error messages defined in spec |
| P1-CRUD-001 to 007 | PASS | All CRUD contracts followed |
| P1-SEC-001 to 003 | PASS | No auth, no eval/exec, no filesystem |
| P1-TEST-001 to 003 | PASS | Functions testable independently |
| P1-STRUCT-001 | PASS | src/todo.py layout |

**Gate result: ALL PASS -- no violations, no complexity tracking needed.**

## Project Structure

### Documentation (this feature)

```text
specs/003-console-todo-app/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output (minimal -- no unknowns)
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (CLI command contracts)
│   └── cli-commands.md
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /sp.tasks)
```

### Source Code (repository root)

```text
src/
└── todo.py              # Single application file (all logic)

tests/
└── test_todo.py         # Unit tests for CRUD functions
```

**Structure Decision**: Single-file project. All application logic lives in `src/todo.py`. The file is organized into three layers:

1. **Data layer** (top): Module-level `tasks` list, `next_id()` helper, CRUD functions
2. **Display layer** (middle): `format_task_table()`, input/output helpers
3. **Control layer** (bottom): `main()` loop with command dispatch

No subdirectories within `src/` -- the application is simple enough that one file with clear function separation satisfies all constitution principles.

## Component Design

### Component 1: Data Store (module-level state)

**Responsibility**: Hold the in-memory task list and provide the next available ID.

**State**:
- `tasks: list[dict] = []` -- the single source of truth
- ID generation: `max(t["id"] for t in tasks) + 1` if tasks exist, else `1`

**Constitution alignment**: P1-DATA-001, P1-DATA-002, P1-DATA-003

---

### Component 2: CRUD Functions (pure data operations)

**Responsibility**: Perform create, read, update, delete, and status-toggle operations on the task list. Each function receives and/or mutates the `tasks` list directly.

**Functions**:

| Function | Inputs | Returns | Side Effect |
|----------|--------|---------|-------------|
| `add_task(title, description)` | str, str | dict (created task) | Appends to `tasks` |
| `list_tasks()` | none | list[dict] | None (read-only) |
| `find_task(task_id)` | int | dict or None | None (read-only) |
| `update_task(task_id, title, description)` | int, str or None, str or None | dict or None | Mutates task in-place |
| `delete_task(task_id)` | int | bool | Removes from `tasks` |
| `complete_task(task_id)` | int | dict or None | Mutates `completed` field |
| `uncomplete_task(task_id)` | int | dict or None | Mutates `completed` field |

**Validation rules** (enforced in each function):
- `add_task`: title must be 1-200 chars after trim, description max 1000 chars
- `find_task`: returns None if ID not found
- `update_task`: blank title/description keeps existing value
- `delete_task`: returns False if ID not found

**Constitution alignment**: P1-CODE-003, P1-CODE-004, P1-CRUD-001 to 006

---

### Component 3: Display Helpers (formatting)

**Responsibility**: Format task data for terminal display without coupling to I/O.

**Functions**:

| Function | Inputs | Returns |
|----------|--------|---------|
| `format_task_table(tasks)` | list[dict] | str (formatted table) |
| `truncate(text, max_len)` | str, int | str (truncated with "...") |

**Table format** (per P1-UI-003):
```
ID | Title                | Description          | Status
1  | Buy groceries        | Milk, eggs, bread    | Pending
2  | Finish report        |                      | Completed
```

**Constitution alignment**: P1-UI-003, P1-UI-004

---

### Component 4: Input Helpers (command parsing)

**Responsibility**: Parse user input into command + arguments, handle type conversion.

**Functions**:

| Function | Inputs | Returns |
|----------|--------|---------|
| `parse_command(raw_input)` | str | tuple[str, str] (command, args) |
| `parse_id(args)` | str | int or None |
| `prompt_input(message)` | str | str (trimmed user input) |

**Behavior**:
- `parse_command`: strips whitespace, lowercases, splits on first space. Empty input returns `("list", "")`.
- `parse_id`: attempts int conversion, returns None on failure.
- `prompt_input`: wraps `input()`, strips whitespace from result.

**Constitution alignment**: P1-UI-001, P1-UI-002, P1-ERR-004, FR-019

---

### Component 5: Main Loop (I/O orchestration)

**Responsibility**: The `main()` function. Handles all I/O (print/input), dispatches to CRUD functions, displays results.

**Flow**:
```
main()
  ├── Print welcome message
  ├── Loop:
  │   ├── prompt_input("todo> ")
  │   ├── parse_command(input)
  │   ├── Dispatch:
  │   │   ├── "add"        → prompt title, description → add_task() → print confirmation
  │   │   ├── "list" / ""  → list_tasks() → format_task_table() → print
  │   │   ├── "update"     → parse_id() → prompt fields → update_task() → print
  │   │   ├── "delete"     → parse_id() → delete_task() → print
  │   │   ├── "complete"   → parse_id() → complete_task() → print
  │   │   ├── "uncomplete" → parse_id() → uncomplete_task() → print
  │   │   ├── "quit"/"q"   → print "Goodbye!" → break
  │   │   └── default      → print unknown command error
  │   └── (loop continues)
  └── KeyboardInterrupt handler → print "Goodbye!"
```

**Constitution alignment**: P1-CODE-005, P1-UI-001, P1-UI-005, P1-ERR-001, P1-CRUD-007

## Data Flow

```
User Input (terminal)
       │
       ▼
  ┌─────────────┐
  │  main()     │  ← I/O layer (print/input)
  │  loop       │
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │ parse_      │  ← Input parsing (command + ID extraction)
  │ command/id  │
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │ CRUD        │  ← Data operations (add/list/update/delete/complete)
  │ functions   │
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │ tasks[]     │  ← In-memory storage (list of dicts)
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │ format_     │  ← Display formatting
  │ task_table  │
  └──────┬──────┘
         │
         ▼
  Terminal Output (print)
```

## CLI Command Contracts

*No REST API or MCP tools for Phase I. Contracts are terminal commands.*

| Command | Input Format | Prompts | Success Output | Error Output |
|---------|-------------|---------|----------------|--------------|
| `add` | `add` | "Enter task title: " then "Enter description (optional): " | `"Task added: {title} (ID: {id})"` | `"Title is required."` |
| `list` | `list` or empty | none | Tabular display or `"No tasks yet."` | -- |
| `update` | `update {id}` | "New title (leave blank to keep): " then "New description (leave blank to keep): " | `"Task updated."` | `"Task not found."` |
| `delete` | `delete {id}` | none | `"Task deleted."` | `"Task not found."` |
| `complete` | `complete {id}` | none | `"Task marked as Completed"` | `"Task not found."` |
| `uncomplete` | `uncomplete {id}` | none | `"Task marked as Pending"` | `"Task not found."` |
| `quit` / `q` | `quit` or `q` | none | `"Goodbye!"` | -- |
| (invalid) | anything else | none | -- | `"Unknown command. Try: add, list, update, delete, complete, quit"` |
| (bad ID) | non-integer after command | none | -- | `"Invalid task ID. Please enter a number."` |

## Complexity Tracking

> No violations detected. No complexity tracking needed.

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Table formatting breaks with long titles | Low | `truncate()` function caps display width |
| ID overflow after millions of add/delete cycles | Negligible | Python int has no upper bound |
| Ctrl+C during input() not caught | Medium | Wrap entire main() in try/except KeyboardInterrupt |
| Unicode characters misalign table columns | Low | Use fixed-width formatting with padding |

## Follow-ups

- `/sp.tasks` to generate implementation tasks from this plan
- Consider adding a `tests/test_todo.py` task for unit tests
- Phase II will extend this to FastAPI + PostgreSQL + authentication
