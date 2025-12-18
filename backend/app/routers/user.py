from fastapi import APIRouter, Depends, Request, HTTPException
from app.models.schemas import UserInfo, APIResponse
from app.utils.firebase import get_current_user
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/user", tags=["User Management"])

@router.get("/profile", response_model=APIResponse)
async def get_user_profile(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Get current user's profile information
    """
    try:
        user_info = UserInfo(
            uid=current_user.get("uid"),
            email=current_user.get("email"),
            name=current_user.get("name", current_user.get("email", "").split("@")[0])
        )
        
        return APIResponse(
            success=True,
            message="User profile retrieved successfully",
            data=user_info.dict()
        )
        
    except Exception as e:
        logger.error(f"Error fetching user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch user profile")

@router.post("/validate-token", response_model=APIResponse)
async def validate_firebase_token(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    """
    Validate Firebase token and return user info
    """
    try:
        return APIResponse(
            success=True,
            message="Token is valid",
            data={
                "uid": current_user.get("uid"),
                "email": current_user.get("email"),
                "email_verified": current_user.get("email_verified", False)
            }
        )
        
    except Exception as e:
        logger.error(f"Error validating token: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")
