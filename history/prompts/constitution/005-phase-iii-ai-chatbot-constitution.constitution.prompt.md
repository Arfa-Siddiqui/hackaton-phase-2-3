---
id: 005
title: Phase III AI Chatbot Constitution
stage: constitution
date: 2026-02-02
surface: agent
model: claude-opus-4-5-20251101
feature: 004-ai-chatbot
branch: 001-phase-i-crud
user: DELL
command: constitution-builder
labels: ["phase-3", "ai-chatbot", "constitution", "mcp", "openai-agents"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - specs/004-ai-chatbot/constitution.md
  - CLAUDE.md
tests:
  - none (governance document)
---

## Prompt

@AGENTS.md  # Load agent instructions if you have it

Project: Hackathon II Phase 3 - Todo AI Chatbot. Use Spec-Kit Plus workflow strictly. No manual code.

First, as sub-agent "ConstitutionBuilder" with skill "DefinePrinciples": Generate speckit.constitution based on hackathon requirements.

Key elements from hackathon:
- Objective: AI-powered chatbot for natural language Todo management.
- Tech: OpenAI ChatKit (frontend), FastAPI backend, OpenAI Agents SDK, Official MCP SDK (tools for add_task, list_tasks, etc.), SQLModel + Neon DB.
- Requirements: Conversational interface for Basic features (Add/Delete/Update/View/Mark Complete). Stateless chat endpoint, persist to DB. Agent uses MCP tools.
- Architecture: ChatKit UI → FastAPI Chat Endpoint → OpenAI Agents SDK → MCP Server (tools) → Neon DB.
- Constraints: Stateless server, handle errors gracefully, confirm actions, resume conversations.
- Principles: Spec-Driven only, no manual code, reusable intelligence via sub-agents, event-driven where possible.

Output: Write speckit.constitution.md with sections: WHY (purpose), Constraints, Tech Stack, Security (JWT auth via Better Auth), Agent Behavior Rules.

After generating, invoke MCP skill to save it to /specs/constitution.md if MCP server is running, else just output the file content for me to save.

## Response snapshot

Generated Phase III constitution with 54 principles across 10 sections: WHY (purpose), Constraints, Tech Stack, Security, Agent Behavior Rules, API Contract, MCP Tool Definitions, Frontend Integration, Testing Principles, and Evolution Rules. Saved to specs/004-ai-chatbot/constitution.md. Updated CLAUDE.md with Phase 3 technologies (OpenAI Agents SDK, MCP SDK, ChatKit UI).

## Outcome

- Impact: Established governance framework for Phase III AI chatbot feature. Defines architecture (ChatKit UI -> FastAPI -> OpenAI Agents SDK -> MCP Server -> Neon DB), all 7 MCP tools, API contract for /api/chat, security requirements (JWT user-scoping, prompt injection defense), and agent behavior rules (confirmations, natural language, error handling).
- Tests: None (governance document, not code)
- Files: specs/004-ai-chatbot/constitution.md (created), CLAUDE.md (updated Active Technologies + Recent Changes)
- Next prompts: /sp.spec to create detailed feature specification, /sp.plan for architecture decisions, /sp.tasks for implementation tasks
- Reflection: Constitution extends Phase I (44 principles) + Phase II without overriding. Covers all hackathon requirements. MCP tool definitions and API contract are concrete enough to drive spec generation.

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): Manual review PASS - all hackathon requirements covered, consistent with existing project structure
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Generate spec.md from this constitution using /sp.spec
