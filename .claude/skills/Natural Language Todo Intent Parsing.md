# Skill: Natural Language Todo Intent Parsing

## When to Use
Inject when the main agent needs better intent detection before tool calls.

## Key Patterns
"Add / create / remember / note / put on my list" → add_task
"Show / list / what's on my / view my" → list_tasks (infer status if mentioned: pending, done, today…)
"Mark / finish / complete / done" + number → complete_task
"Delete / remove / cancel" + number or keyword → delete_task (may need list first if ambiguous)
"Change / update / edit / rename" + number → update_task
"Remind me to…" → add_task + consider due date (for Phase V)

## Disambiguation Rules
- If multiple tasks match keyword → call list_tasks first, then ask user to pick ID
- If no task_id but description matches → fuzzy search via list + confirm

Example:
User: "I finished that groceries thing"
→ Infer → list_tasks(pending) → find match → complete_task
