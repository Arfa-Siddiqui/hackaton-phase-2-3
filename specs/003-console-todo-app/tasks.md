# Tasks: Phase I Console Todo App

**Input**: Design documents from `specs/003-console-todo-app/`
**Prerequisites**: plan.md (required), spec.md (required), data-model.md, contracts/cli-commands.md

**Tests**: Not explicitly requested in the spec. Test tasks included as optional in Phase 7 (Polish).

**Organization**: Tasks are grouped by user story. Since all code lives in a single file (`src/todo.py`), tasks within the same story are sequential (not parallelizable). However, user stories US1-US5 are independent once the foundation is in place.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- All paths are relative to repository root

---

## Phase 1: Setup

**Purpose**: Create the project file structure and module scaffolding

- [ ] T001 Create project directory structure: `src/` directory and empty `src/todo.py` file
- [ ] T002 Add module docstring, imports (`datetime`, `typing`), and `if __name__ == "__main__"` guard in `src/todo.py`
- [ ] T003 Add module-level data store `tasks: list[dict] = []` in `src/todo.py` per P1-DATA-003

**Acceptance**: `python src/todo.py` runs without error (exits immediately since no main loop yet).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Input parsing and display helpers that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T004 Implement `get_next_id() -> int` in `src/todo.py` -- returns `max(t["id"] for t in tasks) + 1` or `1` if empty. Ref: plan.md Component 1, P1-DATA-002
- [ ] T005 Implement `parse_command(raw_input: str) -> tuple[str, str]` in `src/todo.py` -- strips, lowercases, splits on first space. Empty input returns `("list", "")`. Ref: plan.md Component 4
- [ ] T006 Implement `parse_id(args: str) -> int | None` in `src/todo.py` -- attempts int conversion, returns None on failure. Ref: plan.md Component 4, P1-ERR-004
- [ ] T007 Implement `truncate(text: str, max_len: int) -> str` in `src/todo.py` -- truncates with "..." if text exceeds max_len. Ref: plan.md Component 3
- [ ] T008 Implement `format_task_table(task_list: list[dict]) -> str` in `src/todo.py` -- returns formatted table string with columns ID, Title (max 20), Description (max 20), Status. Returns "No tasks yet." if list empty. Ref: plan.md Component 3, P1-UI-003, P1-UI-004

**Checkpoint**: All helper functions exist. Not yet callable from a menu -- but individually testable.

---

## Phase 3: User Story 1 - Adding New Tasks (Priority: P1) MVP

**Goal**: Users can create tasks with title + optional description and see confirmation with assigned ID.

**Independent Test**: Run app, type `add`, enter title "Buy groceries" and description "Milk, eggs", verify confirmation "Task added: Buy groceries (ID: 1)".

### Implementation for User Story 1

- [ ] T009 [US1] Implement `add_task(title: str, description: str = "") -> dict | None` in `src/todo.py` -- validates title (1-200 chars after strip, required), description (max 1000 chars), creates task dict with id/title/description/completed=False/created_at, appends to tasks list, returns created task or None on validation failure. Ref: spec.md US1, plan.md Component 2, P1-CRUD-001, P1-DATA-001
- [ ] T010 [US1] Implement `handle_add() -> None` in `src/todo.py` -- prompts "Enter task title: " and "Enter description (optional): ", calls `add_task()`, prints "Task added: {title} (ID: {id})" on success or error message on failure. Ref: contracts/cli-commands.md Add, P1-CRUD-001
- [ ] T011 [US1] Implement skeleton `main() -> None` in `src/todo.py` -- wraps entire function in try/except KeyboardInterrupt (prints "Goodbye!"), contains while True loop that calls `input("todo> ")`, uses `parse_command()`, dispatches `add` to `handle_add()` and `quit`/`q` to break with "Goodbye!". Unknown commands print error message. Ref: plan.md Component 5, P1-UI-001, P1-UI-005, P1-ERR-001, P1-CRUD-007

**Checkpoint**: App runs. User can add tasks and quit. `python src/todo.py` starts the loop.

---

## Phase 4: User Story 2 - Viewing All Tasks (Priority: P1)

**Goal**: Users can see all tasks in a tabular format. Empty input defaults to list.

**Independent Test**: Add 2-3 tasks, type `list` (or press Enter), verify table shows all tasks with correct IDs, titles, descriptions, and status.

### Implementation for User Story 2

- [ ] T012 [US2] Implement `list_tasks() -> list[dict]` in `src/todo.py` -- returns copy of tasks list sorted by id. Ref: plan.md Component 2, P1-CRUD-002
- [ ] T013 [US2] Implement `handle_list() -> None` in `src/todo.py` -- calls `list_tasks()`, if empty prints "No tasks yet.", otherwise calls `format_task_table()` and prints result. Ref: contracts/cli-commands.md List, P1-UI-004
- [ ] T014 [US2] Add `list` command dispatch to `main()` in `src/todo.py` -- routes `"list"` and empty input `""` to `handle_list()`. Ref: P1-UI-002, FR-011

**Checkpoint**: App supports add + list + quit. Full MVP loop: add tasks, view them, quit.

---

## Phase 5: User Story 3 - Marking Tasks Complete/Incomplete (Priority: P1)

**Goal**: Users can toggle task completion status with `complete` and `uncomplete` commands.

**Independent Test**: Add a task, type `complete 1`, verify "Task marked as Completed". Type `list`, verify status shows "Completed". Type `uncomplete 1`, verify "Task marked as Pending".

### Implementation for User Story 3

- [ ] T015 [US3] Implement `find_task(task_id: int) -> dict | None` in `src/todo.py` -- searches tasks list for matching id, returns task dict or None. Ref: plan.md Component 2
- [ ] T016 [US3] Implement `complete_task(task_id: int) -> dict | None` in `src/todo.py` -- calls find_task(), sets completed=True, returns task or None. Ref: P1-CRUD-005
- [ ] T017 [US3] Implement `uncomplete_task(task_id: int) -> dict | None` in `src/todo.py` -- calls find_task(), sets completed=False, returns task or None. Ref: P1-CRUD-006
- [ ] T018 [US3] Implement `handle_complete(args: str)` and `handle_uncomplete(args: str)` in `src/todo.py` -- parse ID from args, call respective function, print "Task marked as Completed"/"Task marked as Pending" on success, "Task not found." or "Invalid task ID..." on failure. Ref: contracts/cli-commands.md Complete/Uncomplete
- [ ] T019 [US3] Add `complete` and `uncomplete` command dispatch to `main()` in `src/todo.py`. Ref: P1-UI-001

**Checkpoint**: Core workflow complete: add, list, complete, uncomplete, quit.

---

## Phase 6: User Story 4 - Updating Tasks (Priority: P2)

**Goal**: Users can modify task title and/or description. Blank input preserves existing values.

**Independent Test**: Add a task, type `update 1`, change title, leave description blank, verify only title changed in list view.

### Implementation for User Story 4

- [ ] T020 [US4] Implement `update_task(task_id: int, title: str | None = None, description: str | None = None) -> dict | None` in `src/todo.py` -- finds task, updates only non-None/non-empty fields, validates title length (1-200) and description length (max 1000) if provided, returns updated task or None. Ref: plan.md Component 2, P1-CRUD-003, FR-006
- [ ] T021 [US4] Implement `handle_update(args: str) -> None` in `src/todo.py` -- parses ID, prompts "New title (leave blank to keep): " and "New description (leave blank to keep): ", calls update_task() with None for blank inputs, prints "Task updated." on success or error on failure. Ref: contracts/cli-commands.md Update
- [ ] T022 [US4] Add `update` command dispatch to `main()` in `src/todo.py`. Ref: P1-UI-001

**Checkpoint**: Add, list, update, complete, uncomplete, quit all work.

---

## Phase 7: User Story 5 - Deleting Tasks (Priority: P2)

**Goal**: Users can permanently remove tasks. Deleted IDs are never reused.

**Independent Test**: Add 3 tasks (IDs 1,2,3), delete task 2, verify list shows only 1 and 3. Add new task, verify it gets ID 4 (not 2).

### Implementation for User Story 5

- [ ] T023 [US5] Implement `delete_task(task_id: int) -> bool` in `src/todo.py` -- finds and removes task from list, returns True on success, False if not found. Ref: plan.md Component 2, P1-CRUD-004
- [ ] T024 [US5] Implement `handle_delete(args: str) -> None` in `src/todo.py` -- parses ID, calls delete_task(), prints "Task deleted." on success or error on failure. Ref: contracts/cli-commands.md Delete
- [ ] T025 [US5] Add `delete` command dispatch to `main()` in `src/todo.py`. Ref: P1-UI-001

**Checkpoint**: All 7 commands work: add, list, update, delete, complete, uncomplete, quit.

---

## Phase 8: User Story 6 - Navigation & Error Handling (Priority: P1)

**Goal**: All edge cases and error paths handled gracefully. No crashes on any input.

**Independent Test**: Enter invalid commands, non-integer IDs, whitespace-only titles, Ctrl+C -- verify no crashes and correct error messages for each.

### Implementation for User Story 6

- [ ] T026 [US6] Add input validation edge cases in `src/todo.py` -- ensure whitespace-only titles rejected (FR-019), title >200 chars rejected, description >1000 chars rejected across all commands that accept them. Ref: spec.md Edge Cases, P1-ERR-003
- [ ] T027 [US6] Verify all error messages match exact constitution strings in `src/todo.py` -- "Unknown command. Try: add, list, update, delete, complete, quit" (P1-ERR-001), "Task not found." (P1-ERR-002), "Title is required." (P1-ERR-003), "Invalid task ID. Please enter a number." (P1-ERR-004)
- [ ] T028 [US6] Verify KeyboardInterrupt handling covers all input() calls in `src/todo.py` -- Ctrl+C during title prompt, description prompt, or menu prompt all result in "Goodbye!" exit. Ref: P1-UI-005, FR-016

**Checkpoint**: Application is crash-proof. All 19 functional requirements satisfied.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and cleanup

- [ ] T029 Verify PEP 8 compliance and type hints on all functions in `src/todo.py`. Ref: P1-CODE-001, P1-CODE-002
- [ ] T030 Verify no function exceeds 30 lines in `src/todo.py`. Ref: P1-CODE-006
- [ ] T031 Verify no use of eval(), exec(), os.system(), or filesystem I/O in `src/todo.py`. Ref: P1-SEC-002, P1-SEC-003
- [ ] T032 Run full manual test: execute quickstart.md scenario end-to-end in terminal. Ref: specs/003-console-todo-app/quickstart.md
- [ ] T033 [P] (OPTIONAL) Create `tests/test_todo.py` with unit tests for all CRUD functions using unittest. Ref: P1-TEST-001, P1-TEST-002

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup ──────────────────▶ Phase 2: Foundational ──▶ Phases 3-8: User Stories ──▶ Phase 9: Polish
   (T001-T003)                        (T004-T008)              (T009-T028)                  (T029-T033)
```

### User Story Dependencies

- **US1 (Add Tasks)**: Depends on Phase 2 only. No other story dependencies. START HERE.
- **US2 (List Tasks)**: Depends on Phase 2 only. Independent of US1 (can display empty list).
- **US3 (Complete/Uncomplete)**: Depends on Phase 2. Uses `find_task()` which is implemented here.
- **US4 (Update Tasks)**: Depends on Phase 2 + `find_task()` from US3. Implement after US3.
- **US5 (Delete Tasks)**: Depends on Phase 2 + `find_task()` from US3. Implement after US3.
- **US6 (Error Handling)**: Depends on all other stories being implemented. IMPLEMENT LAST.

### Recommended Execution Order

```
T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008    (Setup + Foundation)
  → T009 → T010 → T011                                      (US1: Add + skeleton main)
  → T012 → T013 → T014                                      (US2: List)
  → T015 → T016 → T017 → T018 → T019                        (US3: Complete/Uncomplete)
  → T020 → T021 → T022                                      (US4: Update)
  → T023 → T024 → T025                                      (US5: Delete)
  → T026 → T027 → T028                                      (US6: Error hardening)
  → T029 → T030 → T031 → T032                               (Polish)
  → T033 (optional)                                          (Unit tests)
```

### Parallel Opportunities

Since all code lives in `src/todo.py`, most tasks within a story are sequential. However:

- **T007 and T008** can run in parallel (separate functions, no dependencies)
- **T029, T030, T031** are review tasks that can run in parallel
- **T033** (tests) is in a separate file and can run in parallel with T029-T032
- **US4 and US5** are independent of each other (both depend on US3's `find_task()`) -- if team capacity allows, they can be implemented in parallel by different developers

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T008)
3. Complete Phase 3: US1 - Add Tasks (T009-T011)
4. Complete Phase 4: US2 - List Tasks (T012-T014)
5. **STOP and VALIDATE**: `python src/todo.py` -- can add and view tasks
6. This is a usable MVP

### Full Delivery

1. MVP (above) + US3 (Complete) + US4 (Update) + US5 (Delete) + US6 (Errors)
2. Polish phase
3. Optional: Unit tests

---

## Summary

| Metric | Count |
|--------|-------|
| **Total tasks** | 33 (T001-T033) |
| **Setup** | 3 tasks (T001-T003) |
| **Foundational** | 5 tasks (T004-T008) |
| **US1 (Add)** | 3 tasks (T009-T011) |
| **US2 (List)** | 3 tasks (T012-T014) |
| **US3 (Complete)** | 5 tasks (T015-T019) |
| **US4 (Update)** | 3 tasks (T020-T022) |
| **US5 (Delete)** | 3 tasks (T023-T025) |
| **US6 (Errors)** | 3 tasks (T026-T028) |
| **Polish** | 5 tasks (T029-T033) |
| **Parallel opportunities** | 4 identified |
| **Output file** | `src/todo.py` (single file) |
| **Optional test file** | `tests/test_todo.py` |

---

## Notes

- All 33 tasks target a single file: `src/todo.py` (except T033 which creates `tests/test_todo.py`)
- Each task is small enough to complete in one focused session
- Commit after each phase checkpoint for clean git history
- Stop at any checkpoint to validate independently
- Constitution compliance verified in plan.md (44/44 PASS)
