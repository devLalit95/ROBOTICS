import hmac
from fastapi import Depends, Header, HTTPException, status
from app.config import Settings, get_settings


def verify_service_token(
    x_service_token: str | None = Header(default=None, alias="X-Service-Token"),
    settings: Settings = Depends(get_settings),
) -> None:
    if not x_service_token or not hmac.compare_digest(x_service_token, settings.ai_service_token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing service token.",
        )
