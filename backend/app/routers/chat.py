from fastapi import APIRouter, Depends, Request, HTTPException
from app.models.schemas import ChatMessage, ChatResponse, APIResponse
from app.services.gemini_service import gemini_service
from app.services.firestore_database import firestore_db
from app.utils.firebase import get_current_user
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["AI Chat"])

@router.post("", response_model=APIResponse)
async def chat_with_ai(
    chat_message: ChatMessage,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Chat with AI for motivation, tips, and study guidance
    """
    try:
        user_id = current_user.get("uid")
        
        # Store user message in database
        user_msg = {
            "type": "user",
            "content": chat_message.message,
            "context": chat_message.context
        }
        firestore_db.add_chat_message(user_id, user_msg)
        
        # Get chat history for context
        chat_history = firestore_db.get_chat_history(user_id, limit=5)
        
        # Get AI response with context
        ai_response = await gemini_service.get_motivation_chat(
            message=chat_message.message,
            context=chat_message.context,
            chat_history=chat_history
        )
        
        # Store AI response
        ai_msg = {
            "type": "ai",
            "content": ai_response
        }
        firestore_db.add_chat_message(user_id, ai_msg)
        
        # Create response object
        chat_response = ChatResponse(
            response=ai_response,
            timestamp=datetime.now(),
            suggestions=[
                "What study techniques work best for this subject?",
                "How can I stay motivated during difficult topics?",
                "Can you help me create a revision schedule?",
                "What are some effective memory techniques?",
                "How do I manage exam anxiety?"
            ]
        )
        
        return APIResponse(
            success=True,
            message="Chat response generated successfully",
            data=chat_response.dict()
        )
        
    except Exception as e:
        logger.error(f"Error in chat: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate chat response")

@router.post("/study-tips", response_model=APIResponse)
async def get_study_tips(
    tip_request: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    Get study tips for a specific subject
    """
    try:
        subject = tip_request.get('subject', 'general study')
        difficulty_level = tip_request.get('difficulty_level', 'medium')
        
        prompt = f"Provide specific study tips and techniques for {subject} at {difficulty_level} level."
        
        tips = await gemini_service.generate_content(
            prompt=prompt,
            system_instruction="You are a study expert. Provide practical, actionable study tips."
        )
        
        return APIResponse(
            success=True,
            message="Study tips generated successfully",
            data={"subject": subject, "tips": tips}
        )
        
    except Exception as e:
        logger.error(f"Error generating study tips: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate study tips")

@router.get("/history", response_model=APIResponse)
async def get_chat_history(
    limit: int = 50,
    request: Request = None,
    current_user: dict = Depends(get_current_user)
):
    """
    Get chat history for the current user
    """
    try:
        user_id = current_user.get("uid")
        
        # Get chat history from database
        chat_history = firestore_db.get_chat_history(user_id, limit=limit)
        
        return APIResponse(
            success=True,
            message="Chat history retrieved successfully",
            data={"messages": chat_history, "total": len(chat_history)}
        )
        
    except Exception as e:
        logger.error(f"Error getting chat history: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve chat history")
