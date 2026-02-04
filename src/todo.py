"""Phase I: In-Memory Console Todo App.

A single-user, text-based todo application with full CRUD operations.
All data is stored in memory (lost on exit). No external dependencies.

Usage:
    python src/todo.py
"""

from datetime import datetime
from typing import Dict, List, Optional, Tuple


# ---------------------------------------------------------------------------
# Data Store (P1-DATA-003: module-level variable)
# ---------------------------------------------------------------------------

tasks: List[Dict] = []


# ---------------------------------------------------------------------------
# Component 1: ID Generation (P1-DATA-002)
# ---------------------------------------------------------------------------

def get_next_id() -> int:
    """Return the next available task ID. IDs are never reused."""
    if not tasks:
        return 1
    return max(t["id"] for t in tasks) + 1


# ---------------------------------------------------------------------------
# Component 4: Input Helpers (P1-UI-001, P1-UI-002, P1-ERR-004)
# ---------------------------------------------------------------------------

def parse_command(raw_input: str) -> Tuple[str, str]:
    """Parse raw input into (command, args). Empty input defaults to 'list'."""
    stripped = raw_input.strip()
    if not stripped:
        return ("list", "")
    parts = stripped.split(None, 1)
    command = parts[0].lower()
    args = parts[1] if len(parts) > 1 else ""
    return (command, args)


def parse_id(args: str) -> Optional[int]:
    """Parse a task ID from string. Returns None if not a valid integer."""
    stripped = args.strip()
    if not stripped:
        return None
    try:
        return int(stripped)
    except ValueError:
        return None


# ---------------------------------------------------------------------------
# Component 3: Display Helpers (P1-UI-003, P1-UI-004)
# ---------------------------------------------------------------------------

def truncate(text: str, max_len: int) -> str:
    """Truncate text to max_len characters, appending '...' if needed."""
    if len(text) <= max_len:
        return text
    return text[: max_len - 3] + "..."


def format_task_table(task_list: List[Dict]) -> str:
    """Format a list of tasks as a readable table string."""
    if not task_list:
        return "No tasks yet."
    header = (
        f"{'ID':<4} | {'Title':<20} | {'Description':<20} | {'Status':<10}"
    )
    separator = "-" * len(header)
    lines = [header, separator]
    for t in task_list:
        status = "Completed" if t["completed"] else "Pending"
        title = truncate(t["title"], 20)
        desc = truncate(t["description"], 20)
        lines.append(
            f"{t['id']:<4} | {title:<20} | {desc:<20} | {status:<10}"
        )
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Component 2: CRUD Functions (P1-CODE-003, P1-CODE-004)
# ---------------------------------------------------------------------------

def find_task(task_id: int) -> Optional[Dict]:
    """Find a task by ID. Returns the task dict or None."""
    for t in tasks:
        if t["id"] == task_id:
            return t
    return None


def add_task(title: str, description: str = "") -> Optional[Dict]:
    """Create a new task. Returns the task dict or None on failure."""
    title = title.strip()
    if not title:
        return None
    if len(title) > 200:
        return None
    if len(description) > 1000:
        return None
    task: Dict = {
        "id": get_next_id(),
        "title": title,
        "description": description.strip(),
        "completed": False,
        "created_at": datetime.now().isoformat(timespec="seconds"),
    }
    tasks.append(task)
    return task


def list_tasks() -> List[Dict]:
    """Return a copy of the tasks list sorted by ID."""
    return sorted(tasks, key=lambda t: t["id"])


def update_task(
    task_id: int,
    title: Optional[str] = None,
    description: Optional[str] = None,
) -> Optional[Dict]:
    """Update a task's title and/or description. Returns task or None."""
    task = find_task(task_id)
    if task is None:
        return None
    if title is not None:
        title = title.strip()
        if not title:
            return None
        if len(title) > 200:
            return None
        task["title"] = title
    if description is not None:
        if len(description) > 1000:
            return None
        task["description"] = description.strip()
    return task


def delete_task(task_id: int) -> bool:
    """Delete a task by ID. Returns True on success, False if not found."""
    task = find_task(task_id)
    if task is None:
        return False
    tasks.remove(task)
    return True


def complete_task(task_id: int) -> Optional[Dict]:
    """Mark a task as completed (idempotent). Returns task or None."""
    task = find_task(task_id)
    if task is None:
        return None
    task["completed"] = True
    return task


def uncomplete_task(task_id: int) -> Optional[Dict]:
    """Mark a task as pending (idempotent). Returns task or None."""
    task = find_task(task_id)
    if task is None:
        return None
    task["completed"] = False
    return task


# ---------------------------------------------------------------------------
# Component 5: Command Handlers
# ---------------------------------------------------------------------------

def handle_add() -> None:
    """Handle the 'add' command: prompt for title and description."""
    try:
        title = input("Enter task title: ").strip()
    except (KeyboardInterrupt, EOFError):
        print("\nGoodbye!")
        raise SystemExit(0)

    if not title:
        print("Title is required.")
        return
    if len(title) > 200:
        print("Title must be between 1 and 200 characters.")
        return

    try:
        description = input("Enter description (optional): ")
    except (KeyboardInterrupt, EOFError):
        print("\nGoodbye!")
        raise SystemExit(0)

    if len(description) > 1000:
        print("Description cannot exceed 1000 characters.")
        return

    task = add_task(title, description)
    if task:
        print(f"Task added: {task['title']} (ID: {task['id']})")


def handle_list() -> None:
    """Handle the 'list' command: display all tasks."""
    result = list_tasks()
    print(format_task_table(result))


def handle_update(args: str) -> None:
    """Handle the 'update' command: update task title/description."""
    task_id = parse_id(args)
    if task_id is None:
        print("Invalid task ID. Please enter a number.")
        return

    if find_task(task_id) is None:
        print("Task not found.")
        return

    try:
        new_title = input("New title (leave blank to keep): ")
    except (KeyboardInterrupt, EOFError):
        print("\nGoodbye!")
        raise SystemExit(0)

    try:
        new_desc = input("New description (leave blank to keep): ")
    except (KeyboardInterrupt, EOFError):
        print("\nGoodbye!")
        raise SystemExit(0)

    title_arg = new_title.strip() if new_title.strip() else None
    desc_arg = new_desc if new_desc.strip() else None

    if title_arg and len(title_arg) > 200:
        print("Title must be between 1 and 200 characters.")
        return
    if desc_arg and len(desc_arg) > 1000:
        print("Description cannot exceed 1000 characters.")
        return

    result = update_task(task_id, title_arg, desc_arg)
    if result:
        print("Task updated.")
    else:
        print("Task not found.")


def handle_delete(args: str) -> None:
    """Handle the 'delete' command: remove a task by ID."""
    task_id = parse_id(args)
    if task_id is None:
        print("Invalid task ID. Please enter a number.")
        return
    if delete_task(task_id):
        print("Task deleted.")
    else:
        print("Task not found.")


def handle_complete(args: str) -> None:
    """Handle the 'complete' command: mark task as completed."""
    task_id = parse_id(args)
    if task_id is None:
        print("Invalid task ID. Please enter a number.")
        return
    if complete_task(task_id):
        print("Task marked as Completed")
    else:
        print("Task not found.")


def handle_uncomplete(args: str) -> None:
    """Handle the 'uncomplete' command: mark task as pending."""
    task_id = parse_id(args)
    if task_id is None:
        print("Invalid task ID. Please enter a number.")
        return
    if uncomplete_task(task_id):
        print("Task marked as Pending")
    else:
        print("Task not found.")


# ---------------------------------------------------------------------------
# Main Loop (P1-CODE-005, P1-UI-001, P1-UI-005)
# ---------------------------------------------------------------------------

def main() -> None:
    """Main application loop. Handles I/O and dispatches to handlers."""
    print("Todo App - Phase I")
    print("Type a command (add, list, update, delete, complete, quit):\n")

    try:
        while True:
            try:
                raw = input("todo> ")
            except EOFError:
                print("\nGoodbye!")
                break

            command, args = parse_command(raw)

            if command in ("quit", "q"):
                print("Goodbye!")
                break
            elif command == "add":
                handle_add()
            elif command == "list":
                handle_list()
            elif command == "update":
                handle_update(args)
            elif command == "delete":
                handle_delete(args)
            elif command == "complete":
                handle_complete(args)
            elif command == "uncomplete":
                handle_uncomplete(args)
            else:
                print(
                    "Unknown command. "
                    "Try: add, list, update, delete, complete, quit"
                )
    except KeyboardInterrupt:
        print("\nGoodbye!")


if __name__ == "__main__":
    main()
