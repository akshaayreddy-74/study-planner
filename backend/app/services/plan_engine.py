import json
import uuid
from datetime import datetime, date, timedelta
from typing import List, Dict, Any
from app.models.schemas import StudyPlan, WeeklyPlan, DailyTask
from app.services.gemini_service import gemini_service
from app.services.firestore_database import firestore_db
import logging

logger = logging.getLogger(__name__)

class PlanEngine:
    """
    Core engine for creating and managing study plans
    """
    
    @staticmethod
    def generate_plan_id() -> str:
        """Generate unique plan ID"""
        return f"plan_{uuid.uuid4().hex[:12]}"
    
    @staticmethod
    def generate_task_id() -> str:
        """Generate unique task ID"""
        return f"task_{uuid.uuid4().hex[:8]}"
    
    async def create_study_plan(self, 
                              user_id: str,
                              exam_name: str, 
                              duration_days: int,
                              target_score: str = None,
                              current_level: str = None,
                              syllabus: str = None,
                              study_hours_per_day: int = 4,
                              preferred_subjects: List[str] = None) -> StudyPlan:
        """
        Create a comprehensive study plan using AI assistance
        """
        try:
            # Generate AI-powered study plan content
            ai_plan = await gemini_service.generate_study_plan(
                exam_name=exam_name,
                duration_days=duration_days,
                target_score=target_score,
                current_level=current_level,
                syllabus=syllabus,
                study_hours_per_day=study_hours_per_day,
                preferred_subjects=preferred_subjects
            )
            
            # Parse and structure the AI response
            structured_plan = self._parse_ai_plan(ai_plan, duration_days, study_hours_per_day)
            
            # Create the study plan object
            plan = StudyPlan(
                plan_id=self.generate_plan_id(),
                user_id=user_id,
                exam_name=exam_name,
                created_at=datetime.now(),
                total_duration_days=duration_days,
                target_score=target_score,
                weekly_plans=structured_plan["weekly_plans"],
                milestones=structured_plan["milestones"],
                tips=structured_plan["tips"]
            )
            
            return plan
            
        except Exception as e:
            logger.error(f"Error creating study plan: {e}")
            # Fallback to template-based plan
            return self._create_template_plan(
                user_id, exam_name, duration_days, target_score, study_hours_per_day
            )
    
    def _parse_ai_plan(self, ai_response: str, duration_days: int, daily_hours: int) -> Dict[str, Any]:
        """
        Parse AI-generated plan into structured format
        """
        # This is a simplified parser - in production, you might want more sophisticated parsing
        weekly_plans = []
        milestones = []
        tips = []
        
        # Calculate number of weeks
        num_weeks = (duration_days + 6) // 7
        
        # Create weekly plans (template structure)
        start_date = date.today()
        
        for week_num in range(1, num_weeks + 1):
            week_start = start_date + timedelta(days=(week_num - 1) * 7)
            week_end = min(week_start + timedelta(days=6), start_date + timedelta(days=duration_days - 1))
            
            # Generate daily tasks for the week
            daily_tasks = self._generate_weekly_tasks(week_num, daily_hours, num_weeks)
            
            weekly_plan = WeeklyPlan(
                week_number=week_num,
                start_date=week_start,
                end_date=week_end,
                focus_areas=self._get_weekly_focus_areas(week_num, num_weeks),
                daily_tasks=daily_tasks,
                weekly_goal=f"Week {week_num} objectives and skill building"
            )
            weekly_plans.append(weekly_plan)
        
        # Extract tips and milestones from AI response (simplified)
        tips = [
            "Review previous day's material before starting new topics",
            "Take regular breaks using the Pomodoro technique",
            "Practice active recall and spaced repetition",
            "Join study groups or find a study partner",
            "Take practice tests weekly to track progress"
        ]
        
        milestones = [
            f"Week {num_weeks//4}: Complete foundation topics",
            f"Week {num_weeks//2}: Finish core syllabus",
            f"Week {3*num_weeks//4}: Begin intensive revision",
            f"Week {num_weeks}: Final preparation and mock tests"
        ]
        
        return {
            "weekly_plans": weekly_plans,
            "milestones": milestones,
            "tips": tips
        }
    
    def _generate_weekly_tasks(self, week_num: int, daily_hours: int, total_weeks: int) -> Dict[str, List[DailyTask]]:
        """
        Generate tasks for each day of the week
        """
        days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        daily_tasks = {}
        
        for day in days:
            tasks = []
            
            # Morning session task
            if daily_hours >= 2:
                tasks.append(DailyTask(
                    task_id=self.generate_task_id(),
                    subject="Core Subject",
                    topic=f"Week {week_num} - Morning Focus",
                    description="Deep study session on primary topics",
                    estimated_hours=daily_hours * 0.6,
                    priority="High",
                    resources=["Textbook", "Notes", "Practice problems"]
                ))
            
            # Evening session task
            if daily_hours >= 1:
                tasks.append(DailyTask(
                    task_id=self.generate_task_id(),
                    subject="Review & Practice",
                    topic=f"Week {week_num} - Review Session",
                    description="Revision and practice exercises",
                    estimated_hours=daily_hours * 0.4,
                    priority="Medium",
                    resources=["Previous notes", "Practice tests"]
                ))
            
            daily_tasks[day] = tasks
        
        return daily_tasks
    
    def _get_weekly_focus_areas(self, week_num: int, total_weeks: int) -> List[str]:
        """
        Determine focus areas based on week number and total duration
        """
        if week_num <= total_weeks * 0.3:
            return ["Foundation Building", "Concept Clarity", "Basic Problem Solving"]
        elif week_num <= total_weeks * 0.7:
            return ["Core Topics", "Advanced Concepts", "Regular Practice"]
        else:
            return ["Intensive Revision", "Mock Tests", "Exam Strategy"]
    
    def _create_template_plan(self, user_id: str, exam_name: str, 
                            duration_days: int, target_score: str, daily_hours: int) -> StudyPlan:
        """
        Fallback template-based plan creation
        """
        num_weeks = (duration_days + 6) // 7
        weekly_plans = []
        start_date = date.today()
        
        for week_num in range(1, num_weeks + 1):
            week_start = start_date + timedelta(days=(week_num - 1) * 7)
            week_end = min(week_start + timedelta(days=6), start_date + timedelta(days=duration_days - 1))
            
            daily_tasks = self._generate_weekly_tasks(week_num, daily_hours, num_weeks)
            
            weekly_plan = WeeklyPlan(
                week_number=week_num,
                start_date=week_start,
                end_date=week_end,
                focus_areas=self._get_weekly_focus_areas(week_num, num_weeks),
                daily_tasks=daily_tasks,
                weekly_goal=f"Complete Week {week_num} curriculum objectives"
            )
            weekly_plans.append(weekly_plan)
        
        return StudyPlan(
            plan_id=self.generate_plan_id(),
            user_id=user_id,
            exam_name=exam_name,
            created_at=datetime.now(),
            total_duration_days=duration_days,
            target_score=target_score,
            weekly_plans=weekly_plans,
            milestones=[
                "Foundation Phase Complete",
                "Core Syllabus Covered", 
                "Revision Phase Started",
                "Mock Test Phase"
            ],
            tips=[
                "Consistency is key to success",
                "Regular self-assessment helps track progress",
                "Don't skip difficult topics",
                "Practice time management"
            ]
        )

# Global instance
plan_engine = PlanEngine()
