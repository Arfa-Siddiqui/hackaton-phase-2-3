# Architectural Plan: AI-Powered Todo Chatbot (Phase III)

> **Feature ID**: 004-ai-chatbot
> **Status**: Draft
> **Author**: PlannerAgent
> **Date**: 2026-02-02
> **Spec**: [specs/004-ai-chatbot/spec.md](spec.md)
> **Constitution**: [specs/004-ai-chatbot/constitution.md](constitution.md)

---

## 1. System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         BROWSER (Client)                            │
│                                                                     │
│  ┌──────────────────────┐   ┌──────────────────────────────────┐   │
│  │  Dashboard (/dash)   │   │  Chat Page (/chat)               │   │
│  │  ┌────────────────┐  │   │  ┌────────────────────────────┐  │   │
│  │  │ TaskListClient  │  │   │  │ ChatInterface.tsx          │  │   │
│  │  │ TaskInput       │  │   │  │ ┌──────────────────────┐  │  │   │
│  │  │ TaskItem        │  │   │  │ │ @openai/chat-ui      │  │  │   │
│  │  └────────────────┘  │   │  │ │ (ChatKit Components)  │  │  │   │
│  └──────────┬───────────┘   │  │ └──────────┬───────────┘  │  │   │
│             │               │  └────────────┼──────────────┘  │   │
│             │               └───────────────┼─────────────────┘   │
│             │                               │                      │
│  ┌──────────┴───────────────────────────────┴──────────────────┐   │
│  │  lib/api-client.ts  (apiGet, apiPost, apiPut, apiDelete)    │   │
│  │  Authorization: Bearer <jwt_token> from localStorage        │   │
│  └──────────────────────────┬──────────────────────────────────┘   │
└─────────────────────────────┼──────────────────────────────────────┘
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     FastAPI Backend (:8000)                          │
│                                                                     │
│  ┌─────────────┐  ┌─────────────────┐  ┌───────────────────────┐   │
│  │ routes/     │  │ routes/         │  │ routes/               │   │
│  │ auth.py     │  │ tasks.py        │  │ chat.py        [NEW]  │   │
│  │ (register,  │  │ (CRUD: GET,     │  │ POST /api/chat       │   │
│  │  login,     │  │  POST, PUT,     │  │                       │   │
│  │  logout,me) │  │  DELETE)        │  │ conversations.py[NEW] │   │
│  └──────┬──────┘  └──────┬──────────┘  │ GET/DELETE             │   │
│         │                │              │ /api/conversations    │   │
│         │                │              └───────────┬───────────┘   │
│         │                │                          │               │
│  ┌──────┴────────────────┴──────────────────────────┴───────────┐   │
│  │  auth.py  (get_current_user → JWT decode → user_id: UUID)   │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                     │
│         ┌───────────────────────────────────────────┐               │
│         │           agent/ package  [NEW]           │               │
│         │  ┌─────────────────────────────────────┐  │               │
│         │  │ runner.py                           │  │               │
│         │  │  - Receives (user_id, message,      │  │               │
│         │  │    conversation history)             │  │               │
│         │  │  - Runs OpenAI Agents SDK Runner    │  │               │
│         │  │  - Returns agent response +         │  │               │
│         │  │    tool_calls                        │  │               │
│         │  └──────────────┬──────────────────────┘  │               │
│         │                 │ tool invocations         │               │
│         │  ┌──────────────▼──────────────────────┐  │               │
│         │  │ mcp_server.py                       │  │               │
│         │  │  MCP Server (in-process, no network)│  │               │
│         │  │  Tools:                             │  │               │
│         │  │   - add_task(title, desc?)          │  │               │
│         │  │   - list_tasks(status?, limit?)     │  │               │
│         │  │   - get_task(task_id)               │  │               │
│         │  │   - update_task(task_id, ...)       │  │               │
│         │  │   - delete_task(task_id)            │  │               │
│         │  │   - complete_task(task_id)          │  │               │
│         │  │   - uncomplete_task(task_id)        │  │               │
│         │  └──────────────┬──────────────────────┘  │               │
│         │                 │                          │               │
│         │  ┌──────────────▼──────────────────────┐  │               │
│         │  │ config.py                           │  │               │
│         │  │  - SYSTEM_PROMPT (hardcoded)        │  │               │
│         │  │  - OPENAI_MODEL (from .env)         │  │               │
│         │  │  - Agent instance configuration     │  │               │
│         │  └─────────────────────────────────────┘  │               │
│         └───────────────────────────────────────────┘               │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  models/ (SQLModel ORM)                                     │   │
│  │  ┌────────┐  ┌────────┐  ┌────────────────┐  ┌───────────┐ │   │
│  │  │User    │  │Task    │  │Conversation    │  │Message    │ │   │
│  │  │(exist.)│  │(exist.)│  │[NEW]           │  │[NEW]      │ │   │
│  │  └───┬────┘  └───┬────┘  └───┬────────────┘  └───┬───────┘ │   │
│  │      │            │           │                    │         │   │
│  └──────┼────────────┼───────────┼────────────────────┼─────────┘   │
│         │            │           │                    │              │
│  ┌──────▼────────────▼───────────▼────────────────────▼─────────┐   │
│  │  database.py  (SQLModel engine → Neon PostgreSQL)            │   │
│  └──────────────────────────────┬───────────────────────────────┘   │
└─────────────────────────────────┼───────────────────────────────────┘
                                  │ TCP/SSL
                                  ▼
                    ┌─────────────────────────┐
                    │   Neon PostgreSQL        │
                    │   (Serverless)           │
                    │                          │
                    │   Tables:                │
                    │   - users     (Phase II) │
                    │   - tasks     (Phase II) │
                    │   - conversations [NEW]  │
                    │   - messages      [NEW]  │
                    └─────────────────────────┘

                    ┌─────────────────────────┐
                    │   OpenAI API             │
                    │   (GPT-4o-mini)          │
                    │                          │
                    │   Called by Agents SDK   │
                    │   from runner.py         │
                    └─────────────────────────┘
```

---

## 2. Component Breakdown

### 2.1 Frontend Components (Next.js 15 / React)

| Component | File | Type | Responsibility |
|-----------|------|------|----------------|
| Chat Page | `frontend/app/chat/page.tsx` | Server Component (metadata) + Client | Route entry for `/chat` with AuthGuard |
| Chat Layout | `frontend/app/chat/layout.tsx` | Server Component | Metadata for chat route |
| ChatInterface | `frontend/components/chat/ChatInterface.tsx` | Client Component | Wraps ChatKit, manages conversation state, sends/receives messages via apiPost |
| Dashboard Update | `frontend/app/dashboard/page.tsx` | Client Component | Add "Chat" navigation link in header (MODIFIED) |
| Types Update | `frontend/lib/types.ts` | TypeScript | Add ChatRequest, ChatResponse, ConversationListItem interfaces (MODIFIED) |

**Frontend Data Flow:**

```
User types message
    → ChatInterface.handleSend(message)
    → apiPost('/api/chat', { message, conversation_id })
    → Receives { reply, conversation_id, tool_calls }
    → Updates messages state with new assistant reply
    → Stores conversation_id in React state for follow-ups
```

**ChatKit Integration Strategy:**

The `@openai/chat-ui` package provides pre-built React components for chat interfaces. We wrap it in `ChatInterface.tsx` which:
1. Manages local state: `messages[]`, `conversation_id`, `isLoading`
2. Provides the `onSend` callback that calls our backend API
3. Maps our API response format to ChatKit's message format
4. Handles loading states and error display

### 2.2 Backend Components (FastAPI)

| Component | File | Type | Responsibility |
|-----------|------|------|----------------|
| Chat Router | `backend/app/routes/chat.py` | FastAPI Router | POST /api/chat endpoint -- orchestrates the full chat flow |
| Conversations Router | `backend/app/routes/conversations.py` | FastAPI Router | GET/DELETE /api/conversations endpoints |
| Conversation Model | `backend/app/models/conversation.py` | SQLModel | ORM model for conversations table |
| Message Model | `backend/app/models/message.py` | SQLModel | ORM model for messages table |
| Agent Runner | `backend/app/agent/runner.py` | Python Module | Initializes and runs OpenAI Agents SDK agent |
| MCP Server | `backend/app/agent/mcp_server.py` | Python Module | In-process MCP server with 7 todo tools |
| Agent Config | `backend/app/agent/config.py` | Python Module | System prompt, model config, agent instantiation |
| Main App | `backend/app/main.py` | FastAPI App | Register new routers (MODIFIED) |
| User Model | `backend/app/models/user.py` | SQLModel | Add conversations relationship (MODIFIED) |

### 2.3 Agent Layer (OpenAI Agents SDK + MCP)

| Component | Responsibility |
|-----------|----------------|
| `Agent` (from `agents`) | Configured with system prompt, model, and MCP server reference |
| `Runner` (from `agents`) | Executes the agent loop: user message → LLM → tool calls → response |
| MCP Server (from `mcp`) | Exposes typed tools that the agent discovers and invokes via MCP protocol |
| Tool Handlers | 7 Python functions that receive user_id as context and perform SQLModel operations |

---

## 3. API Specifications

### 3.1 POST /api/chat (Primary)

**Purpose**: Accept a user message, run the AI agent, return the assistant's response.

**Auth**: `Authorization: Bearer <jwt_token>` (required)

**Request:**
```json
{
  "message": "Add a task to buy groceries",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000"  // null for new conversation
}
```

**Response (200):**
```json
{
  "reply": "Done! I've added 'Buy groceries' to your list.",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "tool_calls": [
    {
      "tool": "add_task",
      "args": {"title": "Buy groceries"},
      "result": "Task 'Buy groceries' has been added to your list."
    }
  ]
}
```

**Error Responses:**

| Status | Condition | Response |
|--------|-----------|----------|
| 401 | Missing/invalid JWT | `{"detail": "Invalid token"}` |
| 404 | Invalid conversation_id | `{"detail": "Conversation not found"}` |
| 422 | Empty/invalid message | `{"detail": "Message is required"}` |
| 500 | OpenAI API or agent failure | `{"detail": "Chat service unavailable"}` |

**Internal Flow:**

```python
# Pseudocode for POST /api/chat handler
async def chat(request: ChatRequest, user_id: UUID, session: Session):
    # 1. Resolve conversation
    if request.conversation_id:
        conversation = get_conversation(request.conversation_id, user_id, session)
        if not conversation:
            raise HTTPException(404, "Conversation not found")
        messages = load_messages(conversation.id, session)
    else:
        conversation = create_conversation(user_id, session)
        messages = []

    # 2. Store user message
    store_message(conversation.id, "user", request.message, session)

    # 3. Build OpenAI messages array
    openai_messages = build_messages(messages, request.message)

    # 4. Run agent with MCP tools
    result = await run_agent(openai_messages, user_id)

    # 5. Store assistant response
    store_message(conversation.id, "assistant", result.reply, result.tool_calls, session)

    # 6. Update conversation title (first message only)
    if not conversation.title:
        conversation.title = request.message[:50]

    # 7. Return response
    return ChatResponse(
        reply=result.reply,
        conversation_id=conversation.id,
        tool_calls=result.tool_calls
    )
```

### 3.2 GET /api/conversations (Secondary)

**Purpose**: List user's conversations for sidebar display.

**Auth**: Bearer JWT required.

**Response (200):**
```json
{
  "conversations": [
    {
      "id": "uuid",
      "title": "Add buy groceries",
      "created_at": "2026-02-02T10:00:00Z",
      "updated_at": "2026-02-02T10:05:00Z",
      "message_count": 4
    }
  ]
}
```

### 3.3 GET /api/conversations/{id} (Secondary)

**Purpose**: Load full conversation with messages (for resuming).

**Auth**: Bearer JWT required. Ownership validated.

**Response (200):**
```json
{
  "id": "uuid",
  "title": "Add buy groceries",
  "messages": [
    {"role": "user", "content": "Add buy groceries", "created_at": "..."},
    {"role": "assistant", "content": "Done! I've added...", "tool_calls": [...], "created_at": "..."}
  ]
}
```

### 3.4 DELETE /api/conversations/{id} (Secondary)

**Purpose**: Delete conversation and all messages. Returns 204.

---

## 4. MCP Tool Specifications

### 4.1 Tool Architecture

```
MCP Server (in-process)
    │
    ├── Tool: add_task
    │   ├── Params: title (str, required), description (str?, optional)
    │   ├── Context: user_id (UUID, injected)
    │   ├── DB Op: INSERT INTO tasks (title, description, user_id)
    │   └── Returns: "Task 'Buy groceries' has been added to your list."
    │
    ├── Tool: list_tasks
    │   ├── Params: status (str?, "all"|"active"|"completed"), limit (int?, default 20)
    │   ├── Context: user_id (UUID, injected)
    │   ├── DB Op: SELECT * FROM tasks WHERE user_id = ? [AND completed = ?] LIMIT ?
    │   └── Returns: Formatted numbered list of tasks
    │
    ├── Tool: get_task
    │   ├── Params: task_id (str, required)
    │   ├── Context: user_id (UUID, injected)
    │   ├── DB Op: SELECT * FROM tasks WHERE id = ? AND user_id = ?
    │   └── Returns: "Task: 'Buy groceries' - Status: Pending - Created: Jan 15, 2026"
    │
    ├── Tool: update_task
    │   ├── Params: task_id (str, required), title (str?), description (str?)
    │   ├── Context: user_id (UUID, injected)
    │   ├── DB Op: UPDATE tasks SET title = ?, description = ? WHERE id = ? AND user_id = ?
    │   └── Returns: "Task updated: 'Buy organic groceries'"
    │
    ├── Tool: delete_task
    │   ├── Params: task_id (str, required)
    │   ├── Context: user_id (UUID, injected)
    │   ├── DB Op: DELETE FROM tasks WHERE id = ? AND user_id = ?
    │   └── Returns: "Task 'Buy groceries' has been deleted."
    │
    ├── Tool: complete_task
    │   ├── Params: task_id (str, required)
    │   ├── Context: user_id (UUID, injected)
    │   ├── DB Op: UPDATE tasks SET completed = true WHERE id = ? AND user_id = ?
    │   └── Returns: "Task 'Buy groceries' marked as complete!"
    │
    └── Tool: uncomplete_task
        ├── Params: task_id (str, required)
        ├── Context: user_id (UUID, injected)
        ├── DB Op: UPDATE tasks SET completed = false WHERE id = ? AND user_id = ?
        └── Returns: "Task 'Buy groceries' reopened (marked as pending)."
```

### 4.2 User-ID Injection Pattern

The MCP tools are user-facing (called by the LLM), but `user_id` is NOT exposed as a parameter to the LLM. Instead, we inject it via a closure/context:

```python
# Approach: Create MCP tools with user_id bound in a factory function
def create_mcp_server(user_id: UUID, session: Session):
    """Create an MCP server with tools scoped to user_id."""
    server = Server("todo-mcp")

    @server.tool()
    async def add_task(title: str, description: str = "") -> str:
        """Add a new task to the user's todo list."""
        task = Task(title=title, description=description or None, user_id=user_id)
        session.add(task)
        session.commit()
        session.refresh(task)
        return f"Task '{task.title}' has been added to your list."

    # ... other tools with user_id in closure scope ...

    return server
```

This pattern ensures:
1. The LLM only sees `title`, `description`, `task_id` etc. as parameters
2. `user_id` is always from the JWT, never from user input
3. Each request creates a fresh MCP server bound to the authenticated user
4. Cross-user access is structurally impossible

### 4.3 Tool Error Handling

All tools follow a consistent error pattern:

```python
@server.tool()
async def delete_task(task_id: str) -> str:
    """Permanently delete a task."""
    try:
        task_uuid = UUID(task_id)
    except ValueError:
        return "Invalid task ID format."

    task = session.exec(
        select(Task).where(Task.id == task_uuid, Task.user_id == user_id)
    ).first()

    if not task:
        return "Task not found. It may have been deleted."

    title = task.title
    session.delete(task)
    session.commit()
    return f"Task '{title}' has been deleted."
```

Key: Tools return error messages as strings (not exceptions), so the agent can relay them conversationally.

---

## 5. Database Schema

### 5.1 Entity Relationship Diagram

```
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│     users         │       │     tasks         │       │  conversations   │
├──────────────────┤       ├──────────────────┤       ├──────────────────┤
│ id (PK, UUID)    │──┐    │ id (PK, UUID)    │       │ id (PK, UUID)    │
│ email (UNIQUE)   │  │    │ title (VARCHAR)   │       │ user_id (FK→users│
│ password_hash    │  ├───>│ description (TEXT) │   ┌──│  .id, INDEX)     │
│ created_at       │  │    │ completed (BOOL)  │   │  │ title (VARCHAR)  │
│ updated_at       │  │    │ user_id (FK→users │   │  │ created_at       │
└──────────────────┘  │    │  .id, INDEX)      │   │  │ updated_at       │
                      │    │ created_at        │   │  └──────────────────┘
                      │    │ updated_at        │   │           │
                      │    └──────────────────┘   │           │ 1:N
                      │                            │           ▼
                      │                            │  ┌──────────────────┐
                      │                            │  │    messages       │
                      │                            │  ├──────────────────┤
                      └────────────────────────────┘  │ id (PK, UUID)    │
                                                      │ conversation_id  │
                                                      │  (FK→conversations│
                                                      │  .id, INDEX)     │
                                                      │ role (VARCHAR)   │
                                                      │ content (TEXT)   │
                                                      │ tool_calls (JSON)│
                                                      │ created_at       │
                                                      └──────────────────┘

Relationships:
  users  1 ──> N  tasks          (existing Phase II)
  users  1 ──> N  conversations  (new Phase III)
  conversations 1 ──> N messages (new Phase III, CASCADE DELETE)
```

### 5.2 New Table DDL (for reference -- SQLModel auto-generates via create_all)

```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX ix_conversations_user_id ON conversations(user_id);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,  -- 'user' | 'assistant' | 'system'
    content TEXT NOT NULL,
    tool_calls JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX ix_messages_conversation_id ON messages(conversation_id);
```

### 5.3 Migration Strategy

- **Approach**: `SQLModel.metadata.create_all(engine)` (same as Phase II)
- **No migration tool** needed (hackathon-grade, additive schema only)
- New tables (`conversations`, `messages`) are purely additive; existing tables (`users`, `tasks`) are unchanged
- Only modification to existing models: add `conversations` relationship to `User` (ORM-only, no schema change)

---

## 6. Workflow Sequencing

### 6.1 Sequence Diagram: Chat Message Flow

```
Browser                Frontend                 FastAPI               Agent Runner         MCP Server          Neon DB
  │                      │                        │                      │                    │                   │
  │  Type message         │                        │                      │                    │                   │
  ├─────────────────────>│                        │                      │                    │                   │
  │                      │  apiPost('/api/chat',   │                      │                    │                   │
  │                      │  {message, conv_id})    │                      │                    │                   │
  │                      ├────────────────────────>│                      │                    │                   │
  │                      │                        │  Verify JWT           │                    │                   │
  │                      │                        ├──┐                    │                    │                   │
  │                      │                        │  │ get_current_user() │                    │                   │
  │                      │                        │<─┘ user_id: UUID      │                    │                   │
  │                      │                        │                      │                    │                   │
  │                      │                        │  Fetch/Create         │                    │                   │
  │                      │                        │  Conversation         │                    │                   │
  │                      │                        ├──────────────────────────────────────────>│ SELECT/INSERT     │
  │                      │                        │<─────────────────────────────────────────│ conversations     │
  │                      │                        │                      │                    │                   │
  │                      │                        │  Load message history │                    │                   │
  │                      │                        ├──────────────────────────────────────────>│ SELECT messages   │
  │                      │                        │<─────────────────────────────────────────│ ORDER BY time     │
  │                      │                        │                      │                    │                   │
  │                      │                        │  Store user message   │                    │                   │
  │                      │                        ├──────────────────────────────────────────>│ INSERT message    │
  │                      │                        │<─────────────────────────────────────────│ (role='user')     │
  │                      │                        │                      │                    │                   │
  │                      │                        │  Run agent            │                    │                   │
  │                      │                        ├─────────────────────>│                    │                   │
  │                      │                        │                      │  Send to OpenAI    │                   │
  │                      │                        │                      ├──┐ GPT-4o-mini     │                   │
  │                      │                        │                      │  │ (system prompt   │                   │
  │                      │                        │                      │  │  + history +     │                   │
  │                      │                        │                      │  │  user message)   │                   │
  │                      │                        │                      │<─┘                  │                   │
  │                      │                        │                      │                    │                   │
  │                      │                        │                      │  LLM decides:      │                   │
  │                      │                        │                      │  call add_task     │                   │
  │                      │                        │                      ├───────────────────>│                   │
  │                      │                        │                      │                    │  add_task(title,  │
  │                      │                        │                      │                    │  user_id=context) │
  │                      │                        │                      │                    ├──────────────────>│
  │                      │                        │                      │                    │                   │ INSERT task
  │                      │                        │                      │                    │<──────────────────│
  │                      │                        │                      │<───────────────────│ "Task added..."  │
  │                      │                        │                      │                    │                   │
  │                      │                        │                      │  LLM generates     │                   │
  │                      │                        │                      │  final response    │                   │
  │                      │                        │<─────────────────────│ {reply, tool_calls}│                   │
  │                      │                        │                      │                    │                   │
  │                      │                        │  Store assistant msg  │                    │                   │
  │                      │                        ├──────────────────────────────────────────>│ INSERT message    │
  │                      │                        │<─────────────────────────────────────────│ (role='assistant')│
  │                      │                        │                      │                    │                   │
  │                      │  200 {reply,           │                      │                    │                   │
  │                      │   conversation_id,     │                      │                    │                   │
  │                      │   tool_calls}          │                      │                    │                   │
  │                      │<────────────────────────│                      │                    │                   │
  │  Display reply       │                        │                      │                    │                   │
  │<─────────────────────│                        │                      │                    │                   │
  │                      │                        │                      │                    │                   │
```

### 6.2 Implementation Phases (Dependency Order)

```
Phase A: Database Models (no dependencies)
├── A1: Create Conversation model (backend/app/models/conversation.py)
├── A2: Create Message model (backend/app/models/message.py)
├── A3: Update User model with conversations relationship
└── A4: Verify tables auto-create on startup (init_db)

Phase B: MCP Server (depends on A)
├── B1: Create agent/ package (__init__.py)
├── B2: Create config.py (system prompt, model selection)
├── B3: Create mcp_server.py (7 tools with user_id factory pattern)
└── B4: Unit test each MCP tool in isolation

Phase C: Agent Runner (depends on B)
├── C1: Create runner.py (OpenAI Agents SDK integration)
├── C2: Implement message format conversion (DB messages → OpenAI format)
├── C3: Implement tool_calls capture from agent result
└── C4: Integration test: message → agent → tool → response

Phase D: API Endpoints (depends on A + C)
├── D1: Create chat.py router (POST /api/chat)
├── D2: Create conversations.py router (GET, GET/:id, DELETE/:id)
├── D3: Register routers in main.py
├── D4: Create request/response Pydantic models
└── D5: Integration test: HTTP → chat → agent → DB

Phase E: Frontend Chat UI (depends on D)
├── E1: Install @openai/chat-ui
├── E2: Create ChatInterface.tsx component
├── E3: Create /chat route (page.tsx, layout.tsx)
├── E4: Add ChatRequest/ChatResponse types
├── E5: Add "Chat" link in dashboard header
└── E6: End-to-end test: UI → API → Agent → DB → UI

Phase F: Polish & Security (depends on E)
├── F1: Conversation title auto-generation
├── F2: Error handling and user-friendly messages
├── F3: Dark mode styling for chat UI
├── F4: Security audit (JWT scoping, prompt injection, API key safety)
└── F5: Acceptance test scenarios (AT-01 through AT-08)
```

---

## 7. Key Design Decisions

### 7.1 In-Process MCP Server (not network-exposed)

**Decision**: Run MCP server in-process within the same Python process as FastAPI.

**Rationale**:
- Eliminates network latency between agent and tools
- No need for MCP-level authentication (security simplified)
- Single deployment unit (one container, one process)
- Hackathon-grade simplicity -- can extract to network MCP later

**Trade-off**: Cannot be reused by other agents or services without refactoring.

### 7.2 Per-Request MCP Server Factory

**Decision**: Create a new MCP server instance per request with `user_id` bound via closure.

**Rationale**:
- Structurally prevents cross-user data access (user_id in closure, not parameter)
- No shared mutable state between requests
- Clean separation: each request is a self-contained agent execution

**Trade-off**: Slightly more memory per request (MCP server object creation). Negligible at hackathon scale.

### 7.3 Server-Side Conversation Persistence

**Decision**: Store full conversation history in DB (Conversation + Message tables). Client sends only `message` + `conversation_id`.

**Rationale**:
- Client is thin (no local storage of history)
- Conversation survives browser close/refresh
- Server controls what goes to OpenAI (security: no client-injected system messages)
- Enables conversation resume and conversation list features

**Trade-off**: Each chat request requires 2+ DB reads (fetch conversation + messages). Acceptable for MVP.

### 7.4 Non-Streaming Response (MVP)

**Decision**: Full response (not streaming/SSE) for MVP.

**Rationale**:
- Simpler implementation (single HTTP request/response)
- ChatKit supports both streaming and polling
- Agent tool calls are sequential (can't stream partial tool results meaningfully)
- Streaming can be added in a follow-up without architectural changes

**Trade-off**: Higher perceived latency for complex queries (agent may take 2-5 seconds with tool calls).

### 7.5 GPT-4o-mini as Default Model

**Decision**: Use `gpt-4o-mini` as the default LLM.

**Rationale**:
- Much cheaper than GPT-4o (~$0.15/1M input tokens vs $2.50/1M)
- Sufficient for intent recognition and tool calling in todo domain
- Fast response times (typically <1s for simple intents)
- Configurable via `OPENAI_MODEL` env var to switch if needed

**Trade-off**: May occasionally misunderstand complex multi-step instructions. Acceptable for MVP.

---

## 8. Pydantic Request/Response Models

### 8.1 Backend Models (New)

```python
# backend/app/models/requests.py (additions)
class ChatRequest(SQLModel):
    message: str = Field(min_length=1, max_length=2000)
    conversation_id: Optional[UUID] = None

# backend/app/models/responses.py (additions)
class ToolCallInfo(SQLModel):
    tool: str
    args: dict
    result: str

class ChatResponse(SQLModel):
    reply: str
    conversation_id: UUID
    tool_calls: Optional[list[ToolCallInfo]] = None

class ConversationListItem(SQLModel):
    id: UUID
    title: Optional[str]
    created_at: datetime
    updated_at: datetime
    message_count: int

class ConversationListResponse(SQLModel):
    conversations: list[ConversationListItem]

class ConversationDetailResponse(SQLModel):
    id: UUID
    title: Optional[str]
    messages: list[MessageResponse]

class MessageResponse(SQLModel):
    role: str
    content: str
    tool_calls: Optional[dict] = None
    created_at: datetime
```

### 8.2 Frontend Types (Additions)

```typescript
// frontend/lib/types.ts (additions)
export interface ChatRequest {
  message: string;
  conversation_id?: string | null;
}

export interface ToolCallInfo {
  tool: string;
  args: Record<string, unknown>;
  result: string;
}

export interface ChatResponse {
  reply: string;
  conversation_id: string;
  tool_calls?: ToolCallInfo[] | null;
}

export interface ConversationListItem {
  id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
  message_count: number;
}
```

---

## 9. Environment & Dependencies

### 9.1 Backend Dependencies (New)

```
# Add to backend requirements/pyproject.toml
openai-agents>=0.1.0     # OpenAI Agents SDK (agent loop, tool orchestration)
mcp>=1.0.0               # Official MCP SDK (tool server)
openai>=1.0.0            # OpenAI Python client (transitive dep of openai-agents)
```

### 9.2 Frontend Dependencies (New)

```
# Add to frontend package.json
@openai/chat-ui          # ChatKit React components
```

### 9.3 Environment Variables (New)

```
# backend/.env (add these)
OPENAI_API_KEY=sk-...         # Required for Phase III
OPENAI_MODEL=gpt-4o-mini      # Default model (optional, defaults in code)
```

---

## 10. Security Design

### 10.1 JWT Flow (Unchanged from Phase II)

```
Login → POST /api/auth/login → JWT token (HS256, 24h, sub=user_id)
                                    │
                                    ▼
              localStorage.setItem('auth_token', token)
                                    │
                                    ▼
              Every API call: Authorization: Bearer <token>
                                    │
                                    ▼
              get_current_user() → jwt.decode() → user_id: UUID
```

### 10.2 Chat-Specific Security

1. **JWT required**: `POST /api/chat` uses same `get_current_user` dependency as task endpoints
2. **User-scoped MCP tools**: `user_id` injected via closure, not LLM parameter -- cannot be spoofed
3. **Conversation ownership**: All conversation queries include `WHERE user_id = ?` -- cross-user access returns 404 (not 403, to avoid leaking existence)
4. **System prompt isolation**: Hardcoded in `config.py`, never derived from user input
5. **No sensitive data to OpenAI**: Only task titles/descriptions (user-provided content) sent to LLM. No JWT tokens, passwords, or DB credentials.
6. **Input sanitization**: Message length limited to 2000 chars via Pydantic validation

### 10.3 Rate Limiting (Recommended)

```python
# Suggested: use slowapi or manual counter
# 20 requests/minute per user on POST /api/chat
# Prevents OpenAI API abuse
```

Not implemented in MVP but strongly recommended for production.

---

## 11. Risk Analysis

| # | Risk | Probability | Impact | Mitigation |
|---|------|-------------|--------|------------|
| 1 | OpenAI API outage/rate limit | Medium | High (chat unavailable) | Return friendly error; dashboard CRUD unaffected; configurable model via env var |
| 2 | LLM hallucinates task data | Low | Medium (user confusion) | System prompt explicitly prohibits fabrication; all data from MCP tools only |
| 3 | Prompt injection via user messages | Medium | Medium (unintended tool calls) | System prompt hardcoded; user input delimited; tools are user-scoped; no destructive ops without confirmation |
| 4 | High API costs from heavy usage | Low | Low (budget overrun) | GPT-4o-mini is cheap (~$0.15/1M tokens); rate limiting recommended |
| 5 | MCP SDK or Agents SDK breaking changes | Low | High (refactor needed) | Pin dependency versions; document in ADR if migration needed |

---

## 12. Acceptance Criteria for Plan

- [ ] System architecture diagram accurately represents all components
- [ ] All 7 MCP tools have clear params, returns, and error behaviors
- [ ] API contract covers primary (POST /api/chat) and secondary endpoints
- [ ] Database schema is additive (no changes to existing tables)
- [ ] Implementation phases have correct dependency ordering
- [ ] Security design ensures user-scoped data access at every layer
- [ ] Frontend integration reuses existing auth and API client patterns
- [ ] Risks identified with mitigations

---

> **Next Step**: Run `/sp.tasks` to generate implementation tasks from this plan.
