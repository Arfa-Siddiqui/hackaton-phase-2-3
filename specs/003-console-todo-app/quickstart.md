# Quickstart: Phase I Console Todo App

**Feature**: 003-console-todo-app
**Date**: 2026-01-31

## Prerequisites

- Python 3.8 or higher installed
- A terminal/command-line environment

## Run the Application

```bash
python src/todo.py
```

## Usage

The application presents a `todo> ` prompt. Type commands to manage your tasks:

```
todo> add
Enter task title: Buy groceries
Enter description (optional): Milk, eggs, bread
Task added: Buy groceries (ID: 1)

todo> add
Enter task title: Call dentist
Enter description (optional):
Task added: Call dentist (ID: 2)

todo> list
ID | Title                | Description          | Status
1  | Buy groceries        | Milk, eggs, bread    | Pending
2  | Call dentist          |                      | Pending

todo> complete 1
Task marked as Completed

todo> update 2
New title (leave blank to keep):
New description (leave blank to keep): Schedule cleaning for March
Task updated.

todo> delete 1
Task deleted.

todo> list
ID | Title                | Description          | Status
2  | Call dentist          | Schedule cleaning... | Pending

todo> quit
Goodbye!
```

## Available Commands

| Command | Description |
|---------|-------------|
| `add` | Add a new task (prompts for title and description) |
| `list` | Show all tasks (also triggered by pressing Enter) |
| `update {id}` | Update task title and/or description |
| `delete {id}` | Permanently remove a task |
| `complete {id}` | Mark a task as completed |
| `uncomplete {id}` | Mark a task as pending |
| `quit` or `q` | Exit the application |

## Notes

- All data is stored in memory only. Tasks are lost when you exit.
- Task IDs are never reused after deletion.
- Commands are case-insensitive (`ADD` and `add` both work).
- Press Ctrl+C at any time to exit gracefully.

## Run Tests

```bash
python -m pytest tests/test_todo.py
```

Or with unittest:

```bash
python -m unittest tests/test_todo.py
```
