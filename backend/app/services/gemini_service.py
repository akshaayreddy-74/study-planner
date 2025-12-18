import httpx
import json
import asyncio
from typing import Dict, Any, Optional
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class GeminiService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.base_url = settings.GEMINI_API_URL
        self.client = httpx.AsyncClient(timeout=30.0)
    
    async def __aenter__(self):
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.client.aclose()
    
    async def generate_content(self, prompt: str, system_instruction: Optional[str] = None) -> str:
        """
        Generate content using Gemini API
        
        Args:
            prompt: User prompt
            system_instruction: Optional system instruction for context
            
        Returns:
            Generated content as string
        """
        try:
            headers = {
                "Content-Type": "application/json",
            }
            
            # Construct the full prompt with system instruction
            full_prompt = prompt
            if system_instruction:
                full_prompt = f"{system_instruction}\n\nUser Query: {prompt}"
            
            payload = {
                "contents": [{
                    "parts": [{
                        "text": full_prompt
                    }]
                }],
                "generationConfig": {
                    "temperature": 0.7,
                    "topK": 40,
                    "topP": 0.95,
                    "maxOutputTokens": 2048,
                }
            }
            
            url = f"{self.base_url}?key={self.api_key}"
            
            response = await self.client.post(
                url,
                headers=headers,
                json=payload
            )
            
            response.raise_for_status()
            result = response.json()
            
            if "candidates" in result and len(result["candidates"]) > 0:
                content = result["candidates"][0]["content"]["parts"][0]["text"]
                return content.strip()
            else:
                logger.error("No candidates found in Gemini response")
                return "Sorry, I couldn't generate a response. Please try again."
                
        except httpx.HTTPStatusError as e:
            logger.error(f"Gemini API HTTP error: {e}")
            return "Sorry, there was an error communicating with the AI service."
        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            return "Sorry, there was an unexpected error. Please try again."
    
    async def generate_study_plan(self, exam_name: str, duration_days: int, 
                                target_score: Optional[str] = None,
                                current_level: Optional[str] = None,
                                syllabus: Optional[str] = None,
                                study_hours_per_day: int = 4,
                                preferred_subjects: Optional[list] = None) -> str:
        """
        Generate a comprehensive study plan using Gemini
        """
        system_instruction = """You are an expert study planner and educational consultant. 
        Create detailed, practical, and achievable study plans tailored to individual needs.
        Always provide specific, actionable advice with realistic timelines."""
        
        prompt = f"""
        Create a comprehensive study plan for the following requirements:
        
        Exam: {exam_name}
        Duration: {duration_days} days
        Daily Study Hours: {study_hours_per_day}
        Target Score: {target_score or 'Not specified'}
        Current Level: {current_level or 'Not specified'}
        Preferred Subjects: {', '.join(preferred_subjects) if preferred_subjects else 'Not specified'}
        
        {f'Syllabus/Topics: {syllabus}' if syllabus else ''}
        
        Please provide:
        1. Week-by-week breakdown with specific goals
        2. Daily study schedule with topics and time allocation
        3. Important milestones and deadlines
        4. Study tips and strategies specific to this exam
        5. Resource recommendations
        6. Progress tracking suggestions
        
        Format the response in a structured way that can be easily parsed.
        """
        
        return await self.generate_content(prompt, system_instruction)
    
    async def get_motivation_chat(self, message: str, context: Optional[str] = None, chat_history: Optional[list] = None) -> str:
        """
        Generate motivational response for chat feature with conversation context
        """
        system_instruction = """You are a supportive and motivating study coach named AI Study Assistant. 
        Provide encouraging, practical advice to help students stay motivated and overcome challenges.
        Be empathetic, positive, and offer actionable suggestions. Keep responses concise but helpful.
        Use the conversation history to maintain context and provide personalized advice."""
        
        # Build context from chat history
        conversation_context = ""
        if chat_history:
            conversation_context = "\nPrevious conversation:\n"
            for msg in chat_history[-3:]:  # Use last 3 messages for context
                role = msg.get('type', 'user')
                content = msg.get('content', '')
                conversation_context += f"{role}: {content}\n"
        
        full_message = message
        if context:
            full_message = f"Study Context: {context}\n\nStudent says: {message}"
        
        if conversation_context:
            full_message = conversation_context + "\nCurrent message: " + full_message
        
        return await self.generate_content(full_message, system_instruction)
    
    async def analyze_progress(self, progress_data: Dict[str, Any]) -> str:
        """
        Analyze study progress and provide insights
        """
        system_instruction = """You are a study performance analyst. 
        Analyze student progress data and provide constructive feedback, 
        suggestions for improvement, and encouragement."""
        
        prompt = f"""
        Analyze this study progress data and provide insights:
        {json.dumps(progress_data, indent=2)}
        
        Please provide:
        1. Progress assessment
        2. Strengths and areas for improvement
        3. Specific recommendations
        4. Motivational message
        """
        
        return await self.generate_content(prompt, system_instruction)

# Global instance
gemini_service = GeminiService()
