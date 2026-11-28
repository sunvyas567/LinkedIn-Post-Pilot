import os

from app.suite_access import require_app_access

COMMON_SAAS_URL = os.getenv("SAAS_PLATFORM_URL", os.getenv("SAAS_BASE_URL", "http://127.0.0.1:8000"))
APP_ID = "linkedin_pilot"

verify_user = require_app_access(COMMON_SAAS_URL, APP_ID, tiers=frozenset({"demo", "trial", "paid"}))
require_paid = require_app_access(COMMON_SAAS_URL, APP_ID, tiers=frozenset({"paid"}))
