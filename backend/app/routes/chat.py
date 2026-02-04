"""
Chat API endpoint for Phase III AI-Powered Todo Chatbot.

Implements POST /api/chat which:
1. Receives user message and optional conversation_id
2. Manages conversation persistence in database
3. Runs AI agent with MCP tools
4. Returns agent response with tool call info

Security:
- JWT authentication required
- User can only access own conversations
- user_id extracted from JWT, never from request
"""

from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.auth import get_current_user
from app.database import get_session
from app.models.requests import ChatRequest
from app.models.responses import ChatResponse, ToolCallInfo
from app.models.conversation import Conversation
from app.models.message import Message
from app.agent.runner import run_agent, build_openai_messages

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post(
    "",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
    responses={
        200: {
            "description": "Chat response with agent reply",
            "model": ChatResponse,
        },
        401: {
            "description": "Unauthorized - Invalid or missing JWT token",
        },
        404: {
            "description": "Conversation not found",
        },
        422: {
            "description": "Validation error - invalid message format",
        },
        500: {
            "description": "Chat service unavailable - agent or OpenAI error",
        },
    },
)
async def chat(
    request: ChatRequest,
    current_user_id: UUID = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> ChatResponse:
    """
    Process a chat message and return AI agent response.

    Flow:
    1. If conversation_id provided: fetch and verify ownership, load messages
    2. If conversation_id null: create new Conversation
    3. Store user message in DB
    4. Build OpenAI messages array from DB history
    5. Run agent via run_agent()
    6. Store assistant response in DB
    7. Update conversation title if first message
    8. Return ChatResponse

    Args:
        request: ChatRequest with message and optional conversation_id
        current_user_id: UUID from JWT token
        session: Database session

    Returns:
        ChatResponse with reply, conversation_id, and optional tool_calls

    Raises:
        HTTPException(401): Missing or invalid JWT
        HTTPException(404): conversation_id not found or belongs to other user
        HTTPException(500): Agent or OpenAI API error
    """
    conversation: Conversation
    db_messages: list[Message] = []

    # Step 1-2: Resolve or create conversation
    if request.conversation_id:
        # Fetch existing conversation
        conversation = session.exec(
            select(Conversation).where(
                Conversation.id == request.conversation_id,
                Conversation.user_id == current_user_id,
            )
        ).first()

        if not conversation:
            # Return 404 (not 403) to avoid leaking existence
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found",
            )

        # Load message history
        db_messages = list(
            session.exec(
                select(Message)
                .where(Message.conversation_id == conversation.id)
                .order_by(Message.created_at)
            ).all()
        )
    else:
        # Create new conversation
        conversation = Conversation(
            user_id=current_user_id,
            title=None,  # Will be set after first message
        )
        session.add(conversation)
        session.commit()
        session.refresh(conversation)

    # Step 3: Store user message
    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message,
        tool_calls=None,
    )
    session.add(user_message)
    session.commit()

    # Step 4: Build OpenAI messages from history + new message
    history_dicts = [
        {
            "role": msg.role,
            "content": msg.content,
            "tool_calls": msg.tool_calls,
        }
        for msg in db_messages
    ]
    history_dicts.append({
        "role": "user",
        "content": request.message,
        "tool_calls": None,
    })

    openai_messages = build_openai_messages(history_dicts)

    # Step 5: Run agent
    try:
        result = await run_agent(openai_messages, current_user_id, session)
    except Exception as e:
        # Log error (in production, use proper logging)
        print(f"[CHAT ERROR] Agent error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Chat service unavailable. Please try again.",
        )

    # Step 6: Store assistant response
    tool_calls_dict = None
    if result.tool_calls:
        tool_calls_dict = {
            "calls": [
                {"tool": tc.tool, "args": tc.args, "result": tc.result}
                for tc in result.tool_calls
            ]
        }

    assistant_message = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=result.reply,
        tool_calls=tool_calls_dict,
    )
    session.add(assistant_message)

    # Step 7: Update conversation title if first message
    if not conversation.title:
        # Use first 50 chars of user message as title
        conversation.title = request.message[:50]
        if len(request.message) > 50:
            conversation.title += "..."

    # Update conversation timestamp
    conversation.updated_at = datetime.utcnow()
    session.add(conversation)
    session.commit()

    # Step 8: Return response
    tool_call_infos = None
    if result.tool_calls:
        tool_call_infos = [
            ToolCallInfo(tool=tc.tool, args=tc.args, result=tc.result)
            for tc in result.tool_calls
        ]

    return ChatResponse(
        reply=result.reply,
        conversation_id=conversation.id,
        tool_calls=tool_call_infos,
    )
