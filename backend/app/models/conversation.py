"""
Conversation model for chat history persistence.

Represents the conversations table in PostgreSQL.
Phase III: AI-Powered Todo Chatbot
"""

from datetime import datetime
from typing import Optional, TYPE_CHECKING, List
from uuid import UUID, uuid4

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.message import Message


class Conversation(SQLModel, table=True):
    """
    Conversation model for storing chat sessions.

    Represents a chat conversation owned by a specific user.
    Each conversation contains multiple messages.

    Database table: conversations
    """

    __tablename__ = "conversations"

    # Primary key
    id: UUID = Field(
        default_factory=uuid4,
        primary_key=True,
        nullable=False,
        description="Unique conversation identifier (UUID)",
    )

    # Foreign key to User (establishes ownership)
    user_id: UUID = Field(
        foreign_key="users.id",
        nullable=False,
        index=True,
        description="Owner's user ID (foreign key to users.id, ON DELETE CASCADE)",
    )

    # Conversation metadata
    title: Optional[str] = Field(
        default=None,
        max_length=200,
        nullable=True,
        description="Auto-generated title from first user message (max 200 chars)",
    )

    # Soft delete / active status
    is_active: bool = Field(
        default=True,
        nullable=False,
        description="Whether the conversation is active (soft delete support)",
    )

    # Timestamps
    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        nullable=False,
        description="Conversation creation timestamp (UTC)",
    )

    updated_at: datetime = Field(
        default_factory=datetime.utcnow,
        nullable=False,
        description="Last activity timestamp (UTC)",
    )

    # Relationships
    user: "User" = Relationship(back_populates="conversations")
    messages: List["Message"] = Relationship(
        back_populates="conversation",
        sa_relationship_kwargs={
            "cascade": "all, delete-orphan",
            "order_by": "Message.created_at",
        },
    )

    def __repr__(self) -> str:
        return f"<Conversation(id={self.id}, title={self.title!r}, user_id={self.user_id})>"
