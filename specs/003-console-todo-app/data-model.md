# Data Model: Phase I Console Todo App

**Feature**: 003-console-todo-app
**Date**: 2026-01-31

## Entities

### Task

The sole entity in Phase I. Stored as a Python dictionary in an in-memory list.

| Field | Type | Required | Default | Constraints | Constitution |
|-------|------|----------|---------|-------------|-------------|
| `id` | int | Yes | Auto-generated | Starts at 1, auto-incrementing, never reused | P1-DATA-001, P1-DATA-002 |
| `title` | str | Yes | -- | 1-200 characters, trimmed | P1-DATA-001, FR-001 |
| `description` | str | No | `""` (empty string) | Max 1000 characters | P1-DATA-001, FR-001 |
| `completed` | bool | Yes | `False` | -- | P1-DATA-001, FR-018 |
| `created_at` | str | Yes | Current timestamp | ISO 8601 format (e.g., "2026-01-31T14:30:00") | P1-DATA-001 |

### Example Task Dictionary

```
{
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": False,
    "created_at": "2026-01-31T14:30:00"
}
```

## Storage

- **Container**: `tasks: list[dict] = []` (module-level variable, per P1-DATA-003)
- **Persistence**: None. Data exists only in memory during the application session.
- **Capacity**: No hard limit. Designed for ~100 tasks (per SC-007).

## State Transitions

```
Task Lifecycle:

  [Created]  ──add──▶  [Pending]  ──complete──▶  [Completed]
                           ▲                          │
                           │                          │
                           └────── uncomplete ────────┘

  Any state  ──delete──▶  [Removed from list]
  Any state  ──update──▶  [Same state, fields changed]
```

## Validation Rules

| Rule | When Applied | Error Message |
|------|-------------|---------------|
| Title not empty (after trim) | add, update | "Title is required." |
| Title <= 200 chars | add, update | "Title must be between 1 and 200 characters." |
| Description <= 1000 chars | add, update | "Description cannot exceed 1000 characters." |
| Task ID exists in list | update, delete, complete, uncomplete | "Task not found." |
| Task ID is valid integer | update, delete, complete, uncomplete | "Invalid task ID. Please enter a number." |

## ID Generation

```
if tasks is empty:
    next_id = 1
else:
    next_id = max(task["id"] for task in tasks) + 1
```

This guarantees IDs are never reused, even after deletions (per P1-DATA-002).
