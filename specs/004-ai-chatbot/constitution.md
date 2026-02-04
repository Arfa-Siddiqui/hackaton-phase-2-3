# Constitution -- Phase III: AI-Powered Todo Chatbot

> Governance document for Phase III of the Todo App.
> All agents, sub-agents, and contributors MUST comply with these principles.
> Extends Phase I (console) and Phase II (full-stack CRUD) without overriding them.
> Last updated: 2026-02-02

---

## Section 1: WHY (Purpose)

1. **P3-WHY-001** -- Phase III exists to add a **conversational AI layer** on top of the existing Phase II Todo CRUD system, enabling users to manage tasks through natural language instead of (or in addition to) traditional form-based UI.
2. **P3-WHY-002** -- The chatbot MUST act as a **natural language interface** to existing backend capabilities (add, list, update, delete, mark complete). It does NOT replace the existing dashboard -- it augments it.
3. **P3-WHY-003** -- The system MUST demonstrate the **MCP (Model Context Protocol)** pattern: a chat agent that discovers and invokes typed tools exposed by an MCP server, with the database as the source of truth.
4. **P3-WHY-004** -- The system MUST be **hackathon-grade**: functional, demonstrable, and deployable within a single sprint. Prefer working software over perfect architecture.

---

## Section 2: Constraints

5. **P3-CON-001** -- Conversations MUST be **persisted server-side** in the Neon PostgreSQL database via `Conversation` and `Message` tables. The client sends a `conversation_id` (or omits it for a new conversation); the server fetches history from DB, runs the agent, and stores the new messages.
6. **P3-CON-002** -- All task persistence MUST flow through the **existing Neon PostgreSQL database** and the existing SQLModel `Task` table. New tables (`Conversation`, `Message`) are permitted ONLY for chat history.
7. **P3-CON-003** -- The AI agent MUST use **MCP tools** (not raw SQL or direct ORM calls) to perform CRUD operations. The MCP server is the single gateway to the database for the agent.
8. **P3-CON-004** -- No manual code is permitted outside the Spec-Driven Development (SDD) workflow. All code MUST be generated through `/sp.spec` -> `/sp.plan` -> `/sp.tasks` -> `/sp.implement`.
9. **P3-CON-005** -- The chatbot MUST operate within the **authenticated user's scope**. The agent can only access tasks belonging to the JWT-authenticated user. Cross-user data access is forbidden.
10. **P3-CON-006** -- The system MUST gracefully handle OpenAI API failures, MCP tool errors, and database connectivity issues without crashing or exposing internal errors to the user.
11. **P3-CON-007** -- The chatbot MUST NOT perform destructive operations (delete, bulk update) without explicit user confirmation in the conversation flow.

---

## Section 3: Tech Stack

12. **P3-TECH-001** -- **Frontend Chat UI**: OpenAI ChatKit (`@openai/chat-ui`) -- a React-based conversational UI component library. Integrated into the existing Next.js 15 App Router frontend.
13. **P3-TECH-002** -- **Backend Chat Endpoint**: FastAPI -- a new `/api/chat` POST endpoint added to the existing FastAPI backend. Receives message history, returns assistant response.
14. **P3-TECH-003** -- **AI Agent Runtime**: OpenAI Agents SDK (`openai-agents`) -- orchestrates the agent loop: receives user message, decides which tools to call, executes tools, and formats the response.
15. **P3-TECH-004** -- **Tool Layer**: Official MCP SDK (`mcp`) -- implements an MCP server exposing typed tools: `add_task`, `list_tasks`, `get_task`, `update_task`, `delete_task`, `complete_task`. The agent discovers and invokes these tools via the MCP protocol.
16. **P3-TECH-005** -- **Database**: Existing Neon PostgreSQL (unchanged from Phase II). SQLModel ORM for all database operations inside MCP tool handlers.
17. **P3-TECH-006** -- **Authentication**: Existing JWT (HS256) authentication from Phase II. The chat endpoint extracts `user_id` from the Bearer token and passes it to the MCP tools for user-scoped queries.
18. **P3-TECH-007** -- **LLM Provider**: OpenAI GPT-4o-mini (or GPT-4o). API key stored in `.env` as `OPENAI_API_KEY`. Never hardcoded, never committed.

### Architecture Flow

```
User (Browser)
    |
    v
ChatKit UI (Next.js) --[POST /api/chat + Bearer JWT]--> FastAPI Chat Endpoint
    |                                                          |
    v                                                          v
Display response <--[assistant message]-- OpenAI Agents SDK (Agent Loop)
                                                               |
                                                               v
                                                    MCP Server (in-process)
                                                               |
                                                               v
                                                    SQLModel --> Neon PostgreSQL
```

---

## Section 4: Security

19. **P3-SEC-001** -- The `/api/chat` endpoint MUST require a valid JWT Bearer token. Unauthenticated requests MUST return 401.
20. **P3-SEC-002** -- The `user_id` extracted from the JWT token MUST be passed to every MCP tool invocation. Tools MUST filter all database queries by `user_id`. No tool may operate on tasks belonging to other users.
21. **P3-SEC-003** -- The OpenAI API key MUST be stored in the backend `.env` file as `OPENAI_API_KEY`. It MUST NOT be exposed to the frontend, committed to git, or logged.
22. **P3-SEC-004** -- User messages sent to OpenAI MUST NOT include sensitive data beyond the task content the user explicitly provides. No JWT tokens, passwords, or database credentials are sent to OpenAI.
23. **P3-SEC-005** -- The MCP server runs **in-process** (same Python process as FastAPI). No network-exposed MCP endpoint. This eliminates MCP-level authentication concerns.
24. **P3-SEC-006** -- The system prompt for the agent MUST NOT be overridable by user input. Prompt injection defenses MUST be applied: the system prompt is hardcoded in the backend, and user messages are clearly delimited.
25. **P3-SEC-007** -- Rate limiting SHOULD be applied to the `/api/chat` endpoint to prevent abuse of the OpenAI API (suggested: 20 requests/minute per user).

---

## Section 5: Agent Behavior Rules

26. **P3-AGENT-001** -- The agent MUST respond in **natural, conversational language**. Responses like `{"status":"ok","task_id":"abc"}` are forbidden. Example: "Done! I've added 'Buy groceries' to your list."
27. **P3-AGENT-002** -- The agent MUST **confirm destructive actions** before executing. For `delete` or `complete all`: "Are you sure you want to delete 'Buy groceries'? Reply yes to confirm." The agent waits for confirmation in the next user message before invoking the tool.
28. **P3-AGENT-003** -- The agent MUST use **MCP tools** for all task operations. It MUST NOT fabricate task data, IDs, or statuses. If a tool call fails, the agent reports the failure honestly.
29. **P3-AGENT-004** -- The agent MUST support these **intent categories** (mapped to MCP tools):
    - Add/create/new -> `add_task`
    - Show/list/view/what -> `list_tasks`
    - Mark done/complete/finish -> `complete_task`
    - Delete/remove/drop -> `delete_task`
    - Change/update/edit/rename -> `update_task`
    - Undo complete/reopen -> `uncomplete_task`
30. **P3-AGENT-005** -- When intent is **ambiguous**, the agent MUST ask a clarifying question. Example: "Did you mean you want to delete 'Buy groceries' or mark it as complete?"
31. **P3-AGENT-006** -- The agent MUST handle **conversation resumption** gracefully. Since the server is stateless, the client sends full chat history. The agent uses this context to understand follow-up messages like "delete it" (referring to the last mentioned task).
32. **P3-AGENT-007** -- The agent MUST format task lists in a **readable, structured format** when displaying multiple tasks. Use markdown lists or numbered items, not raw JSON.
33. **P3-AGENT-008** -- When the user sends a greeting or off-topic message, the agent MUST respond politely and steer the conversation back to task management. It MUST NOT refuse to respond or return errors for casual conversation.
34. **P3-AGENT-009** -- The agent MUST include a **brief summary** after multi-step operations. Example: "I've marked 3 tasks as complete. You now have 5 active tasks remaining."
35. **P3-AGENT-010** -- Error messages from the agent MUST be **user-friendly**. Instead of "MCP tool invocation failed with status 500", say "I'm having trouble accessing your tasks right now. Please try again in a moment."

---

## Section 6: API Contract

36. **P3-API-001** -- Chat endpoint: `POST /api/chat`
    - **Request body**:
      ```json
      {
        "message": "Add buy groceries to my list",
        "conversation_id": "uuid-or-null"
      }
      ```
    - **Response body**:
      ```json
      {
        "reply": "I've marked 'Buy groceries' as complete!",
        "conversation_id": "uuid",
        "tool_calls": [
          {"tool": "complete_task", "args": {"task_id": "uuid"}, "result": "success"}
        ]
      }
      ```
    - **Headers**: `Authorization: Bearer <jwt_token>` (required)
    - **Status codes**: 200 (success), 401 (unauthorized), 422 (validation), 500 (agent/LLM error)
    - **Behavior**: If `conversation_id` is null/omitted, create a new conversation. If provided, fetch existing history from DB, append user message, run agent, store assistant reply, return response.

37. **P3-API-002** -- Conversation history is stored server-side in `Conversation` and `Message` tables. The server reconstructs the full message array from DB before sending to the agent. System messages are injected server-side only.
38. **P3-API-003** -- The `tool_calls` field in the response is **optional and informational**. The frontend MAY use it to show which actions were taken, but MUST NOT depend on it for rendering.

---

## Section 7: MCP Tool Definitions

39. **P3-MCP-001** -- The MCP server MUST expose exactly these tools:

| Tool Name        | Parameters                                      | Returns               | Description                          |
|------------------|------------------------------------------------|-----------------------|--------------------------------------|
| `add_task`       | `title: str`, `description?: str`              | Created task summary  | Add a new task for the current user  |
| `list_tasks`     | `completed?: bool`, `limit?: int`              | Formatted task list   | List user's tasks with optional filter |
| `get_task`       | `task_id: str`                                 | Task details          | Get a single task by ID              |
| `update_task`    | `task_id: str`, `title?: str`, `description?: str` | Updated task summary | Update task fields                   |
| `delete_task`    | `task_id: str`                                 | Confirmation message  | Delete a task                        |
| `complete_task`  | `task_id: str`                                 | Confirmation message  | Mark a task as completed             |
| `uncomplete_task`| `task_id: str`                                 | Confirmation message  | Mark a task as not completed         |

40. **P3-MCP-002** -- Every MCP tool MUST receive the `user_id` (from JWT) as an implicit context parameter. Tools MUST NOT accept `user_id` as a user-facing parameter.
41. **P3-MCP-003** -- MCP tool return values MUST be **human-readable strings**, not JSON. The agent uses these strings directly in its response. Example: `"Task 'Buy groceries' has been added (ID: abc123)."` not `{"id": "abc123", "title": "Buy groceries"}`.
42. **P3-MCP-004** -- MCP tools MUST raise descriptive errors on failure. Example: `"Task not found. The task may have been deleted."` not `"404"`.

---

## Section 8: Frontend Integration

43. **P3-FE-001** -- The ChatKit UI MUST be accessible from the dashboard as a **chat panel or dedicated `/chat` route**. It does NOT replace the existing task list UI.
44. **P3-FE-002** -- The ChatKit component sends a single `message` string and optional `conversation_id` to `POST /api/chat`. The server manages full conversation history. The frontend tracks `conversation_id` in React state for follow-up messages within the same session.
45. **P3-FE-003** -- The ChatKit UI MUST use the same **JWT token** from localStorage (`auth_token`) for authentication. It MUST reuse the existing `apiPost` client from `lib/api-client.ts`.
46. **P3-FE-004** -- The ChatKit UI MUST display a **loading indicator** while waiting for the agent response (streaming preferred if ChatKit supports it).
47. **P3-FE-005** -- The ChatKit UI MUST match the existing **design system**: dark mode support, same color palette (primary, zinc, slate), glassmorphism aesthetic.

---

## Section 9: Testing Principles

48. **P3-TEST-001** -- Each MCP tool MUST have unit tests that verify: correct operation, user-scoping (cannot access other user's tasks), and error handling (invalid ID, missing fields).
49. **P3-TEST-002** -- The `/api/chat` endpoint MUST have integration tests that verify: auth enforcement (401 without token), message format validation, and end-to-end agent response.
50. **P3-TEST-003** -- Agent behavior MUST be tested with scenario scripts: single intent, multi-step conversation, ambiguous intent, error recovery.
51. **P3-TEST-004** -- The MCP server MUST be testable in isolation (without OpenAI API calls) by invoking tools directly.

---

## Section 10: Evolution Rules

52. **P3-EVOLVE-001** -- This constitution MUST be updated via the SDD workflow only. Manual edits are discouraged.
53. **P3-EVOLVE-002** -- Phase III principles extend Phase I and Phase II. They MUST NOT contradict or weaken existing security, data model, or authentication principles.
54. **P3-EVOLVE-003** -- If the OpenAI Agents SDK or MCP SDK introduces breaking changes, an ADR MUST be created documenting the migration decision.

---

> **Total Principles: 54**
> **Enforcement: All MUST rules are mandatory. SHOULD rules are strongly recommended but may be overridden with documented justification.**
> **Extends: Phase I (44 principles) + Phase II (full-stack CRUD governance)**
