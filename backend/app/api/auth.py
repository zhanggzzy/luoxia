from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.auth import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])
auth_service = AuthService()


class SmsSendRequest(BaseModel):
    phone: str = Field(min_length=1)


class SmsLoginRequest(BaseModel):
    phone: str = Field(min_length=1)
    code: str = Field(min_length=1)


@router.post("/sms/send")
def send_sms(payload: SmsSendRequest) -> dict:
    return auth_service.send_sms(payload.phone)


@router.post("/sms/login")
def login_sms(payload: SmsLoginRequest) -> dict:
    result = auth_service.login_sms(payload.phone, payload.code)
    return {
        "access_token": result.access_token,
        "token_type": result.token_type,
        "user": {"phone": result.phone},
    }
