from fastapi import APIRouter, Depends, Request, HTTPException
from app.models.schemas import (
    StudyPlanRequest, StudyPlan, APIResponse, 
    WeeklyAssignment, ProgressUpdate, DailyProgress
)
from app.services.plan_engine import plan_engine
from app.services.firestore_database import firestore_db
from app.utils.firebase import get_current_user
from datetime import date, datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/planner", tags=["Study Planner"])

@router.post("/generate-plan", response_model=APIResponse)
async def generate_study_plan(
    plan_request: StudyPlanRequest,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Generate a comprehensive study plan based on user requirements
    """
    try:
        user_id = current_user.get("uid")
        
        study_plan = await plan_engine.create_study_plan(
            user_id=user_id,
            exam_name=plan_request.exam_name,
            duration_days=plan_request.duration_days,
            target_score=plan_request.target_score,
            current_level=plan_request.current_level,
            syllabus=plan_request.syllabus,
            study_hours_per_day=plan_request.study_hours_per_day,
            preferred_subjects=plan_request.preferred_subjects
        )
        
        # Store the plan in database
        plan_data = study_plan.dict()
        stored_plan = firestore_db.create_study_plan(plan_data)
        
        return APIResponse(
            success=True,
            message="Study plan generated successfully",
            data=stored_plan
        )
        
    except Exception as e:
        logger.error(f"Error generating study plan: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate study plan")

@router.get("/weekly-assignment", response_model=APIResponse)
async def get_weekly_assignment(
    week_number: int,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Get weekly assignment summary for a specific week
    """
    try:
        # In a real application, you'd fetch this from a database
        # For now, returning a sample weekly assignment
        
        weekly_assignment = WeeklyAssignment(
            week_number=week_number,
            tasks_summary=[
                "Complete Chapter 1-3 of main textbook",
                "Solve 50 practice problems",
                "Review previous week's notes",
                "Take one practice test"
            ],
            focus_areas=[
                "Foundation concepts",
                "Problem-solving techniques",
                "Time management"
            ],
            estimated_hours=28.0,  # 4 hours/day * 7 days
            completion_rate=0.0  # Will be calculated based on progress
        )
        
        return APIResponse(
            success=True,
            message="Weekly assignment retrieved successfully",
            data=weekly_assignment.dict()
        )
        
    except Exception as e:
        logger.error(f"Error fetching weekly assignment: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch weekly assignment")

@router.post("/daily-progress", response_model=APIResponse)
async def update_daily_progress(
    progress: ProgressUpdate,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Update daily progress and maintain streak
    """
    try:
        user_id = current_user.get("uid")
        
        # Get current user progress
        user_progress = firestore_db.get_user_progress(user_id)
        
        # Update progress data
        progress_updates = {
            'total_study_hours': user_progress.get('total_study_hours', 0) + progress.hours_studied,
            'last_activity': date.today().isoformat()
        }
        
        # Calculate streak (simplified logic)
        last_activity_date = user_progress.get('last_activity')
        if last_activity_date:
            from datetime import datetime
            last_date = datetime.fromisoformat(last_activity_date).date()
            today = date.today()
            if (today - last_date).days == 1:
                progress_updates['streak_days'] = user_progress.get('streak_days', 0) + 1
            elif (today - last_date).days > 1:
                progress_updates['streak_days'] = 1
        else:
            progress_updates['streak_days'] = 1
        
        # Update in database
        updated_progress = firestore_db.update_user_progress(user_id, progress_updates)
        
        # Create daily progress record
        daily_progress = DailyProgress(
            date=date.today(),
            completed_tasks=progress.task_ids,
            hours_studied=progress.hours_studied,
            notes=progress.notes,
            mood_rating=progress.mood_rating
        )
        
        # Calculate completion rate
        completion_rate = min(len(progress.task_ids) / 2.0, 1.0)  # Assuming 2 tasks per day
        
        response_data = {
            "progress": daily_progress.dict(),
            "streak_count": updated_progress.get('streak_days', 0),
            "completion_rate": completion_rate,
            "total_hours": updated_progress.get('total_study_hours', 0),
            "motivational_message": "Great job! Keep up the momentum!"
        }
        
        return APIResponse(
            success=True,
            message="Daily progress updated successfully",
            data=response_data
        )
        
    except Exception as e:
        logger.error(f"Error updating daily progress: {e}")
        raise HTTPException(status_code=500, detail="Failed to update progress")

@router.get("/plan/{plan_id}", response_model=APIResponse)
async def get_study_plan(
    plan_id: str,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Retrieve a specific study plan by ID
    """
    try:
        user_id = current_user.get("uid")
        
        # Get plan from database
        plan = firestore_db.get_study_plan(plan_id)
        
        if not plan:
            raise HTTPException(status_code=404, detail="Study plan not found")
        
        # Verify ownership
        if plan.get("user_id") != user_id:
            raise HTTPException(status_code=403, detail="Access denied to this study plan")
        
        return APIResponse(
            success=True,
            message="Study plan retrieved successfully",
            data=plan
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching study plan: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch study plan")

@router.get("/plans", response_model=APIResponse)
async def get_user_plans(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Get all study plans for the current user
    """
    try:
        user_id = current_user.get("uid")
        
        # Get user's plans from database
        user_plans = firestore_db.get_user_plans(user_id)
        
        # If no plans exist, return empty list
        if not user_plans:
            return APIResponse(
                success=True,
                message="No study plans found for user",
                data=[]
            )
        
        # Format plans for frontend
        formatted_plans = []
        for plan in user_plans:
            # Handle Firestore timestamp conversion
            created_at = plan.get("created_at")
            if hasattr(created_at, 'isoformat'):
                created_at_str = created_at.isoformat()
            elif isinstance(created_at, str):
                created_at_str = created_at
            else:
                created_at_str = datetime.now().isoformat()
            
            formatted_plan = {
                "plan_id": plan.get("plan_id"),
                "exam_name": plan.get("exam_name"),
                "created_at": created_at_str,
                "duration_days": plan.get("total_duration_days") or plan.get("duration_days", 0),
                "progress": plan.get("progress", 0.0),
                "status": plan.get("status", "active"),
                "target_score": plan.get("target_score"),
                "current_level": plan.get("current_level"),
                "study_hours_per_day": plan.get("study_hours_per_day", 0),
                "total_weeks": len(plan.get("weekly_plans", [])) if plan.get("weekly_plans") else 0
            }
            formatted_plans.append(formatted_plan)
        
        return APIResponse(
            success=True,
            message="User plans retrieved successfully",
            data=formatted_plans
        )
        
    except Exception as e:
        logger.error(f"Error fetching user plans: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch user plans")

@router.get("/progress", response_model=APIResponse)
async def get_user_progress(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Get user progress statistics
    """
    try:
        user_id = current_user.get("uid")
        
        # Get user progress from database
        progress = firestore_db.get_user_progress(user_id)
        
        # Get user plans to calculate additional stats
        user_plans = firestore_db.get_user_plans(user_id)
        active_plans = [p for p in user_plans if p.get('status') == 'active']
        
        # Format response data
        progress_data = {
            'streak_days': progress.get('streak_days', 0),
            'total_study_hours': progress.get('total_study_hours', 0),
            'plans_completed': progress.get('plans_completed', 0),
            'active_plans': len(active_plans),
            'total_plans': len(user_plans),
            'last_activity': progress.get('last_activity'),
            'weekly_hours': min(progress.get('total_study_hours', 0), 40),  # Cap for display
            'average_daily_hours': round(progress.get('total_study_hours', 0) / max(progress.get('streak_days', 1), 1), 1)
        }
        
        return APIResponse(
            success=True,
            message="User progress retrieved successfully",
            data=progress_data
        )
        
    except Exception as e:
        logger.error(f"Error fetching user progress: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch user progress")

@router.post("/generate-sample-data", response_model=APIResponse)
async def generate_sample_data(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Generate sample study plan and data for testing
    """
    try:
        user_id = current_user.get("uid")
        
        # Create sample study plan
        from datetime import timedelta
        
        plan_data = {
            'plan_id': f'sample-plan-{user_id[:8]}',
            'user_id': user_id,
            'exam_name': 'Python Programming Certification',
            'exam_date': datetime.now() + timedelta(days=60),
            'total_duration_days': 60,
            'duration_days': 60,  # Add this field for frontend compatibility
            'current_day': 15,
            'status': 'active',
            'subjects': [
                {
                    'name': 'Python Basics',
                    'weight': 0.3,
                    'topics': ['Variables', 'Data Types', 'Functions'],
                    'progress': 0.8
                },
                {
                    'name': 'Object-Oriented Programming',
                    'weight': 0.4,
                    'topics': ['Classes', 'Inheritance', 'Polymorphism'],
                    'progress': 0.5
                },
                {
                    'name': 'Web Development',
                    'weight': 0.3,
                    'topics': ['Flask', 'Django', 'APIs'],
                    'progress': 0.2
                }
            ],
            'daily_schedule': [
                {
                    'day': 1,
                    'subjects': ['Python Basics'],
                    'hours': 3,
                    'completed': True
                },
                {
                    'day': 2,
                    'subjects': ['Python Basics', 'OOP'],
                    'hours': 4,
                    'completed': True
                }
            ],
            'created_at': datetime.now(),
            'updated_at': datetime.now()
        }
        
        # Store the plan
        stored_plan = firestore_db.create_study_plan(plan_data)
        
        # Update user progress
        progress_data = {
            'streak_days': 7,
            'total_study_hours': 45,
            'average_daily_hours': 3,
            'weekly_hours': 21,
            'last_activity': datetime.now()
        }
        firestore_db.update_user_progress(user_id, progress_data)
        
        return APIResponse(
            success=True,
            message="Sample data generated successfully",
            data={
                "plan_created": bool(stored_plan),
                "plan_id": plan_data['plan_id']
            }
        )
        
    except Exception as e:
        logger.error(f"Error generating sample data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate sample data: {str(e)}")

@router.delete("/plan/{plan_id}", response_model=APIResponse)
async def delete_study_plan(
    plan_id: str,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Delete a study plan
    """
    try:
        user_id = current_user.get("uid")
        
        # Check if plan exists and belongs to user
        plan = firestore_db.get_study_plan(plan_id)
        if not plan:
            raise HTTPException(status_code=404, detail="Study plan not found")
        
        if plan.get('user_id') != user_id:
            raise HTTPException(status_code=403, detail="Not authorized to delete this plan")
        
        # Delete the plan
        success = firestore_db.delete_study_plan(plan_id)
        if not success:
            raise HTTPException(status_code=500, detail="Failed to delete study plan")
        
        return APIResponse(
            success=True,
            message="Study plan deleted successfully",
            data={"plan_id": plan_id}
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting study plan: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete study plan")

@router.put("/plan/{plan_id}", response_model=APIResponse)
async def update_study_plan(
    plan_id: str,
    plan_update: StudyPlanRequest,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Update a study plan
    """
    try:
        user_id = current_user.get("uid")
        
        # Check if plan exists and belongs to user
        existing_plan = firestore_db.get_study_plan(plan_id)
        if not existing_plan:
            raise HTTPException(status_code=404, detail="Study plan not found")
        
        if existing_plan.get('user_id') != user_id:
            raise HTTPException(status_code=403, detail="Not authorized to update this plan")
        
        # Generate updated plan
        updated_plan = await plan_engine.create_study_plan(
            user_id=user_id,
            exam_name=plan_update.exam_name,
            duration_days=plan_update.duration_days,
            target_score=plan_update.target_score,
            current_level=plan_update.current_level,
            syllabus=plan_update.syllabus,
            study_hours_per_day=plan_update.study_hours_per_day,
            preferred_subjects=plan_update.preferred_subjects
        )
        
        # Update the plan in database
        updated_plan_data = updated_plan.dict()
        updated_plan_data['plan_id'] = plan_id  # Keep the same ID
        success = firestore_db.update_study_plan(plan_id, updated_plan_data)
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update study plan")
        
        return APIResponse(
            success=True,
            message="Study plan updated successfully",
            data=updated_plan_data
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating study plan: {e}")
        raise HTTPException(status_code=500, detail="Failed to update study plan")

@router.get("/test-connection", response_model=APIResponse)
async def test_firestore_connection(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Test Firestore connection and return basic info
    """
    try:
        user_id = current_user.get("uid")
        
        # Test basic Firestore operations
        stats = firestore_db.get_statistics()
        
        return APIResponse(
            success=True,
            message="Firestore connection successful",
            data={
                "user_id": user_id,
                "stats": stats,
                "timestamp": datetime.now().isoformat()
            }
        )
        
    except Exception as e:
        logger.error(f"Error testing Firestore connection: {e}")
        raise HTTPException(status_code=500, detail=f"Firestore connection failed: {str(e)}")
