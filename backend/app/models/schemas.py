from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime, date

# User models
class UserInfo(BaseModel):
    uid: str
    email: str
    name: Optional[str] = None

# Study plan request models
class StudyPlanRequest(BaseModel):
    exam_name: str = Field(..., description="Name of the exam (e.g., 'UPSC Civil Services')")
    duration_days: int = Field(..., gt=0, description="Number of days to prepare")
    target_score: Optional[str] = Field(None, description="Target score or grade")
    current_level: Optional[str] = Field(None, description="Current knowledge level (Beginner/Intermediate/Advanced)")
    syllabus: Optional[str] = Field(None, description="Optional syllabus or topics to cover")
    study_hours_per_day: Optional[int] = Field(4, ge=1, le=12, description="Hours available per day")
    preferred_subjects: Optional[List[str]] = Field(None, description="Subjects to prioritize")

# Study plan response models
class DailyTask(BaseModel):
    task_id: str
    subject: str
    topic: str
    description: str
    estimated_hours: float
    priority: str  # High, Medium, Low
    resources: Optional[List[str]] = None

class WeeklyPlan(BaseModel):
    week_number: int
    start_date: date
    end_date: date
    focus_areas: List[str]
    daily_tasks: Dict[str, List[DailyTask]]  # day_name -> tasks
    weekly_goal: str

class StudyPlan(BaseModel):
    plan_id: str
    user_id: str
    exam_name: str
    created_at: datetime
    total_duration_days: int
    target_score: Optional[str]
    weekly_plans: List[WeeklyPlan]
    milestones: List[str]
    tips: List[str]

# Progress tracking models
class DailyProgress(BaseModel):
    date: date
    completed_tasks: List[str]  # task_ids
    hours_studied: float
    notes: Optional[str] = None
    mood_rating: Optional[int] = Field(None, ge=1, le=5)

class ProgressUpdate(BaseModel):
    task_ids: List[str]
    hours_studied: float
    notes: Optional[str] = None
    mood_rating: Optional[int] = Field(None, ge=1, le=5)

# Chat models
class ChatMessage(BaseModel):
    message: str = Field(..., max_length=1000)
    context: Optional[str] = Field(None, description="Additional context for the AI")

class ChatResponse(BaseModel):
    response: str
    timestamp: datetime
    suggestions: Optional[List[str]] = None

# Weekly assignment models
class WeeklyAssignment(BaseModel):
    week_number: int
    tasks_summary: List[str]
    focus_areas: List[str]
    estimated_hours: float
    completion_rate: float  # 0.0 to 1.0

# API Response models
class APIResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Any] = None

class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    error_code: Optional[str] = None
