"""
Agent runner for Phase III AI-Powered Todo Chatbot.

Uses Cohere's API via OpenAI SDK compatibility endpoint.
Since Cohere's compatibility endpoint doesn't support tool_results,
we execute tools and return results directly without a second LLM call.

Architecture:
    User message → Cohere API → tool calls (if any) → execute tools → return result
"""

import json
from dataclasses import dataclass
from typing import Optional, Any
from uuid import UUID

from openai import OpenAI
from sqlmodel import Session

from app.agent.config import SYSTEM_PROMPT, COHERE_MODEL, get_cohere_api_key
from app.agent.mcp_server import create_mcp_tools


@dataclass
class ToolCallInfo:
    """Information about a tool call made by the agent."""
    tool: str
    args: dict
    result: str


@dataclass
class AgentResult:
    """Result from running the agent."""
    reply: str
    tool_calls: Optional[list[ToolCallInfo]] = None


async def run_agent(
    messages: list[dict],
    user_id: UUID,
    session: Session,
) -> AgentResult:
    """
    Run the AI agent with given messages and return the result.

    Uses Cohere's OpenAI-compatible endpoint.
    Since Cohere doesn't support tool_results, we execute tools and return
    results directly without sending tool results back to the LLM.

    Args:
        messages: List of message dicts in OpenAI format
                  [{"role": "user"|"assistant"|"system", "content": "..."}]
        user_id: UUID of authenticated user (from JWT)
        session: SQLModel database session

    Returns:
        AgentResult with reply text and optional tool_calls list

    Raises:
        Exception: If API call fails (handled by caller)
    """
    # Create user-scoped MCP tools
    mcp_tools = create_mcp_tools(user_id, session)

    # Initialize OpenAI client pointing to Cohere's compatibility endpoint
    client = OpenAI(
        api_key=get_cohere_api_key(),
        base_url="https://api.cohere.com/compatibility/v1",
    )

    # Build full message list with system prompt
    full_messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        *messages,
    ]

    # Get tool definitions (OpenAI format)
    tools = mcp_tools.get_tools_for_agent()

    # Call API once
    response = client.chat.completions.create(
        model=COHERE_MODEL,
        messages=full_messages,
        tools=tools,
        tool_choice="auto",
    )

    message = response.choices[0].message

    # Check if agent wants to call tools
    if message.tool_calls:
        all_tool_calls: list[ToolCallInfo] = []
        tool_results: list[str] = []

        # Execute each tool call
        for tool_call in message.tool_calls:
            tool_name = tool_call.function.name
            try:
                tool_args = json.loads(tool_call.function.arguments)
            except json.JSONDecodeError:
                tool_args = {}

            # Execute tool
            result = mcp_tools.execute_tool(tool_name, tool_args)

            # Track for response
            all_tool_calls.append(ToolCallInfo(
                tool=tool_name,
                args=tool_args,
                result=result,
            ))
            tool_results.append(result)

        # Build a response that combines the assistant's message with tool results
        assistant_text = message.content or ""

        # Create a friendly response with tool results
        if tool_results:
            # If there's already assistant text, append tool results
            if assistant_text:
                final_reply = f"{assistant_text}\n\n{chr(10).join(tool_results)}"
            else:
                # Just return the tool results as the response
                final_reply = "\n".join(tool_results)
        else:
            final_reply = assistant_text or "I completed the operation."

        return AgentResult(
            reply=final_reply,
            tool_calls=all_tool_calls,
        )
    else:
        # No tool calls - agent has direct response
        return AgentResult(
            reply=message.content or "I'm not sure how to help with that.",
            tool_calls=None,
        )


def build_openai_messages(db_messages: list[dict]) -> list[dict]:
    """
    Convert database message format to OpenAI API format.

    Args:
        db_messages: Messages from database with role, content, tool_calls

    Returns:
        List of messages in OpenAI format
    """
    openai_messages = []

    for msg in db_messages:
        openai_msg: dict[str, Any] = {
            "role": msg["role"],
            "content": msg["content"],
        }

        # Note: We don't include tool_calls in history since Cohere
        # doesn't support tool_results - we handle tools in a single pass

        openai_messages.append(openai_msg)

    return openai_messages
