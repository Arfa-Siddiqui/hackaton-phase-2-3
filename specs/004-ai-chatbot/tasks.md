# Implementation Tasks: AI-Powered Todo Chatbot (Phase III)

> **Feature ID**: 004-ai-chatbot
> **Status**: In Progress (Backend Complete, Frontend Pending)
> **Author**: TaskBreaker
> **Date**: 2026-02-02 (Updated: 2026-02-04)
> **Plan**: [specs/004-ai-chatbot/plan.md](plan.md)
> **Spec**: [specs/004-ai-chatbot/spec.md](spec.md)
> **Constitution**: [specs/004-ai-chatbot/constitution.md](constitution.md)

---

## Implementation Status Summary

### ✅ Completed
- Backend dependencies installed (openai, cohere packages)
- Database models (Conversation, Message) created and migrated
- Agent package with MCP tools implemented
- Chat API endpoint (POST /api/chat) functional
- Conversations API endpoints (GET, DELETE) implemented
- Basic chat works with Cohere command-a-03-2025 model

### 🔄 In Progress
- Frontend Chat UI components

### ⚠️ Known Issue
**Cohere Tool Use**: The Cohere API's OpenAI compatibility endpoint does not properly support tool results. Error: `"unknown field: parameter 'tool_results' is not a valid field"`. Basic conversational chat works, but MCP tool invocations fail.

**Recommended Fix**: Either switch to OpenAI API (requires OPENAI_API_KEY) or investigate Cohere's native SDK tool use patterns.

---

## Task Summary

| ID | Description | Phase | Status | Complexity |
|----|-------------|-------|--------|------------|
| T01 | Install backend dependencies | Setup | ✅ Done | Low |
| T02 | Create Conversation SQLModel | A | ✅ Done | Low |
| T03 | Create Message SQLModel | A | ✅ Done | Low |
| T04 | Update User model with conversations relationship | A | ✅ Done | Low |
| T05 | Create agent package structure | B | ✅ Done | Low |
| T06 | Implement agent config (system prompt, model) | B | ✅ Done | Low |
| T07 | Implement MCP server with 7 tools | B | ✅ Done | High |
| T08 | Implement agent runner (Cohere API integration) | C | ✅ Done | High |
| T09 | Create Pydantic request/response models for chat | D | ✅ Done | Low |
| T10 | Implement POST /api/chat endpoint | D | ✅ Done | High |
| T11 | Implement conversation CRUD endpoints | D | ✅ Done | Medium |
| T12 | Register new routers in main.py | D | ✅ Done | Low |
| T13 | Install frontend dependencies (@ai-sdk/react) | E | ⏳ Pending | Low |
| T14 | Add TypeScript types for chat | E | ⏳ Pending | Low |
| T15 | Create ChatInterface component | E | ⏳ Pending | High |
| T16 | Create /chat route (page + layout) | E | ✅ Done | Medium |
| T17 | Add Chat link in dashboard header | E | ⏳ Pending | Low |
| T18 | End-to-end integration testing | F | ⏳ Pending | High |
| T19 | Security audit and polish | F | ⏳ Pending | Medium |

---

## Detailed Tasks

### T01: Install Backend Dependencies ✅

**Description**: Add OpenAI client and Cohere SDK to backend dependencies.

**Status**: ✅ COMPLETED

**Packages Installed**:
- `openai>=1.0.0` - For OpenAI SDK compatibility
- `cohere` - For Cohere API integration

**Files Modified**:
- `backend/requirements.txt` (if exists) or installed via pip

---

### T02: Create Conversation SQLModel ✅

**Description**: Create `Conversation` model for storing chat conversations in the database.

**Status**: ✅ COMPLETED

**File Created**: `backend/app/models/conversation.py`

**Model Fields**:
```python
id: UUID (PK, default uuid4)
user_id: UUID (FK -> users.id, NOT NULL, INDEX)
title: Optional[str] (max_length=200)
is_active: bool (default True)  # Added for soft delete
created_at: datetime (default utcnow)
updated_at: datetime (default utcnow)
```

**Note**: `is_active` column was added via ALTER TABLE migration.

---

### T03: Create Message SQLModel ✅

**Description**: Create `Message` model for storing individual chat messages.

**Status**: ✅ COMPLETED

**File Created**: `backend/app/models/message.py`

**Model Fields**:
```python
id: UUID (PK, default uuid4)
conversation_id: UUID (FK -> conversations.id, NOT NULL, INDEX)
role: str (max_length=20, "user"|"assistant"|"system")
content: str (TEXT, NOT NULL)
tool_calls: Optional[dict] (JSON)  # Added via ALTER TABLE
created_at: datetime (default utcnow)
```

---

### T04: Update User Model with Conversations Relationship ✅

**Description**: Add `conversations` relationship to the existing User model.

**Status**: ✅ COMPLETED

**File Modified**: `backend/app/models/user.py`

---

### T05: Create Agent Package Structure ✅

**Description**: Create the `agent/` package directory structure.

**Status**: ✅ COMPLETED

**Files Created**:
- `backend/app/agent/__init__.py`
- `backend/app/agent/config.py`
- `backend/app/agent/mcp_server.py`
- `backend/app/agent/runner.py`

---

### T06: Implement Agent Config ✅

**Description**: Create agent configuration module with system prompt and Cohere model selection.

**Status**: ✅ COMPLETED

**File**: `backend/app/agent/config.py`

**Contents**:
- `SYSTEM_PROMPT` constant (hardcoded, per Spec §6.1)
- `COHERE_MODEL` loaded from `os.getenv("COHERE_MODEL", "command-a-03-2025")`
- `get_cohere_api_key()` function with validation

**Note**: Using Cohere instead of OpenAI. Models `command-r-plus` and `command-r` were deprecated on Sept 15, 2025, so using `command-a-03-2025`.

---

### T07: Implement MCP Server with 7 Tools ✅

**Description**: Create MCP-style tools with user_id factory pattern.

**Status**: ✅ COMPLETED

**File**: `backend/app/agent/mcp_server.py`

**Tools Implemented**:
1. `add_task(title: str, description: str = "")` -> str
2. `list_tasks(status: str = "all", limit: int = 20)` -> str
3. `get_task(task_id: str)` -> str
4. `update_task(task_id: str, title: str = None, description: str = None)` -> str
5. `delete_task(task_id: str)` -> str
6. `complete_task(task_id: str)` -> str
7. `uncomplete_task(task_id: str)` -> str

**Factory Function**: `create_mcp_tools(user_id: UUID, session: Session) -> MCPTools`

---

### T08: Implement Agent Runner ✅

**Description**: Create agent runner module that integrates with Cohere API via OpenAI SDK compatibility endpoint.

**Status**: ✅ COMPLETED (with known issue)

**File**: `backend/app/agent/runner.py`

**Implementation**:
- Uses OpenAI SDK with Cohere's compatibility endpoint (`https://api.cohere.com/compatibility/v1`)
- Implements agentic loop with tool call handling
- Returns `AgentResult` with reply and tool_calls

**⚠️ Known Issue**: Tool results fail with Cohere's API. Error: `"unknown field: parameter 'tool_results' is not a valid field"`. Basic chat works, tool use does not.

---

### T09: Create Pydantic Request/Response Models for Chat ✅

**Description**: Add chat-specific Pydantic models.

**Status**: ✅ COMPLETED

**Files Modified**:
- `backend/app/models/requests.py`
- `backend/app/models/responses.py`

---

### T10: Implement POST /api/chat Endpoint ✅

**Description**: Create the main chat endpoint.

**Status**: ✅ COMPLETED

**File**: `backend/app/routes/chat.py`

**Endpoint**: `POST /api/chat`

---

### T11: Implement Conversation CRUD Endpoints ✅

**Description**: Create endpoints for listing, viewing, and deleting conversations.

**Status**: ✅ COMPLETED

**File**: `backend/app/routes/conversations.py`

**Endpoints**:
- `GET /api/conversations` - List user's conversations
- `GET /api/conversations/{conversation_id}` - Get conversation with messages
- `DELETE /api/conversations/{conversation_id}` - Delete conversation

---

### T12: Register New Routers in main.py ✅

**Description**: Register chat and conversations routers in the FastAPI application.

**Status**: ✅ COMPLETED

**File Modified**: `backend/app/main.py`

---

### T13: Install Frontend Dependencies ⏳

**Description**: Install AI SDK React package in the frontend project.

**Status**: ⏳ PENDING

**Package**: `@ai-sdk/react` (alternative to `@openai/chat-ui`)

**Command**: `npm install @ai-sdk/react`

---

### T14: Add TypeScript Types for Chat ⏳

**Description**: Add chat-related TypeScript interfaces to the types file.

**Status**: ⏳ PENDING

**File to Modify**: `frontend/lib/types.ts`

**Types to Add**:
```typescript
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

### T15: Create ChatInterface Component ⏳

**Description**: Create the main chat interface component.

**Status**: ⏳ PENDING

**File to Create**: `frontend/components/chat/ChatInterface.tsx`

**Component Responsibilities**:
- Manage state: `messages[]`, `conversation_id`, `isLoading`
- Handle send: `apiPost('/api/chat', { message, conversation_id })`
- Display loading indicator during API calls
- Handle and display errors
- Support dark mode

---

### T16: Create /chat Route ✅

**Description**: Create the chat page route with AuthGuard protection.

**Status**: ✅ COMPLETED (basic structure)

**Files**:
- `frontend/app/chat/page.tsx` - Chat page
- `frontend/app/chat/layout.tsx` - Layout with metadata

---

### T17: Add Chat Link in Dashboard Header ⏳

**Description**: Add navigation link to the chat page in the existing dashboard header.

**Status**: ⏳ PENDING

**File to Modify**: `frontend/app/dashboard/page.tsx`

---

### T18: End-to-End Integration Testing ⏳

**Description**: Test the complete chat flow from UI to database.

**Status**: ⏳ PENDING (blocked by T13-T17 and Cohere tool use issue)

**Test Scenarios** (from Spec §12):
1. AT-01: Add task via chat → verify task in DB
2. AT-02: List tasks via chat → verify correct tasks shown
3. AT-03: Complete task via chat → verify completed=true
4. AT-04: Delete with confirmation → verify confirmation flow
5. AT-05: Multi-step context → "delete the first one" after listing
6. AT-06: Conversation persistence → reload page, history preserved
7. AT-07: Error recovery → invalid task ID handled gracefully
8. AT-08: Cross-user isolation → user A can't see user B's tasks

---

### T19: Security Audit and Polish ⏳

**Description**: Final security review and UI polish.

**Status**: ⏳ PENDING

**Security Checklist** (from Spec §11):
- [ ] `/api/chat` requires JWT (401 without)
- [ ] user_id from JWT only, never from request
- [ ] All MCP tools filter by user_id
- [ ] COHERE_API_KEY in .env only
- [ ] System prompt hardcoded
- [ ] No sensitive data to Cohere
- [ ] Conversation ownership enforced
- [ ] conversation_id validated

---

## Dependency Graph

```
T01 ─────┬─────────────────────────────────────────────────┐
         │                                                 │
         v                                                 v
       T02 ──────────────────────────────────────────> T09 ───┐
         │                                                     │
         v                                                     │
       T03 ──────────────────────────────────────────────────>│
         │                                                     │
         v                                                     │
       T04 ─────────────────────────────────────────┐         │
         │                                          │         │
         v                                          v         v
       T05 ───────> T06 ───────────────────────> T08 ──────> T10
         │                                          ^          │
         │                                          │          │
         └────────> T07 ────────────────────────────┘          │
                                                               │
       T11 <───────────────────────────────────────────────────┤
         │                                                     │
         v                                                     v
       T12 <─────────────────────────────────────────────────┘
         │
         v
T13 ─> T14 ─> T15 ─> T16 ─> T17 ─> T18 ─> T19
```

---

## Execution Order (Recommended)

**Sprint 1: Backend Foundation** ✅ COMPLETE
1. T01 → T02 → T03 → T04 (Database models)
2. T05 → T06 → T07 (Agent infrastructure)
3. T08 (Agent runner)

**Sprint 2: Backend API** ✅ COMPLETE
4. T09 → T10 (Chat endpoint)
5. T11 (Conversation endpoints)
6. T12 (Router registration)

**Sprint 3: Frontend** ⏳ IN PROGRESS
7. T13 → T14 → T15 (Chat UI setup)
8. T16 → T17 (Routes and navigation)

**Sprint 4: Integration & Polish** ⏳ PENDING
9. T18 (E2E testing)
10. T19 (Security audit)

---

## Next Steps

1. **Fix Cohere Tool Use Issue**: Either:
   - Switch to OpenAI API with `OPENAI_API_KEY`
   - Use Cohere's native SDK tool use (not OpenAI compatibility endpoint)

2. **Complete Frontend Tasks**: T13-T17

3. **Run E2E Tests**: T18 once tool use is working

---

> **Current Step**: Fix Cohere tool use or switch to OpenAI, then complete frontend tasks T13-T17.
