"""Dependency factory shared by the three independently deployed domain APIs."""

from collections.abc import Awaitable, Callable
from typing import Literal

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ValidationError

AccessTier = Literal["none", "demo", "trial", "paid"]
ADMIN_ROLES = frozenset({"admin", "owner", "org_admin", "tenant_admin"})
security = HTTPBearer(auto_error=False)


class AppAccess(BaseModel):
    user_id: str
    account_id: str
    email: str
    full_name: str
    organization_name: str
    role: str
    app_id: str
    is_demo: bool
    has_access: bool
    tier: AccessTier
    subscription_status: str
    subscription_plan: str


def require_app_access(
    base_url: str, app_id: str, *, aliases: frozenset[str] = frozenset(),
    tiers: frozenset[str] = frozenset({"trial", "paid"}),
) -> Callable[..., Awaitable[AppAccess]]:
    expected_apps = aliases | {app_id}

    async def authorize(
        credentials: HTTPAuthorizationCredentials | None = Depends(security),
    ) -> AppAccess:
        if not credentials:
            raise HTTPException(status_code=401, detail="Sign in required.", headers={"WWW-Authenticate": "Bearer"})
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(
                    f"{base_url.rstrip('/')}/api/v1/access/me",
                    headers={"Authorization": f"Bearer {credentials.credentials}", "X-App-ID": app_id},
                )
        except httpx.HTTPError as error:
            raise HTTPException(status_code=503, detail="Unable to reach CommonSaaS.") from error
        if response.status_code == 401:
            raise HTTPException(status_code=401, detail="Invalid or expired session.", headers={"WWW-Authenticate": "Bearer"})
        if response.status_code == 403:
            raise HTTPException(status_code=403, detail="Organization membership is inactive.")
        if response.status_code != 200:
            raise HTTPException(status_code=503, detail="CommonSaaS access verification is unavailable.")
        try:
            access = AppAccess.model_validate_json(response.content)
        except ValidationError as error:
            raise HTTPException(status_code=503, detail="Invalid CommonSaaS access response.") from error
        if (
            access.app_id not in expected_apps or not access.has_access or access.tier not in tiers
            or access.is_demo != (access.tier == "demo")
        ):
            raise HTTPException(status_code=403, detail="This operation requires a different app access tier.")
        return access

    return authorize
