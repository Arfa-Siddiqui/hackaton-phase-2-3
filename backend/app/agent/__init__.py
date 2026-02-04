"""
Agent package for Phase III AI-Powered Todo Chatbot.

This package contains:
- config.py: Agent configuration (system prompt, model settings)
- mcp_server.py: MCP server with 7 todo management tools
- runner.py: Cohere API integration with tool use

Architecture:
    ChatKit UI → FastAPI /api/chat → Agent Runner → MCP Server → SQLModel → Neon DB
"""

from app.agent.config import SYSTEM_PROMPT, COHERE_MODEL, get_cohere_api_key
from app.agent.runner import run_agent, AgentResult

__all__ = [
    "SYSTEM_PROMPT",
    "COHERE_MODEL",
    "get_cohere_api_key",
    "run_agent",
    "AgentResult",
]
