"""
Message model for chat message persistence.

Represents the messages table in PostgreSQL.
Phase III: AI-Powered Todo Chatbot
"""

from datetime import datetime
from typing import Optional, TYPE_CHECKING, Any
from uuid import UUID, uuid4

from sqlalchemy import JSON
from sqlmodel import Field, Relationship, SQLModel, Column

if TYPE_CHECKING:
    from app.models.conversation import Conversation


class Message(SQLModel, table=True):
    """
    Message model for storing individual chat messages.

    Represents a single message within a conversation.
    Messages can be from the user, assistant, or system.

    Database table: messages
    """

    __tablename__ = "messages"

    # Primary key
    id: UUID = Field(
        default_factory=uuid4,
        primary_key=True,
        nullable=False,
        description="Unique message identifier (UUID)",
    )

    # Foreign key to Conversation
    conversation_id: UUID = Field(
        foreign_key="conversations.id",
        nullable=False,
        index=True,
        description="Parent conversation ID (ON DELETE CASCADE)",
    )

    # Message content
    role: str = Field(
        max_length=20,
        nullable=False,
        description="Message role: 'user', 'assistant', or 'system'",
    )

    content: str = Field(
        nullable=False,
        description="Message text content",
    )

    # Tool calls (for assistant messages that invoked tools)
    tool_calls: Optional[dict[str, Any]] = Field(
        default=None,
        sa_column=Column(JSON),
        description="Tool calls made by assistant (JSON, nullable)",
    )

    # Timestamp
    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        nullable=False,
        description="Message creation timestamp (UTC)",
    )

    # Relationships
    conversation: "Conversation" = Relationship(back_populates="messages")

    def __repr__(self) -> str:
        content_preview = self.content[:50] + "..." if len(self.content) > 50 else self.content
        return f"<Message(id={self.id}, role={self.role!r}, content={content_preview!r})>"
