"""
Pydantic response models for API endpoints.

These models define the structure of API responses sent to clients.
They exclude sensitive fields (like password_hash) for security.
"""

from datetime import datetime
from uuid import UUID

from typing import Optional, Any

from pydantic import BaseModel, Field


class UserResponse(BaseModel):
    """
    Response model for user data (returned by auth endpoints).

    Security:
    - NEVER includes password_hash (sensitive field)
    - Only returns public user information

    Used by:
    - POST /api/auth/register (returns created user)
    - GET /api/auth/me (returns current user)
    - Nested in AuthResponse for login
    """

    id: UUID = Field(
        ...,
        description="User's unique identifier (UUID)",
        example="550e8400-e29b-41d4-a716-446655440000",
    )

    email: str = Field(
        ...,
        description="User's email address",
        example="user@example.com",
    )

    created_at: datetime = Field(
        ...,
        description="Account creation timestamp (ISO 8601)",
        example="2026-01-07T10:30:00Z",
    )

    class Config:
        """Pydantic configuration."""

        from_attributes = True  # Enable ORM mode for SQLModel compatibility


class AuthResponse(BaseModel):
    """
    Response model for authentication (POST /api/auth/login).

    Returns JWT access token and user information.
    Frontend stores access_token in localStorage/sessionStorage.
    Frontend includes token in Authorization: Bearer <token> header for protected requests.

    Token Details:
    - Algorithm: HS256
    - Expiration: 24 hours
    - Payload: {"sub": "<user_id>", "exp": <timestamp>, "iat": <timestamp>}
    """

    access_token: str = Field(
        ...,
        description="JWT access token (include in Authorization: Bearer header)",
        example="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    )

    token_type: str = Field(
        default="bearer",
        description="Token type (always 'bearer' for JWT)",
        example="bearer",
    )

    user: UserResponse = Field(
        ...,
        description="User information for the authenticated user",
    )


class TaskResponse(BaseModel):
    """
    Response model for a single task.

    Used by:
    - POST /api/tasks (returns created task)
    - GET /api/tasks/:id (returns single task)
    - PUT /api/tasks/:id (returns updated task)
    - Nested in TaskListResponse for list endpoint
    """

    id: UUID = Field(
        ...,
        description="Task's unique identifier (UUID)",
        example="650e8400-e29b-41d4-a716-446655440001",
    )

    title: str = Field(
        ...,
        description="Task title",
        example="Buy groceries",
    )

    description: str | None = Field(
        default=None,
        description="Optional task description",
        example="Milk, eggs, bread, and coffee",
    )

    completed: bool = Field(
        ...,
        description="Task completion status",
        example=False,
    )

    user_id: UUID = Field(
        ...,
        description="ID of the user who owns this task",
        example="550e8400-e29b-41d4-a716-446655440000",
    )

    created_at: datetime = Field(
        ...,
        description="Task creation timestamp (ISO 8601)",
        example="2026-01-07T10:30:00Z",
    )

    updated_at: datetime = Field(
        ...,
        description="Task last update timestamp (ISO 8601)",
        example="2026-01-07T14:45:00Z",
    )

    class Config:
        """Pydantic configuration."""

        from_attributes = True  # Enable ORM mode for SQLModel compatibility


class TaskListResponse(BaseModel):
    """
    Response model for task list (GET /api/tasks).

    Includes pagination metadata for frontend to display page controls.
    """

    tasks: list[TaskResponse] = Field(
        ...,
        description="List of tasks (filtered by user_id from JWT)",
    )

    total: int = Field(
        ...,
        description="Total number of tasks matching the query (before pagination)",
        example=42,
    )

    limit: int = Field(
        ...,
        description="Number of tasks per page (from query param)",
        example=10,
    )

    offset: int = Field(
        ...,
        description="Number of tasks skipped (from query param)",
        example=0,
    )


class MessageResponse(BaseModel):
    """
    Generic response model for success/error messages.

    Used by:
    - POST /api/auth/logout (returns success message)
    - DELETE /api/tasks/:id (returns success message)
    """

    message: str = Field(
        ...,
        description="Human-readable message",
        example="Operation successful",
    )


# Phase III: Chat Response Models

class ToolCallInfo(BaseModel):
    """
    Information about a tool call made by the AI agent.

    Used to show which MCP tools were invoked during chat processing.
    """

    tool: str = Field(
        ...,
        description="Name of the tool that was called",
        example="add_task",
    )

    args: dict[str, Any] = Field(
        ...,
        description="Arguments passed to the tool",
        example={"title": "Buy groceries"},
    )

    result: str = Field(
        ...,
        description="Result returned by the tool",
        example="Task 'Buy groceries' has been added to your list.",
    )


class ChatResponse(BaseModel):
    """
    Response model for chat endpoint (POST /api/chat).

    Phase III AI Chatbot feature.
    """

    reply: str = Field(
        ...,
        description="Agent's natural language response",
        example="Done! I've added 'Buy groceries' to your list.",
    )

    conversation_id: UUID = Field(
        ...,
        description="Conversation UUID (new or existing)",
        example="550e8400-e29b-41d4-a716-446655440000",
    )

    tool_calls: Optional[list[ToolCallInfo]] = Field(
        default=None,
        description="Optional list of tools invoked (informational)",
    )


class ChatMessageResponse(BaseModel):
    """
    Response model for a single chat message.

    Used in conversation detail responses.
    """

    role: str = Field(
        ...,
        description="Message role: 'user', 'assistant', or 'system'",
        example="assistant",
    )

    content: str = Field(
        ...,
        description="Message text content",
        example="Done! I've added 'Buy groceries' to your list.",
    )

    tool_calls: Optional[dict[str, Any]] = Field(
        default=None,
        description="Tool calls made (for assistant messages)",
    )

    created_at: datetime = Field(
        ...,
        description="Message timestamp (ISO 8601)",
        example="2026-02-02T10:30:00Z",
    )


class ConversationListItem(BaseModel):
    """
    Response model for a conversation in the list view.

    Used by GET /api/conversations endpoint.
    """

    id: UUID = Field(
        ...,
        description="Conversation UUID",
        example="550e8400-e29b-41d4-a716-446655440000",
    )

    title: Optional[str] = Field(
        default=None,
        description="Auto-generated conversation title",
        example="Add buy groceries",
    )

    created_at: datetime = Field(
        ...,
        description="Conversation creation timestamp",
        example="2026-02-02T10:00:00Z",
    )

    updated_at: datetime = Field(
        ...,
        description="Last activity timestamp",
        example="2026-02-02T10:30:00Z",
    )

    message_count: int = Field(
        ...,
        description="Number of messages in conversation",
        example=4,
    )


class ConversationListResponse(BaseModel):
    """
    Response model for conversation list endpoint.

    Used by GET /api/conversations.
    """

    conversations: list[ConversationListItem] = Field(
        ...,
        description="List of user's conversations",
    )


class ConversationDetailResponse(BaseModel):
    """
    Response model for conversation detail endpoint.

    Used by GET /api/conversations/{id}.
    Includes full message history.
    """

    id: UUID = Field(
        ...,
        description="Conversation UUID",
        example="550e8400-e29b-41d4-a716-446655440000",
    )

    title: Optional[str] = Field(
        default=None,
        description="Conversation title",
        example="Add buy groceries",
    )

    messages: list[ChatMessageResponse] = Field(
        ...,
        description="All messages in the conversation (chronological)",
    )
