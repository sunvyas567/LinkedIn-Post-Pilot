#!/bin/sh
set -eu

config=/usr/share/nginx/html/env-config.js
runtime_env=$(jq -anc 'env | with_entries(select(.key | test("^VITE_(APP_ID|APPLICATION_CODE|APP_NAME|DEPLOYMENT_MODE|SIGN_IN_HELP_URL|AUTH_LOGO_URL|AUTH_IMAGE_URL|APP_API_URL|API_BASE_URL|SAAS_API_URL|SAAS_API_BASE_URL|AI_NAVIGATOR_API_BASE_URL|AINAVIGATOR_API_URL|FASTAPI_URL|API_URL|LINKEDIN_PILOT_API_URL|BACKEND_URL|PRESALES_API_URL)$")))')
printf 'window.__ENV__ = %s;\n' "$runtime_env" > "$config"
