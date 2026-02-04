# Constitution -- Phase I: In-Memory Python Console Todo App

> This is the governance document for Phase I of the Todo App.
> All agents, sub-agents, and contributors MUST comply with these principles.
> Last updated: 2026-01-31

---

## Section 1: Technology Constraints

1. **P1-TECH-001** -- The application MUST use Python 3.8+ and the standard library only. No external packages (pip install) are permitted.
2. **P1-TECH-002** -- Storage MUST be in-memory only (a Python `list` of `dict` objects). No files, databases, or network calls.
3. **P1-TECH-003** -- The application MUST be runnable with a single command: `python src/todo.py`.

## Section 2: Code Quality

4. **P1-CODE-001** -- All code MUST follow PEP 8 style guidelines.
5. **P1-CODE-002** -- All functions MUST include type hints for parameters and return values.
6. **P1-CODE-003** -- Code MUST be organized into discrete, single-responsibility functions (`add_task`, `list_tasks`, `update_task`, `delete_task`, `complete_task`).
7. **P1-CODE-004** -- Functions SHOULD be pure where possible (accept data, return data) to enable unit testing.
8. **P1-CODE-005** -- The main loop MUST be separated from business logic. The `main()` function handles I/O; helper functions handle data.
9. **P1-CODE-006** -- No function SHOULD exceed 30 lines. If it does, refactor.

## Section 3: Data Model

10. **P1-DATA-001** -- Each task MUST be a dictionary with exactly these keys:
    - `id`: `int` -- auto-incrementing, starting at 1
    - `title`: `str` -- required, 1-200 characters
    - `description`: `str` -- optional, max 1000 characters (empty string if omitted)
    - `completed`: `bool` -- default `False`
    - `created_at`: `str` -- ISO 8601 format (e.g., `"2025-12-12T10:15:30"`)
11. **P1-DATA-002** -- Task IDs MUST NOT be reused after deletion. The next ID is always `max(existing_ids) + 1` or `1` if the list is empty.
12. **P1-DATA-003** -- The task list MUST be a module-level variable (e.g., `tasks: list[dict] = []`), not a global scattered across functions.

## Section 4: User Interface

13. **P1-UI-001** -- The application MUST present a text-based menu loop that accepts these commands: `add`, `list`, `update`, `delete`, `complete`, `uncomplete`, `quit` (or `q`).
14. **P1-UI-002** -- Empty input SHOULD default to the `list` command.
15. **P1-UI-003** -- The `list` command MUST display tasks in a clean tabular format:
    ```
    ID | Title                | Description          | Status
    1  | Buy groceries        | Milk, eggs, bread    | Pending
    2  | Finish report        |                      | Completed
    ```
16. **P1-UI-004** -- If the task list is empty, display: `"No tasks yet."`
17. **P1-UI-005** -- Ctrl+C MUST be caught and handled with a graceful `"Goodbye!"` message instead of a traceback.

## Section 5: Error Handling

18. **P1-ERR-001** -- Invalid command MUST show: `"Unknown command. Try: add, list, update, delete, complete, quit"`
19. **P1-ERR-002** -- Invalid or non-existent task ID MUST show: `"Task not found."`
20. **P1-ERR-003** -- Empty title on `add` MUST show: `"Title is required."`
21. **P1-ERR-004** -- Non-integer ID input MUST NOT crash the application. Show a user-friendly message.
22. **P1-ERR-005** -- The application MUST NOT throw unhandled exceptions under any user input scenario.

## Section 6: CRUD Operation Contracts

23. **P1-CRUD-001 (Add)** -- `add` MUST prompt for title then description. On success: `"Task added: [title] (ID: X)"`.
24. **P1-CRUD-002 (List)** -- `list` MUST show all tasks with ID, title, description (truncated if long), and status (Pending/Completed).
25. **P1-CRUD-003 (Update)** -- `update <id>` MUST prompt for new title and description. Blank input keeps the existing value.
26. **P1-CRUD-004 (Delete)** -- `delete <id>` MUST remove the task and confirm: `"Task deleted."`.
27. **P1-CRUD-005 (Complete)** -- `complete <id>` MUST set `completed = True` and confirm: `"Task marked as Completed"`.
28. **P1-CRUD-006 (Uncomplete)** -- `uncomplete <id>` MUST set `completed = False` and confirm: `"Task marked as Pending"`.
29. **P1-CRUD-007 (Quit)** -- `quit` or `q` MUST exit the loop and print: `"Goodbye!"`.

## Section 7: Security & Scope (Phase I)

30. **P1-SEC-001** -- Phase I is single-user, local-only. No authentication is required.
31. **P1-SEC-002** -- No user input MUST be passed to `eval()`, `exec()`, or `os.system()`. All input is treated as plain text.
32. **P1-SEC-003** -- Phase I MUST NOT read from or write to the filesystem, network, or environment variables.

## Section 8: Testing Principles

33. **P1-TEST-001** -- Every CRUD function SHOULD be independently testable by passing a task list and asserting the return value or mutation.
34. **P1-TEST-002** -- Edge cases MUST be considered: empty list, duplicate titles, max-length title (200 chars), special characters in input.
35. **P1-TEST-003** -- The main loop SHOULD be testable via mocking `input()` and `print()`.

## Section 9: Project Structure

36. **P1-STRUCT-001** -- The project MUST follow this directory layout:
    ```
    todo-phase1/
    ├── src/
    │   └── todo.py          # Main application
    ├── README.md
    ├── CLAUDE.md
    ├── AGENTS.md
    └── .specify/
    ```

## Section 10: Agent Behavior (Derived from Skills)

37. **P1-AGENT-001** -- When an agent processes a CRUD request, it MUST scope the operation to the correct context (Phase I: single in-memory list; Phase II+: authenticated user_id).
38. **P1-AGENT-002** -- Agents SHOULD use natural, confirmatory language (e.g., "Added 'Buy milk' to your list!") rather than raw data dumps.
39. **P1-AGENT-003** -- When task ID is not found, agents MUST respond with a helpful message and suggest listing tasks.
40. **P1-AGENT-004** -- Intent parsing MUST follow the patterns defined in the "Natural Language Todo Intent Parsing" skill: add/create -> add_task, show/list -> list_tasks, mark/done -> complete_task, delete/remove -> delete_task, change/update -> update_task.
41. **P1-AGENT-005** -- When intent is ambiguous, agents MUST ask for clarification before executing. Never guess destructive operations (delete, complete).

## Section 11: Evolution Rules

42. **P1-EVOLVE-001** -- This constitution MUST be updated via `/sp.constitution` only. Manual edits are discouraged.
43. **P1-EVOLVE-002** -- Any principle change that impacts architecture SHOULD trigger an ADR suggestion.
44. **P1-EVOLVE-003** -- Phase II principles MUST NOT override Phase I principles. They extend in a new section or a separate constitution file.

---

> **Total Principles: 44**
> **Enforcement: All MUST rules are mandatory. SHOULD rules are strongly recommended but may be overridden with documented justification.**
