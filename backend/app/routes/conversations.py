"""
Conversation CRUD endpoints for Phase III AI-Powered Todo Chatbot.

Implements:
- GET /api/conversations - List user's conversations
- GET /api/conversations/{id} - Get conversation with messages
- DELETE /api/conversations/{id} - Delete conversation

Security:
- JWT authentication required for all endpoints
- All queries filter by user_id (from JWT)
- Cross-user access returns 404 (not 403) to avoid leaking existence
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select, func

from app.auth import get_current_user
from app.database import get_session
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.responses import (
    ConversationListResponse,
    ConversationListItem,
    ConversationDetailResponse,
    ChatMessageResponse,
)

router = APIRouter(prefix="/api/conversations", tags=["Conversations"])


@router.get(
    "",
    response_model=ConversationListResponse,
    status_code=status.HTTP_200_OK,
    responses={
        200: {
            "description": "List of user's conversations",
            "model": ConversationListResponse,
        },
        401: {
            "description": "Unauthorized - Invalid or missing JWT token",
        },
    },
)
def list_conversations(
    current_user_id: UUID = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> ConversationListResponse:
    """
    List all conversations for the authenticated user.

    Returns conversations ordered by updated_at (most recent first).
    Includes message_count for each conversation.

    Args:
        current_user_id: UUID from JWT token
        session: Database session

    Returns:
        ConversationListResponse with list of conversations
    """
    # Get conversations with message counts
    conversations = session.exec(
        select(Conversation)
        .where(Conversation.user_id == current_user_id)
        .order_by(Conversation.updated_at.desc())
    ).all()

    # Build response with message counts
    items = []
    for conv in conversations:
        # Count messages
        message_count = session.exec(
            select(func.count())
            .select_from(Message)
            .where(Message.conversation_id == conv.id)
        ).one()

        items.append(
            ConversationListItem(
                id=conv.id,
                title=conv.title,
                created_at=conv.created_at,
                updated_at=conv.updated_at,
                message_count=message_count,
            )
        )

    return ConversationListResponse(conversations=items)


@router.get(
    "/{conversation_id}",
    response_model=ConversationDetailResponse,
    status_code=status.HTTP_200_OK,
    responses={
        200: {
            "description": "Conversation with full message history",
            "model": ConversationDetailResponse,
        },
        401: {
            "description": "Unauthorized - Invalid or missing JWT token",
        },
        404: {
            "description": "Conversation not found",
        },
    },
)
def get_conversation(
    conversation_id: UUID,
    current_user_id: UUID = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> ConversationDetailResponse:
    """
    Get a single conversation with all messages.

    Used for loading previous chat history when resuming a conversation.

    Args:
        conversation_id: UUID of the conversation
        current_user_id: UUID from JWT token
        session: Database session

    Returns:
        ConversationDetailResponse with id, title, and messages

    Raises:
        HTTPException(404): Conversation not found or belongs to other user
    """
    # Fetch conversation with ownership check
    conversation = session.exec(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user_id,
        )
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )

    # Load all messages
    messages = session.exec(
        select(Message)
        .where(Message.conversation_id == conversation.id)
        .order_by(Message.created_at)
    ).all()

    # Build response
    message_responses = [
        ChatMessageResponse(
            role=msg.role,
            content=msg.content,
            tool_calls=msg.tool_calls,
            created_at=msg.created_at,
        )
        for msg in messages
    ]

    return ConversationDetailResponse(
        id=conversation.id,
        title=conversation.title,
        messages=message_responses,
    )


@router.delete(
    "/{conversation_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={
        204: {
            "description": "Conversation deleted successfully",
        },
        401: {
            "description": "Unauthorized - Invalid or missing JWT token",
        },
        404: {
            "description": "Conversation not found",
        },
    },
)
def delete_conversation(
    conversation_id: UUID,
    current_user_id: UUID = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> None:
    """
    Delete a conversation and all its messages.

    Messages are deleted via CASCADE when conversation is deleted.

    Args:
        conversation_id: UUID of the conversation to delete
        current_user_id: UUID from JWT token
        session: Database session

    Returns:
        None (204 No Content)

    Raises:
        HTTPException(404): Conversation not found or belongs to other user
    """
    # Fetch conversation with ownership check
    conversation = session.exec(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user_id,
        )
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )

    # Delete conversation (messages cascade)
    session.delete(conversation)
    session.commit()

    return None
