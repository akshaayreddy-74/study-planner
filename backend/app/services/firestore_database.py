"""
Firestore database service for the Study Planner
"""

import uuid
from datetime import datetime, date
from typing import Dict, List, Optional, Any
import logging
from firebase_admin import firestore
from app.models.schemas import StudyPlan

logger = logging.getLogger(__name__)

class FirestoreDatabase:
    def __init__(self):
        self._db = None
    
    @property
    def db(self):
        """Lazy initialization of Firestore client"""
        if self._db is None:
            self._db = firestore.client()
        return self._db
    
    # User operations
    def create_user(self, user_id: str, user_data: Dict) -> Dict:
        """Create or update user profile"""
        try:
            user_doc = {
                **user_data,
                'created_at': firestore.SERVER_TIMESTAMP,
                'updated_at': firestore.SERVER_TIMESTAMP
            }
            
            self.db.collection('users').document(user_id).set(user_doc, merge=True)
            
            # Initialize user progress if not exists
            progress_ref = self.db.collection('user_progress').document(user_id)
            if not progress_ref.get().exists:
                progress_ref.set({
                    'user_id': user_id,
                    'streak_days': 0,
                    'total_study_hours': 0,
                    'plans_completed': 0,
                    'last_activity': None,
                    'created_at': firestore.SERVER_TIMESTAMP
                })
            
            # Convert server timestamp to datetime for return
            user_doc['created_at'] = datetime.now()
            user_doc['updated_at'] = datetime.now()
            return user_doc
            
        except Exception as e:
            logger.error(f"Error creating user {user_id}: {e}")
            raise
    
    def get_user(self, user_id: str) -> Optional[Dict]:
        """Get user by ID"""
        try:
            doc = self.db.collection('users').document(user_id).get()
            if doc.exists:
                return doc.to_dict()
            return None
        except Exception as e:
            logger.error(f"Error getting user {user_id}: {e}")
            return None
    
    def update_user(self, user_id: str, updates: Dict) -> Optional[Dict]:
        """Update user data"""
        try:
            updates['updated_at'] = firestore.SERVER_TIMESTAMP
            
            self.db.collection('users').document(user_id).update(updates)
            return self.get_user(user_id)
            
        except Exception as e:
            logger.error(f"Error updating user {user_id}: {e}")
            return None
    
    # Study plan operations
    def create_study_plan(self, plan_data: Dict) -> Dict:
        """Create a new study plan"""
        try:
            plan_id = plan_data.get('plan_id', f"plan_{uuid.uuid4().hex[:12]}")
            
            # Convert StudyPlan object to dict if needed
            if hasattr(plan_data, 'dict'):
                plan_doc = plan_data.dict()
            else:
                plan_doc = dict(plan_data)
            
            # Ensure we have the proper structure
            plan_doc.update({
                'plan_id': plan_id,
                'created_at': firestore.SERVER_TIMESTAMP,
                'updated_at': firestore.SERVER_TIMESTAMP,
                'status': plan_doc.get('status', 'active'),
                'progress': plan_doc.get('progress', 0.0)
            })
            
            # Convert datetime objects to Firestore timestamps
            plan_doc = self._convert_datetime_fields(plan_doc)
            
            # Store in Firestore
            self.db.collection('study_plans').document(plan_id).set(plan_doc)
            
            # Return the stored data with converted timestamps
            stored_doc = self.db.collection('study_plans').document(plan_id).get()
            if stored_doc.exists:
                result = stored_doc.to_dict()
                # Convert Firestore timestamps back to datetime for return
                if 'created_at' in result and hasattr(result['created_at'], 'timestamp'):
                    result['created_at'] = datetime.fromtimestamp(result['created_at'].timestamp())
                if 'updated_at' in result and hasattr(result['updated_at'], 'timestamp'):
                    result['updated_at'] = datetime.fromtimestamp(result['updated_at'].timestamp())
                return result
            else:
                # Fallback return
                plan_doc['created_at'] = datetime.now()
                plan_doc['updated_at'] = datetime.now()
                return plan_doc
            
        except Exception as e:
            logger.error(f"Error creating study plan: {e}")
            raise
    
    def get_study_plan(self, plan_id: str) -> Optional[Dict]:
        """Get study plan by ID"""
        try:
            doc = self.db.collection('study_plans').document(plan_id).get()
            if doc.exists:
                return doc.to_dict()
            return None
        except Exception as e:
            logger.error(f"Error getting study plan {plan_id}: {e}")
            return None
    
    def get_user_plans(self, user_id: str) -> List[Dict]:
        """Get all study plans for a user"""
        try:
            # Use simple query without ordering to avoid composite index requirement
            query = self.db.collection('study_plans').where('user_id', '==', user_id)
            docs = query.stream()
            
            plans = []
            for doc in docs:
                plan_data = doc.to_dict()
                
                # Convert Firestore timestamps to datetime objects
                if 'created_at' in plan_data and hasattr(plan_data['created_at'], 'timestamp'):
                    plan_data['created_at'] = datetime.fromtimestamp(plan_data['created_at'].timestamp())
                if 'updated_at' in plan_data and hasattr(plan_data['updated_at'], 'timestamp'):
                    plan_data['updated_at'] = datetime.fromtimestamp(plan_data['updated_at'].timestamp())
                
                plans.append(plan_data)
            
            # Sort by created_at in Python instead of Firestore
            plans.sort(key=lambda x: x.get('created_at', datetime.min), reverse=True)
            
            return plans
            
        except Exception as e:
            logger.error(f"Error getting user plans for {user_id}: {e}")
            return []
    
    def update_study_plan(self, plan_id: str, updates: Dict) -> bool:
        """Update study plan"""
        try:
            updates['updated_at'] = firestore.SERVER_TIMESTAMP
            updates = self._convert_datetime_fields(updates)
            
            self.db.collection('study_plans').document(plan_id).update(updates)
            return True
            
        except Exception as e:
            logger.error(f"Error updating study plan {plan_id}: {e}")
            return False
    
    def delete_study_plan(self, plan_id: str) -> bool:
        """Delete study plan"""
        try:
            self.db.collection('study_plans').document(plan_id).delete()
            return True
        except Exception as e:
            logger.error(f"Error deleting study plan {plan_id}: {e}")
            return False
    
    # Progress operations
    def update_user_progress(self, user_id: str, progress_data: Dict) -> Dict:
        """Update user progress"""
        try:
            progress_data['last_activity'] = firestore.SERVER_TIMESTAMP
            
            self.db.collection('user_progress').document(user_id).set(progress_data, merge=True)
            return self.get_user_progress(user_id)
            
        except Exception as e:
            logger.error(f"Error updating user progress {user_id}: {e}")
            return self.get_user_progress(user_id)
    
    def get_user_progress(self, user_id: str) -> Dict:
        """Get user progress"""
        try:
            doc = self.db.collection('user_progress').document(user_id).get()
            if doc.exists:
                return doc.to_dict()
            
            # Return default progress if not found
            return {
                'user_id': user_id,
                'streak_days': 0,
                'total_study_hours': 0,
                'plans_completed': 0,
                'last_activity': None
            }
            
        except Exception as e:
            logger.error(f"Error getting user progress {user_id}: {e}")
            return {
                'user_id': user_id,
                'streak_days': 0,
                'total_study_hours': 0,
                'plans_completed': 0,
                'last_activity': None
            }
    
    # Chat operations
    def add_chat_message(self, user_id: str, message: Dict) -> None:
        """Add a chat message to user's session"""
        try:
            message_doc = {
                'user_id': user_id,
                'timestamp': firestore.SERVER_TIMESTAMP,
                **message
            }
            
            self.db.collection('chat_sessions').add(message_doc)
            
            # Keep only last 100 messages per user
            # Use simple query without ordering to avoid composite index requirement
            query = self.db.collection('chat_sessions').where('user_id', '==', user_id)
            docs = list(query.stream())
            
            # Sort by timestamp in Python and delete old messages
            if len(docs) > 100:
                # Convert to list with timestamps
                docs_with_time = []
                for doc in docs:
                    data = doc.to_dict()
                    timestamp = data.get('timestamp', datetime.min)
                    docs_with_time.append((doc, timestamp))
                
                # Sort by timestamp descending
                docs_with_time.sort(key=lambda x: x[1], reverse=True)
                
                # Delete messages beyond the 100 most recent
                batch = self.db.batch()
                for doc, _ in docs_with_time[100:]:
                    batch.delete(doc.reference)
                batch.commit()
            
        except Exception as e:
            logger.error(f"Error adding chat message for {user_id}: {e}")
    
    def get_chat_history(self, user_id: str, limit: int = 20) -> List[Dict]:
        """Get recent chat history for user"""
        try:
            # Use simple query without ordering to avoid composite index requirement
            query = self.db.collection('chat_sessions').where('user_id', '==', user_id)
            docs = query.stream()
            
            messages = []
            for doc in docs:
                message_data = doc.to_dict()
                messages.append(message_data)
            
            # Sort by timestamp in Python instead of Firestore
            messages.sort(key=lambda x: x.get('timestamp', datetime.min), reverse=True)
            
            # Apply limit after sorting
            messages = messages[:limit]
            
            # Reverse to get chronological order
            return list(reversed(messages))
            
        except Exception as e:
            logger.error(f"Error getting chat history for {user_id}: {e}")
            return []
    
    # Utility methods
    def get_statistics(self) -> Dict:
        """Get database statistics"""
        try:
            total_users = len(list(self.db.collection('users').stream()))
            total_plans = len(list(self.db.collection('study_plans').stream()))
            active_plans = len(list(self.db.collection('study_plans').where('status', '==', 'active').stream()))
            
            # Get unique chat users
            chat_users = set()
            for doc in self.db.collection('chat_sessions').stream():
                chat_users.add(doc.to_dict().get('user_id'))
            
            return {
                'total_users': total_users,
                'total_plans': total_plans,
                'active_plans': active_plans,
                'total_chat_sessions': len(chat_users)
            }
            
        except Exception as e:
            logger.error(f"Error getting statistics: {e}")
            return {
                'total_users': 0,
                'total_plans': 0,
                'active_plans': 0,
                'total_chat_sessions': 0
            }
    
    def generate_sample_data(self, user_id: str) -> None:
        """Generate sample data for testing"""
        try:
            # Sample study plans
            sample_plans = [
                {
                    'plan_id': f"plan_{uuid.uuid4().hex[:12]}",
                    'user_id': user_id,
                    'exam_name': "Python Programming Certification",
                    'duration_days': 30,
                    'target_score': "90%",
                    'current_level': "Beginner",
                    'syllabus': "Basic syntax, data structures, OOP, web development",
                    'study_hours_per_day': 3,
                    'preferred_subjects': ["Programming", "Python"],
                    'daily_schedule': [
                        {
                            'day': 1,
                            'topics': ["Python Basics", "Variables and Data Types"],
                            'hours': 3,
                            'tasks': ["Read Chapter 1", "Complete exercises 1-10"]
                        }
                    ],
                    'progress': 0.25,
                    'status': 'active',
                    'created_at': firestore.SERVER_TIMESTAMP,
                    'updated_at': firestore.SERVER_TIMESTAMP
                },
                {
                    'plan_id': f"plan_{uuid.uuid4().hex[:12]}",
                    'user_id': user_id,
                    'exam_name': "Data Science Fundamentals",
                    'duration_days': 45,
                    'target_score': "85%",
                    'current_level': "Intermediate",
                    'syllabus': "Statistics, Machine Learning, Data Visualization",
                    'study_hours_per_day': 2.5,
                    'preferred_subjects': ["Mathematics", "Statistics", "Programming"],
                    'daily_schedule': [
                        {
                            'day': 1,
                            'topics': ["Statistics Basics", "Descriptive Statistics"],
                            'hours': 2.5,
                            'tasks': ["Read Statistics Chapter", "Practice problems"]
                        }
                    ],
                    'progress': 0.15,
                    'status': 'active',
                    'created_at': firestore.SERVER_TIMESTAMP,
                    'updated_at': firestore.SERVER_TIMESTAMP
                }
            ]
            
            # Insert sample plans
            for plan in sample_plans:
                self.db.collection('study_plans').document(plan['plan_id']).set(plan)
            
            # Sample progress data
            sample_progress = {
                'user_id': user_id,
                'streak_days': 7,
                'total_study_hours': 25.5,
                'plans_completed': 1,
                'last_activity': firestore.SERVER_TIMESTAMP,
                'created_at': firestore.SERVER_TIMESTAMP
            }
            
            self.db.collection('user_progress').document(user_id).set(sample_progress, merge=True)
            
            # Sample chat messages
            sample_messages = [
                {
                    'user_id': user_id,
                    'type': 'ai',
                    'content': "Hello! I'm your AI study assistant. How can I help you today?",
                    'timestamp': firestore.SERVER_TIMESTAMP
                },
                {
                    'user_id': user_id,
                    'type': 'user',
                    'content': "How can I stay motivated while studying?",
                    'timestamp': firestore.SERVER_TIMESTAMP
                },
                {
                    'user_id': user_id,
                    'type': 'ai',
                    'content': "Great question! Here are some effective strategies to stay motivated: 1) Set clear, achievable goals, 2) Break study sessions into manageable chunks, 3) Reward yourself for completing tasks, 4) Track your progress visually, 5) Study with others for accountability.",
                    'timestamp': firestore.SERVER_TIMESTAMP
                }
            ]
            
            for message in sample_messages:
                self.db.collection('chat_sessions').add(message)
            
            logger.info(f"Sample data generated successfully for user {user_id}")
            
        except Exception as e:
            logger.error(f"Error generating sample data: {e}")
            raise
    
    def _convert_datetime_fields(self, data: Dict) -> Dict:
        """Convert datetime objects to Firestore timestamps"""
        converted = {}
        for key, value in data.items():
            if isinstance(value, datetime):
                converted[key] = value
            elif isinstance(value, date):
                converted[key] = datetime.combine(value, datetime.min.time())
            elif isinstance(value, dict):
                converted[key] = self._convert_datetime_fields(value)
            elif isinstance(value, list):
                converted[key] = [self._convert_datetime_fields(item) if isinstance(item, dict) else item for item in value]
            else:
                converted[key] = value
        return converted

# Global database instance
firestore_db = FirestoreDatabase()
