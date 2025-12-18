#!/usr/bin/env python3
"""
Script to create sample data for testing the Study Planner app
"""

import asyncio
import sys
import os
from datetime import datetime, timedelta

# Add the backend directory to the Python path
sys.path.append(os.path.dirname(__file__))

from app.services.firestore_database import FirestoreDatabase
from app.utils.firebase import initialize_firebase

def create_sample_study_plan(db: FirestoreDatabase, user_id: str):
    """Create a sample study plan"""
    
    plan_data = {
        'plan_id': 'sample-plan-001',
        'user_id': user_id,
        'exam_name': 'Python Programming Certification',
        'exam_date': datetime.now() + timedelta(days=60),
        'total_duration_days': 60,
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
    
    success = db.create_study_plan(plan_data)
    print(f"Sample plan created: {success}")
    return success

def create_sample_chat_message(db: FirestoreDatabase, user_id: str):
    """Create a sample chat message"""
    
    message_data = {
        'user_id': user_id,
        'user_message': 'What are the best study techniques for programming?',
        'assistant_message': 'Here are some effective study techniques for programming:\n\n1. **Practice coding daily** - Consistency is key\n2. **Build projects** - Apply what you learn\n3. **Read documentation** - Understand the tools\n4. **Join coding communities** - Learn from others\n5. **Take breaks** - Avoid burnout',
        'timestamp': datetime.now()
    }
    
    success = db.add_chat_message(user_id, message_data['user_message'], message_data['assistant_message'])
    print(f"Sample chat message created: {success}")
    return success

async def main():
    """Main function to create sample data"""
    
    # Initialize Firebase
    initialize_firebase()
    
    # Initialize database
    db = FirestoreDatabase()
    
    # Test user ID (replace with a real user ID from your Firebase Auth)
    test_user_id = "test-user-12345"
    
    print(f"Creating sample data for user: {test_user_id}")
    
    # Create user profile
    user_data = {
        'email': 'test@example.com',
        'display_name': 'Test User',
        'preferences': {
            'study_hours_per_day': 4,
            'difficulty_level': 'intermediate',
            'subjects': ['programming', 'web development']
        }
    }
    
    user_result = db.create_user(test_user_id, user_data)
    print(f"User profile created: {user_result}")
    
    # Create sample study plan
    create_sample_study_plan(db, test_user_id)
    
    # Create sample chat message
    create_sample_chat_message(db, test_user_id)
    
    # Test retrieving data
    print("\n--- Testing data retrieval ---")
    
    plans = db.get_user_plans(test_user_id)
    print(f"Retrieved {len(plans)} plans")
    
    progress = db.get_user_progress(test_user_id)
    print(f"User progress: {progress}")
    
    chat_history = db.get_chat_history(test_user_id)
    print(f"Retrieved {len(chat_history)} chat messages")
    
    print("\nSample data creation completed!")

if __name__ == "__main__":
    asyncio.run(main())
