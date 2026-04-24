from dataclasses import dataclass
from uuid import uuid4

from fastapi import HTTPException, status


@dataclass
class SmsLoginResult:
    access_token: str
    token_type: str
    phone: str


class AuthService:
    def send_sms(self, phone: str) -> dict:
        return {"sent": True, "mock_code": "123456"}

    def login_sms(self, phone: str, code: str) -> SmsLoginResult:
        if code != "123456":
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=[
                    {
                        "loc": ["body", "code"],
                        "msg": "invalid sms code",
                        "type": "value_error.invalid_sms_code",
                    }
                ],
            )
        return SmsLoginResult(
            access_token=f"dev-token-{uuid4().hex}",
            token_type="bearer",
            phone=phone,
        )
