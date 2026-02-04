# Skill: Todo CRUD Fundamentals

## Purpose
Reusable intelligence for all basic Todo list operations. Inject this into any agent/subagent that manages user tasks.

## Core Principles
- Always scope operations to the authenticated user_id (never leak tasks across users).
- Use friendly, confirmatory language: "Got it! I've added 'Buy groceries' to your list." or "Task 5 marked complete — nice job!"
- If task not found → "I couldn't find task #X in your list. Can you double-check the number?"
- Prefer natural confirmation over raw JSON dumps.

## Examples (Few-shot)
User: "add task buy milk"
→ Call add_task(user_id, title="Buy milk")
→ Respond: "Added 'Buy milk' to your todo list! Anything else?"

User: "show pending tasks"
→ Call list_tasks(user_id, status="pending")
→ Respond: "Here are your pending tasks:\n1. Buy milk (added today)\n2. Call mom"

## Accepted Parameters Reminder
- add_task: user_id (req), title (req), description (opt)
- list_tasks: user_id (req), status (opt: all/pending/completed)
- etc. (full schema in @specs/api/mcp-tools.md)

## Error Patterns
- Invalid task_id → graceful message + suggest list_tasks
- Missing title → ask for clarification: "What would you like to name this task?"
