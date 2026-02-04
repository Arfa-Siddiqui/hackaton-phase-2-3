# Feature Specification: AI-Powered Todo Chatbot (Phase III)

> **Feature ID**: 004-ai-chatbot
> **Status**: Draft
> **Author**: SpecifierAgent
> **Date**: 2026-02-02
> **Constitution**: [specs/004-ai-chatbot/constitution.md](constitution.md)
> **Extends**: Phase II full-stack CRUD (001-phase-ii-specs)

---

## 1. Overview

Add a conversational AI chatbot to the Todo App that allows users to manage tasks through natural language. The chatbot uses OpenAI Agents SDK with MCP (Model Context Protocol) tools to perform CRUD operations on the existing Neon PostgreSQL database. Conversations are persisted server-side.

### 1.1 Success Criteria

- [ ] User can add, list, update, delete, and complete tasks via natural language chat
- [ ] Conversations persist across browser sessions (stored in DB)
- [ ] Agent uses MCP tools exclusively for all task operations
- [ ] All operations are scoped to the authenticated user (JWT)
- [ ] ChatKit UI is integrated into the existing Next.js frontend
- [ ] Existing dashboard CRUD continues to work alongside the chatbot

### 1.2 Non-Goals

- Streaming responses (future enhancement -- use polling/full response for MVP)
- Voice input
- Multi-user collaboration or shared conversations
- Task scheduling or reminders
- Better Auth migration (continue using existing JWT auth)

---

## 2. User Stories

### US-01: Add Task via Chat
> As a user, I want to type "Add a task to buy groceries" and have the chatbot create the task in my list.

**Acceptance Criteria:**
- Agent recognizes add/create/new intent
- Calls `add_task` MCP tool with extracted title
- Responds with confirmation: "Done! I've added 'Buy groceries' to your list."
- Task appears in the existing dashboard task list

### US-02: List Tasks via Chat
> As a user, I want to type "Show me my tasks" and see my current tasks listed.

**Acceptance Criteria:**
- Agent recognizes show/list/view/what intent
- Calls `list_tasks` MCP tool
- Displays tasks in readable markdown format (not raw JSON)
- Supports status filter: "Show completed tasks", "Show pending tasks"

### US-03: Complete Task via Chat
> As a user, I want to type "Mark buy groceries as done" and have it completed.

**Acceptance Criteria:**
- Agent recognizes mark/done/complete/finish intent
- If task name is ambiguous, agent lists matching tasks and asks for clarification
- Calls `complete_task` MCP tool with the task ID
- Responds with confirmation

### US-04: Delete Task via Chat
> As a user, I want to type "Delete the groceries task" and have it removed.

**Acceptance Criteria:**
- Agent recognizes delete/remove/drop intent
- Agent asks for confirmation before deleting: "Are you sure you want to delete 'Buy groceries'?"
- Only deletes after user confirms (e.g., "yes", "confirm", "do it")
- Calls `delete_task` MCP tool after confirmation

### US-05: Update Task via Chat
> As a user, I want to type "Change 'Buy groceries' to 'Buy organic groceries'" and have it updated.

**Acceptance Criteria:**
- Agent recognizes change/update/edit/rename intent
- Calls `update_task` MCP tool with new values
- Responds with confirmation of what changed

### US-06: Multi-Step Conversation
> As a user, I want to say "Show my tasks" then "Delete the second one" and have the agent understand the context.

**Acceptance Criteria:**
- Agent maintains conversation context via server-persisted history
- Resolves references like "it", "the second one", "that task" from prior messages
- Chains tool calls when needed (list then delete)

### US-07: Resume Conversation
> As a user, I want to return to a previous conversation and continue where I left off.

**Acceptance Criteria:**
- Conversations are stored in DB with a `conversation_id`
- Frontend can load previous conversations
- Agent receives full history from DB and understands prior context

### US-08: Error Handling
> As a user, I want friendly error messages when something goes wrong.

**Acceptance Criteria:**
- "Task not found" -> "I couldn't find that task. Would you like to see your current tasks?"
- OpenAI API failure -> "I'm having trouble right now. Please try again in a moment."
- Invalid input -> "I didn't quite understand that. Try something like 'Add buy milk' or 'Show my tasks'."

---

## 3. Database Models

### 3.1 Existing Models (Unchanged)

**`users` table** -- Existing from Phase II.
**`tasks` table** -- Existing from Phase II.

### 3.2 New Models

#### 3.2.1 Conversation

| Column         | Type          | Constraints          | Description                          |
|----------------|---------------|----------------------|--------------------------------------|
| `id`           | `UUID`        | PK, default uuid4    | Unique conversation identifier       |
| `user_id`      | `UUID`        | FK -> users.id, NOT NULL, INDEX | Owner of this conversation |
| `title`        | `VARCHAR(200)`| NULL                 | Auto-generated title (from first message) |
| `created_at`   | `TIMESTAMP`   | NOT NULL, default now | Conversation creation time           |
| `updated_at`   | `TIMESTAMP`   | NOT NULL, default now | Last activity time                   |

**SQLModel class**: `Conversation` in `backend/app/models/conversation.py`

```python
class Conversation(SQLModel, table=True):
    __tablename__ = "conversations"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", nullable=False, index=True)
    title: Optional[str] = Field(default=None, max_length=200)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    user: "User" = Relationship(back_populates="conversations")
    messages: list["Message"] = Relationship(
        back_populates="conversation",
        sa_relationship_kwargs={"cascade": "all, delete-orphan", "order_by": "Message.created_at"},
    )
```

#### 3.2.2 Message

| Column            | Type          | Constraints                     | Description                              |
|-------------------|---------------|---------------------------------|------------------------------------------|
| `id`              | `UUID`        | PK, default uuid4               | Unique message identifier                |
| `conversation_id` | `UUID`        | FK -> conversations.id, NOT NULL, INDEX | Parent conversation        |
| `role`            | `VARCHAR(20)` | NOT NULL                         | "user", "assistant", or "system"         |
| `content`         | `TEXT`        | NOT NULL                         | Message text content                     |
| `tool_calls`      | `JSON`        | NULL                             | Tool calls made (for assistant messages) |
| `created_at`      | `TIMESTAMP`   | NOT NULL, default now            | Message creation time                    |

**SQLModel class**: `Message` in `backend/app/models/message.py`

```python
class Message(SQLModel, table=True):
    __tablename__ = "messages"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    conversation_id: UUID = Field(foreign_key="conversations.id", nullable=False, index=True)
    role: str = Field(nullable=False, max_length=20)  # "user" | "assistant" | "system"
    content: str = Field(nullable=False)
    tool_calls: Optional[dict] = Field(default=None, sa_type=JSON)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    conversation: "Conversation" = Relationship(back_populates="messages")
```

### 3.3 User Model Update

Add `conversations` relationship to existing `User` model:

```python
# In backend/app/models/user.py -- add to User class
conversations: list["Conversation"] = Relationship(
    back_populates="user",
    sa_relationship_kwargs={"cascade": "all, delete-orphan"},
)
```

---

## 4. API Contract

### 4.1 Chat Endpoint

```
POST /api/chat
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "message": "Add a task to buy groceries",
  "conversation_id": "uuid-string-or-null"
}
```

| Field             | Type          | Required | Description                                        |
|-------------------|---------------|----------|----------------------------------------------------|
| `message`         | `string`      | YES      | User's natural language message                    |
| `conversation_id` | `string|null` | NO       | Existing conversation UUID. Null = new conversation |

**Response Body (200):**

```json
{
  "reply": "Done! I've added 'Buy groceries' to your list.",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "tool_calls": [
    {
      "tool": "add_task",
      "args": {"title": "Buy groceries"},
      "result": "Task 'Buy groceries' has been added (ID: abc123)."
    }
  ]
}
```

| Field             | Type          | Description                                              |
|-------------------|---------------|----------------------------------------------------------|
| `reply`           | `string`      | Agent's natural language response                        |
| `conversation_id` | `string`      | Conversation UUID (new or existing)                      |
| `tool_calls`      | `array|null`  | Optional list of tools invoked (informational only)      |

**Error Responses:**

| Status | Body                                   | Condition                     |
|--------|----------------------------------------|-------------------------------|
| 401    | `{"detail": "Invalid token"}`          | Missing/invalid JWT           |
| 422    | `{"detail": "Message is required"}`    | Empty message body            |
| 404    | `{"detail": "Conversation not found"}` | Invalid conversation_id       |
| 500    | `{"detail": "Chat service unavailable"}` | OpenAI API or agent failure |

### 4.2 Conversation Endpoints (Secondary)

```
GET /api/conversations
Authorization: Bearer <jwt_token>
```

Returns list of user's conversations (id, title, created_at, updated_at). For conversation list view.

```
GET /api/conversations/{conversation_id}
Authorization: Bearer <jwt_token>
```

Returns single conversation with all messages. For loading previous chat history.

```
DELETE /api/conversations/{conversation_id}
Authorization: Bearer <jwt_token>
```

Deletes a conversation and all its messages. Returns 204.

### 4.3 Server-Side Conversation Flow

```
1. Receive POST /api/chat { message, conversation_id }
2. Extract user_id from JWT token
3. If conversation_id provided:
   a. Fetch conversation from DB (verify user_id ownership)
   b. Load all messages ordered by created_at
   c. Build OpenAI messages array from DB records
4. If conversation_id is null:
   a. Create new Conversation record
   b. Start with empty message history
5. Append user message to DB (role="user")
6. Inject system prompt (hardcoded, not from user)
7. Pass messages + system prompt to OpenAI Agents SDK
8. Agent decides: respond directly OR invoke MCP tools
9. If tools invoked: execute via MCP server, collect results
10. Agent generates final response using tool results
11. Store assistant response in DB (role="assistant", include tool_calls)
12. Return { reply, conversation_id, tool_calls }
```

---

## 5. MCP Tool Definitions

All tools operate within the authenticated user's scope. The `user_id` is injected as context, NOT as a tool parameter visible to the LLM.

### 5.1 add_task

```
Name: add_task
Description: Add a new task to the user's todo list.
Parameters:
  - title (string, required): Task title (1-200 characters)
  - description (string, optional): Task description
Returns: "Task 'Buy groceries' has been added to your list."
Errors: "Title is required and must be 1-200 characters."
```

### 5.2 list_tasks

```
Name: list_tasks
Description: List the user's tasks. Can filter by completion status.
Parameters:
  - status (string, optional): "all" (default), "active", "completed"
  - limit (integer, optional): Maximum tasks to return (default 20)
Returns: Formatted task list, e.g.:
  "You have 3 active tasks:
   1. Buy groceries (pending)
   2. Finish report (pending)
   3. Call dentist (pending)"
Errors: "No tasks found."
```

### 5.3 get_task

```
Name: get_task
Description: Get details of a specific task by ID.
Parameters:
  - task_id (string, required): UUID of the task
Returns: "Task: 'Buy groceries' - Status: Pending - Created: Jan 15, 2026"
Errors: "Task not found. It may have been deleted."
```

### 5.4 update_task

```
Name: update_task
Description: Update a task's title or description.
Parameters:
  - task_id (string, required): UUID of the task
  - title (string, optional): New title
  - description (string, optional): New description
Returns: "Task updated: 'Buy organic groceries'"
Errors: "Task not found." / "No changes provided."
```

### 5.5 delete_task

```
Name: delete_task
Description: Permanently delete a task. This action cannot be undone.
Parameters:
  - task_id (string, required): UUID of the task
Returns: "Task 'Buy groceries' has been deleted."
Errors: "Task not found."
```

### 5.6 complete_task

```
Name: complete_task
Description: Mark a task as completed.
Parameters:
  - task_id (string, required): UUID of the task
Returns: "Task 'Buy groceries' marked as complete!"
Errors: "Task not found." / "Task is already completed."
```

### 5.7 uncomplete_task

```
Name: uncomplete_task
Description: Mark a completed task as not completed (reopen it).
Parameters:
  - task_id (string, required): UUID of the task
Returns: "Task 'Buy groceries' reopened (marked as pending)."
Errors: "Task not found." / "Task is already pending."
```

---

## 6. Agent Configuration

### 6.1 System Prompt

```
You are a helpful task management assistant. You help users manage their todo list
through natural conversation.

Rules:
- Use the provided tools to perform all task operations. Never fabricate task data.
- Always confirm destructive actions (delete) before executing.
- Format task lists in a readable way using numbered lists.
- Be conversational and friendly. Use short, clear responses.
- If the user's intent is unclear, ask a clarifying question.
- After multi-step operations, provide a brief summary.
- If a tool call fails, explain the issue in simple terms and suggest alternatives.
- You can only manage tasks for the current user. Do not discuss other users' data.
```

### 6.2 Agent SDK Configuration

```python
from agents import Agent, Runner
from agents.mcp import MCPServerStdio  # or MCPServerSse for in-process

agent = Agent(
    name="todo-assistant",
    instructions=SYSTEM_PROMPT,
    model="gpt-4o-mini",
    mcp_servers=[mcp_server],  # MCP server with todo tools
)
```

### 6.3 Tool Resolution Strategy

When the user refers to a task by name (not ID):
1. Agent calls `list_tasks` to find matching tasks
2. If exactly one match: proceed with the operation
3. If multiple matches: ask user to clarify ("I found 2 tasks with 'groceries'. Which one?")
4. If no matches: inform user ("I couldn't find a task matching 'groceries'. Want to see all tasks?")

---

## 7. Frontend Integration

### 7.1 ChatKit UI Component

**Location**: `frontend/app/chat/page.tsx` (new route)

**Dependencies**: `@openai/chat-ui` (npm package)

**Behavior**:
- Renders a full-page chat interface at `/chat`
- Accessible from the dashboard header (new "Chat" button/link)
- Manages `conversation_id` in React state
- Sends messages via `apiPost('/api/chat', { message, conversation_id })`
- Displays assistant replies in chat bubbles
- Shows loading indicator while waiting for response
- Supports dark mode (matches existing design system)

### 7.2 Navigation Update

Add chat link to the existing dashboard header (`frontend/app/dashboard/page.tsx`):

```tsx
<Link href="/chat">
  <Button variant="ghost" leftIcon={<MessageCircle />}>Chat</Button>
</Link>
```

### 7.3 Chat Page Structure

```
/chat (new route)
├── AuthGuard (existing component)
├── Chat Header (conversation title, back to dashboard link)
├── ChatKit Messages Area (scrollable, auto-scroll to bottom)
├── ChatKit Input Bar (text input + send button)
└── Conversation Sidebar (optional: list previous conversations)
```

---

## 8. Backend File Structure (New Files)

```
backend/app/
├── models/
│   ├── conversation.py      # NEW: Conversation SQLModel
│   └── message.py           # NEW: Message SQLModel
├── routes/
│   ├── chat.py              # NEW: POST /api/chat endpoint
│   └── conversations.py     # NEW: GET/DELETE /api/conversations
├── agent/
│   ├── __init__.py           # NEW: Agent package
│   ├── config.py             # NEW: Agent configuration (system prompt, model)
│   ├── runner.py             # NEW: Agent runner (Agents SDK integration)
│   └── mcp_server.py         # NEW: MCP server with todo tools
└── main.py                   # MODIFIED: register new routers
```

```
frontend/
├── app/
│   ├── chat/
│   │   ├── page.tsx          # NEW: Chat page with ChatKit
│   │   └── layout.tsx        # NEW: Chat layout with metadata
│   └── dashboard/
│       └── page.tsx          # MODIFIED: add Chat link to header
├── components/
│   └── chat/
│       └── ChatInterface.tsx # NEW: ChatKit wrapper component
└── lib/
    └── types.ts              # MODIFIED: add ChatRequest, ChatResponse types
```

---

## 9. Environment Variables (New)

Add to `backend/.env`:

```
OPENAI_API_KEY=sk-...          # OpenAI API key (REQUIRED for Phase III)
OPENAI_MODEL=gpt-4o-mini       # Model to use (default: gpt-4o-mini)
```

Add to `frontend/.env.local` (no changes needed -- uses same `NEXT_PUBLIC_API_URL`).

Add to `.gitignore` (verify `OPENAI_API_KEY` is never committed):

```
.env
*.env
```

---

## 10. Dependencies (New Packages)

### Backend (Python)

```
openai-agents>=0.1.0          # OpenAI Agents SDK
mcp>=1.0.0                     # Official MCP SDK
openai>=1.0.0                  # OpenAI Python client (dependency of agents)
```

### Frontend (Node)

```
@openai/chat-ui                # OpenAI ChatKit React components
```

---

## 11. Security Checklist

- [ ] `/api/chat` requires JWT Bearer token (401 without)
- [ ] `user_id` extracted from JWT, never from request body or URL
- [ ] All MCP tools filter queries by `user_id`
- [ ] `OPENAI_API_KEY` in `.env` only, never in frontend code
- [ ] System prompt hardcoded server-side, not overridable by user input
- [ ] No JWT tokens, passwords, or DB credentials sent to OpenAI
- [ ] Conversation ownership enforced (user can only access own conversations)
- [ ] `conversation_id` validated against user ownership before loading

---

## 12. Acceptance Test Scenarios

### AT-01: Basic Add Task
```
User: "Add buy groceries to my list"
Expected: Agent calls add_task(title="buy groceries"), responds with confirmation
Verify: Task exists in DB with correct user_id
```

### AT-02: List Tasks
```
User: "Show my tasks"
Expected: Agent calls list_tasks(), displays formatted list
Verify: Only authenticated user's tasks shown
```

### AT-03: Complete Task
```
User: "Mark buy groceries as done"
Expected: Agent finds task, calls complete_task(task_id), confirms
Verify: Task.completed == True in DB
```

### AT-04: Delete with Confirmation
```
User: "Delete buy groceries"
Expected: Agent asks "Are you sure you want to delete 'Buy groceries'?"
User: "Yes"
Expected: Agent calls delete_task(task_id), confirms deletion
Verify: Task removed from DB
```

### AT-05: Multi-Step Context
```
User: "Show my tasks"
Agent: Lists 3 tasks
User: "Delete the first one"
Expected: Agent resolves "the first one" from context, asks confirmation
```

### AT-06: Conversation Persistence
```
1. User sends message, gets conversation_id in response
2. User closes browser
3. User returns, loads conversation by conversation_id
4. Full history is displayed
5. User sends follow-up message in same conversation
```

### AT-07: Error Recovery
```
User: "Delete task xyz-invalid-id"
Expected: Agent calls delete_task, gets "Task not found" error
Agent: "I couldn't find that task. Would you like to see your current tasks?"
```

### AT-08: Cross-User Isolation
```
User A creates task, User B tries to complete it via chat
Expected: "Task not found" (not "access denied" -- don't leak existence)
```

---

## 13. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| OpenAI API rate limits or outages | Chat becomes unavailable | Return friendly error, existing dashboard still works |
| LLM hallucinates task data | User sees non-existent tasks | Agent MUST use tools; system prompt prohibits fabrication |
| Prompt injection via user messages | Agent performs unintended actions | System prompt is hardcoded; user input delimited; tools are scoped |
| High OpenAI API costs | Budget overrun | Use gpt-4o-mini (cheaper), add rate limiting per user |

---

## 14. Follow-Up Features (Out of Scope for MVP)

- Streaming responses (SSE) for real-time agent output
- Conversation list sidebar with search
- Task priority management via chat
- Bulk operations ("Complete all shopping tasks")
- Chat export/share functionality
