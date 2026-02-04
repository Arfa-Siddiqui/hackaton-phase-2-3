# Feature Specification: Phase I In-Memory Console Todo App

**Feature Branch**: `003-console-todo-app`
**Created**: 2026-01-31
**Status**: Draft
**Input**: User description: "Phase I In-Memory Python Console Todo App with full CRUD operations -- single-user, local-only, text-based menu, no persistence"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Adding New Tasks (Priority: P1)

As a user managing my daily activities, I want to quickly capture new tasks with a title and optional details, so that I can record everything I need to do without forgetting important items.

**Why this priority**: Adding tasks is the core input mechanism. Without this, the app has no purpose. Every other feature depends on tasks existing in the system.

**Independent Test**: Can be fully tested by running the application, entering the add command, providing title and description inputs, and verifying a confirmation message with the assigned task ID is displayed.

**Acceptance Scenarios**:

1. **Given** I am at the main menu, **When** I select the add command and enter "Buy groceries" as the title and skip the description, **Then** a new task is created with an auto-generated unique ID, the title is set to "Buy groceries", the description is empty, completed status is false, the creation timestamp is recorded, and I see a confirmation message showing the task title and ID.
2. **Given** I am at the main menu, **When** I select add and provide title "Call dentist" and description "Schedule cleaning appointment for next month", **Then** a new task is created with both fields populated and I see confirmation showing the title and assigned ID.
3. **Given** I am at the main menu, **When** I select add and submit an empty title, **Then** no task is created and I see an error message indicating the title is required.
4. **Given** I am at the main menu, **When** I select add and enter a title longer than 200 characters, **Then** no task is created and I see an error message about the title length limit.
5. **Given** I am at the main menu, **When** I select add and enter a description longer than 1000 characters, **Then** no task is created and I see an error message about the description length limit.

---

### User Story 2 - Viewing All Tasks (Priority: P1)

As a user with multiple responsibilities, I want to see my complete list of tasks at a glance in a clear format, so that I can understand my workload and decide what to work on next.

**Why this priority**: Without the ability to view tasks, users cannot make decisions or track progress. This is the primary output mechanism and should be the default behavior when no command is specified.

**Independent Test**: Can be fully tested by adding several tasks (some completed, some not), then issuing the list command and verifying all tasks appear with correct ID, title, description, and completion status in a readable format.

**Acceptance Scenarios**:

1. **Given** no tasks exist, **When** I select the list command or press enter with no input, **Then** I see a friendly message "No tasks yet." and I am returned to the main menu.
2. **Given** three tasks exist (two incomplete, one completed), **When** I select the list command, **Then** all three tasks are displayed in a tabular format showing ID, title, description (truncated if long), and status (Pending or Completed), ordered by their IDs.
3. **Given** tasks with IDs 1, 2, and 3 exist and then task 2 was deleted, **When** I select the list command, **Then** only tasks 1 and 3 are displayed with no errors about the missing ID.
4. **Given** I am at the main menu, **When** I press enter without typing any command, **Then** the system defaults to showing the task list.

---

### User Story 3 - Marking Tasks Complete or Incomplete (Priority: P1)

As a user tracking my progress, I want to toggle task completion status, so that I can see what I've accomplished and what still needs attention.

**Why this priority**: Task completion is the primary measure of productivity and the main reason users track tasks. Without this, the app is just a static list with no progress tracking.

**Independent Test**: Can be fully tested by creating tasks, marking them complete, verifying the status change in the list view, then marking them incomplete again and verifying the reversal.

**Acceptance Scenarios**:

1. **Given** an incomplete task exists with ID 3, **When** I issue the complete command for task ID 3, **Then** the task status changes to completed, I see a confirmation "Task marked as Completed", and subsequent list views show the task as Completed.
2. **Given** a completed task exists with ID 4, **When** I issue the uncomplete command for task ID 4, **Then** the task status changes to incomplete, I see a confirmation "Task marked as Pending", and subsequent list views show the task as Pending.
3. **Given** no task exists with ID 50, **When** I issue the complete command for task ID 50, **Then** no changes are made and I see an error message "Task not found."
4. **Given** an already-completed task exists with ID 6, **When** I issue the complete command for task ID 6, **Then** the task remains completed (idempotent) and I see a confirmation message without error.
5. **Given** an already-incomplete task exists with ID 7, **When** I issue the uncomplete command for task ID 7, **Then** the task remains incomplete (idempotent) and I see a confirmation message without error.

---

### User Story 4 - Updating Existing Tasks (Priority: P2)

As a user whose plans change, I want to modify task title or description after creation, so that I can keep my task list accurate without having to delete and recreate tasks.

**Why this priority**: Important for maintenance but users can work around this by deleting and recreating tasks. Not blocking for the core add-view-complete workflow.

**Independent Test**: Can be fully tested by creating a task, issuing the update command, providing new values for title and/or description, and verifying the changes appear in the list view while other fields remain unchanged.

**Acceptance Scenarios**:

1. **Given** a task exists with ID 1, title "Buy milk", and description "From corner store", **When** I issue the update command for task ID 1 and provide a new title "Buy almond milk" but leave description blank, **Then** the title updates to "Buy almond milk", the description remains "From corner store", and all other fields are unchanged.
2. **Given** a task exists with ID 2 and no description, **When** I issue the update command for task ID 2 and add a description "With team leads, discuss Q2 goals" but leave the title blank, **Then** the description is added and the title remains unchanged.
3. **Given** no task exists with ID 99, **When** I issue the update command for task ID 99, **Then** no changes are made and I see "Task not found."
4. **Given** a task exists with ID 1, **When** I issue the update command and leave both title and description blank, **Then** no fields change and the task remains as-is.

---

### User Story 5 - Deleting Tasks (Priority: P2)

As a user managing a dynamic task list, I want to permanently remove tasks that are no longer relevant, so that my list stays focused on current priorities without clutter.

**Why this priority**: Useful for list hygiene but not essential for the core workflow. Users can leave completed or irrelevant tasks in place as a workaround.

**Independent Test**: Can be fully tested by creating tasks, deleting one by ID, verifying it no longer appears in the list, and verifying that the deleted task's ID is never reassigned to a new task.

**Acceptance Scenarios**:

1. **Given** a task exists with ID 5, **When** I issue the delete command for task ID 5, **Then** the task is removed from the list, I see confirmation "Task deleted.", and subsequent list commands do not show task ID 5.
2. **Given** no task exists with ID 100, **When** I issue the delete command for task ID 100, **Then** no changes are made and I see "Task not found."
3. **Given** tasks with IDs 1, 2, and 3 exist, **When** I delete task ID 2 and then add a new task, **Then** the new task receives ID 4 (never reusing ID 2).
4. **Given** only one task exists with ID 7, **When** I delete it, **Then** the list shows "No tasks yet." and the next added task receives ID 8.

---

### User Story 6 - Application Navigation and Exit (Priority: P1)

As a user, I want a clear, predictable menu system with a graceful exit option, so that I can navigate the application confidently and quit without data loss concerns.

**Why this priority**: The menu loop is the shell that contains all other features. Without reliable navigation and exit, none of the other features are usable.

**Independent Test**: Can be fully tested by entering various commands (valid and invalid), verifying the correct responses, and confirming the application exits gracefully on quit or Ctrl+C.

**Acceptance Scenarios**:

1. **Given** I am at the main menu, **When** I type "quit" or "q", **Then** the application exits and I see "Goodbye!"
2. **Given** I am at the main menu, **When** I press Ctrl+C, **Then** the application exits gracefully with "Goodbye!" instead of a crash or traceback.
3. **Given** I am at the main menu, **When** I type an unrecognized command like "xyz", **Then** I see "Unknown command. Try: add, list, update, delete, complete, quit" and I am returned to the main menu.
4. **Given** I am at the main menu, **When** I enter a non-integer value where a task ID is expected (e.g., "delete abc"), **Then** the application does not crash and I see a user-friendly error message.

---

### Edge Cases

- **Whitespace-only title**: User enters only spaces or tabs as task title -- should be treated as empty and rejected with "Title is required."
- **Maximum boundary values**: User enters exactly 200 characters for title and exactly 1000 characters for description -- should be accepted successfully.
- **Unicode and special characters**: User enters emojis, accented characters, or symbols in title/description -- should be stored and displayed correctly.
- **Very large ID numbers**: After many add/delete cycles, task IDs could reach large numbers -- system should handle without overflow or display issues.
- **Ctrl+C during input prompts**: User presses Ctrl+C while entering task title or description -- should exit gracefully with "Goodbye!" without partial data corruption.
- **Case sensitivity of commands**: User enters "ADD", "LiSt", or "QUIT" -- should be handled (case-insensitive for user friendliness).
- **Leading/trailing whitespace in input**: User enters "  Buy milk  " as title -- should be trimmed to "Buy milk".
- **Empty input after invalid command**: User enters unrecognized command, then presses enter with no input -- should show error for invalid command first, then default to list on empty input.
- **Duplicate titles**: User adds two tasks with identical titles -- both should be created with separate IDs (duplicates are allowed).
- **Rapid sequential operations**: User adds, deletes, updates, and completes multiple tasks in succession -- each operation should complete correctly without data corruption.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create a new task by providing a title (required, 1-200 characters) and an optional description (max 1000 characters).
- **FR-002**: System MUST assign each new task a unique, auto-incrementing integer ID starting from 1. IDs MUST NOT be reused after deletion.
- **FR-003**: System MUST record the creation timestamp for each task at the moment it is created.
- **FR-004**: System MUST display all tasks in a clear tabular format showing ID, title, description (truncated if needed), and completion status (Pending or Completed).
- **FR-005**: System MUST display "No tasks yet." when the task list is empty.
- **FR-006**: System MUST allow users to update the title and/or description of an existing task by specifying its ID. Fields left blank during update MUST retain their current values.
- **FR-007**: System MUST allow users to permanently delete a task by specifying its ID, with a confirmation message upon success.
- **FR-008**: System MUST allow users to mark a task as completed or mark a completed task back to incomplete, with a confirmation message upon success.
- **FR-009**: System MUST present a text-based menu loop that continuously accepts commands until the user chooses to quit.
- **FR-010**: System MUST accept these commands: `add`, `list`, `update`, `delete`, `complete`, `uncomplete`, `quit` (or `q`).
- **FR-011**: System MUST treat empty input (pressing enter with no command) as the `list` command.
- **FR-012**: System MUST display "Unknown command. Try: add, list, update, delete, complete, quit" for unrecognized commands.
- **FR-013**: System MUST display "Task not found." when an operation references a non-existent task ID.
- **FR-014**: System MUST display "Title is required." when a user attempts to add a task with an empty title.
- **FR-015**: System MUST handle non-integer ID input gracefully without crashing, showing a user-friendly error message.
- **FR-016**: System MUST handle Ctrl+C (keyboard interrupt) gracefully, displaying "Goodbye!" and exiting cleanly.
- **FR-017**: System MUST NOT throw unhandled exceptions for any user input scenario.
- **FR-018**: System MUST default new tasks to incomplete status (not completed).
- **FR-019**: System MUST trim leading and trailing whitespace from user input for titles and commands.

### Key Entities

- **Task**: Represents a single todo item that a user wants to track. A task has a unique numeric identifier, a short title (required, up to 200 characters), an optional longer description (up to 1000 characters), a completion status (pending or completed), and a creation timestamp. Tasks are ordered by their ID.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can add a new task (title + optional description) in under 15 seconds from the main menu.
- **SC-002**: Users can view all their tasks in a single glance with clear status indicators (Pending/Completed).
- **SC-003**: 100% of CRUD operations (add, list, update, delete, complete) produce a confirmation or error message -- no silent failures.
- **SC-004**: 100% of invalid inputs (empty title, bad ID, unknown command, non-integer ID, Ctrl+C) are handled gracefully without application crashes.
- **SC-005**: Users can complete the full lifecycle of a task (add, view, complete, delete) in under 60 seconds using only the text menu.
- **SC-006**: The application starts and is ready to accept commands in under 2 seconds.
- **SC-007**: Task list display remains readable and properly formatted with up to 100 tasks.
- **SC-008**: Every user action produces visible feedback within 1 second (no unresponsive states).

## Assumptions

- This is a single-user, local-only application. No authentication, authorization, or multi-user features are needed.
- All data is stored in memory only. When the application exits, all tasks are lost. This is by design for Phase I.
- The user interacts via a terminal/command-line interface. No graphical UI is provided.
- Commands are case-insensitive for user friendliness (e.g., "ADD" and "add" both work).
- Leading and trailing whitespace in titles is trimmed automatically.
- Duplicate task titles are allowed -- each gets a unique ID.
- Task descriptions can be empty (users are not required to provide them).
- The creation timestamp is set automatically and cannot be modified by the user.
- The complete/uncomplete commands are idempotent -- completing an already-completed task is not an error.
- No confirmation prompt is required before deletion (single-step delete).

## Out of Scope

- Data persistence (files, databases, cloud storage) -- all data is in-memory only
- User authentication or multi-user support
- Task categories, tags, labels, or priorities
- Task due dates, reminders, or recurring tasks
- Search or filter functionality (beyond the basic list command)
- Undo/redo functionality
- Task sorting or reordering
- Import/export of task data
- Color-coded terminal output or rich formatting
- Configuration files or user preferences
- Network connectivity or API endpoints
- Graphical user interface

## Dependencies

- A terminal/command-line environment capable of running the application
- No external dependencies beyond the standard runtime environment
