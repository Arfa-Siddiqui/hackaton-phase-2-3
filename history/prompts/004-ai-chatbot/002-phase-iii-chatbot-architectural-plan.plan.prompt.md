---
id: 002
title: Phase III Chatbot Architectural Plan
stage: plan
date: 2026-02-02
surface: agent
model: claude-opus-4-5-20251101
feature: 004-ai-chatbot
branch: 001-phase-i-crud
user: DELL
command: /sp.specify (plan generation)
labels: ["architecture", "plan", "phase-iii", "ai-chatbot", "mcp", "agents-sdk"]
links:
  spec: specs/004-ai-chatbot/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/004-ai-chatbot/plan.md
  - specs/004-ai-chatbot/checklists/requirements.md
tests:
  - null
---

## Prompt

@speckit.specify @speckit.constitution

As sub-agent 'PlannerAgent' with skill 'ArchitectSystem': Generate speckit.plan from the specify and constitution.

Focus on Phase 3 architecture:
- Components: Frontend (OpenAI ChatKit with domain allowlist), Backend (FastAPI chat endpoint), AI (OpenAI Agents SDK + Runner), MCP Server (Official MCP SDK tools), DB (Neon PostgreSQL via SQLModel).
- Flow: User message → Fetch history → Agent run → Invoke MCP tools (stateless, DB ops) → Store response → Return.
- Tool Specs: add_task, list_tasks, get_task, update_task, delete_task, complete_task, uncomplete_task.
- Security: JWT auth on /api/chat, user_id from token (not URL), no OPENAI_API_KEY in frontend.

Output: speckit.plan.md with sections: System Architecture Diagram (ASCII), Component Breakdown, API Specs (e.g., /api/chat), MCP Tool Specs (params/returns/examples), Database Schema, Workflow Sequencing.

## Response snapshot

Generated comprehensive architectural plan at `specs/004-ai-chatbot/plan.md` with 12 sections:

1. **System Architecture Diagram**: ASCII diagram showing Browser → Frontend → FastAPI → Agent Runner → MCP Server → Neon DB flow, plus OpenAI API integration
2. **Component Breakdown**: 5 frontend components, 8 backend components, agent layer details
3. **API Specifications**: POST /api/chat (primary), GET/DELETE /api/conversations (secondary) with full request/response formats
4. **MCP Tool Specifications**: 7 tools (add_task, list_tasks, get_task, update_task, delete_task, complete_task, uncomplete_task) with user_id injection pattern via closure
5. **Database Schema**: ERD showing users → conversations → messages relationships, DDL for new tables
6. **Workflow Sequencing**: Full sequence diagram for chat message flow, 6 implementation phases with dependencies
7. **Key Design Decisions**: In-process MCP, per-request factory, server-side persistence, non-streaming MVP, GPT-4o-mini default
8. **Pydantic Models**: ChatRequest, ChatResponse, ToolCallInfo, ConversationListItem, MessageResponse
9. **Environment & Dependencies**: openai-agents, mcp, openai (backend); @openai/chat-ui (frontend)
10. **Security Design**: JWT flow, user-scoped MCP tools, conversation ownership, input sanitization
11. **Risk Analysis**: 5 risks identified with mitigations
12. **Acceptance Criteria**: 8-point checklist for plan completeness

Also created spec quality checklist at `specs/004-ai-chatbot/checklists/requirements.md` - all items APPROVED.

## Outcome

- ✅ Impact: Architectural plan complete with all requested sections; ready for task generation
- 🧪 Tests: N/A (planning artifact)
- 📁 Files: 2 files created (plan.md, requirements.md checklist)
- 🔁 Next prompts: `/sp.tasks` to generate implementation tasks from this plan
- 🧠 Reflection: Plan covers all Phase III requirements; key decisions documented with rationale; implementation phases ordered by dependency

## Evaluation notes (flywheel)

- Failure modes observed: None - plan generation successful
- Graders run and results (PASS/FAIL): Manual checklist review PASS (all items checked)
- Prompt variant (if applicable): Standard /sp.specify → plan flow
- Next experiment (smallest change to try): Consider adding estimated complexity scores per implementation phase
