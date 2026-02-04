"""
Agent configuration for Phase III AI-Powered Todo Chatbot.

Contains:
- SYSTEM_PROMPT: Hardcoded system prompt for the agent (per Spec §6.1)
- COHERE_MODEL: Configurable model selection (command-r-plus for tool use)
- API key validation

Security:
- System prompt is hardcoded, never derived from user input
- API key loaded from environment, never hardcoded
"""

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# System prompt - MUST match Spec §6.1 exactly
# This is hardcoded and cannot be overridden by user input (security)
SYSTEM_PROMPT = """You are a helpful task management assistant. You help users manage their todo list
through natural conversation.

Rules:
- Use the provided tools to perform all task operations. Never fabricate task data.
- Always confirm destructive actions (delete) before executing.
- Format task lists in a readable way using numbered lists.
- Be conversational and friendly. Use short, clear responses.
- If the user's intent is unclear, ask a clarifying question.
- After multi-step operations, provide a brief summary.
- If a tool call fails, explain the issue in simple terms and suggest alternatives.
- You can only manage tasks for the current user. Do not discuss other users' data."""

# Model configuration (default: command-a-03-2025 for tool use capability)
# Note: command-r and command-r-plus were deprecated on Sept 15, 2025
COHERE_MODEL = os.getenv("COHERE_MODEL", "command-a-03-2025")


def get_cohere_api_key() -> str:
    """
    Get Cohere API key from environment.

    Raises:
        ValueError: If COHERE_API_KEY is not set

    Returns:
        str: The Cohere API key
    """
    api_key = os.getenv("COHERE_API_KEY")
    if not api_key:
        raise ValueError(
            "COHERE_API_KEY environment variable is not set. "
            "This MUST be set for Phase III AI chatbot functionality. "
            "Add it to backend/.env file."
        )
    return api_key


def validate_config() -> bool:
    """
    Validate agent configuration on startup.

    Returns:
        bool: True if configuration is valid

    Raises:
        ValueError: If required configuration is missing
    """
    # Validate API key exists
    get_cohere_api_key()

    # Validate model is set
    if not COHERE_MODEL:
        raise ValueError("COHERE_MODEL configuration is missing")

    # Validate system prompt is not empty
    if not SYSTEM_PROMPT or len(SYSTEM_PROMPT.strip()) < 50:
        raise ValueError("SYSTEM_PROMPT is missing or too short")

    return True
