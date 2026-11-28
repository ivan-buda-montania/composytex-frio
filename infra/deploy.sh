#!/usr/bin/env bash
# Manual infrastructure deploys for frio.composytex.com, with admin credentials: the montania profile, or
# FRIO_ADMIN_PROFILE. A shell-wide AWS_PROFILE is ignored on purpose (it is often the S3-only deploy role).
# Two steps on purpose, so what gets reviewed is exactly what runs:
#   infra/deploy.sh plan  <api|site|github>   create a change set and print what it would change
#   infra/deploy.sh apply <api|site|github>   execute that change set and wait for the stack
# Order the first time: api, then site (its CSP needs the API URL), then github.
set -euo pipefail

ACTION=${1:-}
TARGET=${2:-}
export AWS_PROFILE=${FRIO_ADMIN_PROFILE:-montania}
export AWS_REGION=us-east-1
export AWS_PAGER=""
cd "$(dirname "$0")/.."

# Every resource gets this tag (stack-level tags propagate); the budget filters on it.
TAGS=(Key=Proyecto,Value=composytex-frio)
# Shared SAM artifacts bucket of the account (us-east-1), under its own prefix.
ARTIFACTS_BUCKET=aws-sam-cli-managed-default-samclisourcebucket-6gegboxpojec

case "$TARGET" in
  api) STACK=composytex-frio-api; TEMPLATE=infra/api/template.yaml ;;
  site) STACK=composytex-frio-site; TEMPLATE=infra/site.yaml ;;
  github) STACK=composytex-frio-github; TEMPLATE=infra/github-actions.yaml ;;
  *) echo "usage: infra/deploy.sh <plan|apply> <api|site|github>" >&2; exit 1 ;;
esac
CHANGE_SET=plan

stack_status() {
  aws cloudformation describe-stacks --stack-name "$1" --query 'Stacks[0].StackStatus' --output text 2>/dev/null || echo NONE
}

output() { # output <stack> <key>
  aws cloudformation describe-stacks --stack-name "$1" --query "Stacks[0].Outputs[?OutputKey=='$2'].OutputValue" --output text
}

plan() {
  local params=() template=$TEMPLATE
  if [[ $TARGET == api ]]; then
    npm run --silent build:api
    aws cloudformation package --template-file "$TEMPLATE" --s3-bucket "$ARTIFACTS_BUCKET" \
      --s3-prefix "$STACK" --output-template-file infra/api/.packaged.yaml >/dev/null
    template=infra/api/.packaged.yaml
  fi
  if [[ $TARGET == site ]]; then
    local api_url=${API_ORIGIN:-$(output composytex-frio-api ApiUrl 2>/dev/null || true)}
    [[ -n $api_url && $api_url != None ]] || { echo "Deploy the api stack first (or set API_ORIGIN)." >&2; exit 1; }
    params=(--parameters "ParameterKey=ApiOrigin,ParameterValue=$api_url")
  fi

  local status type=UPDATE
  status=$(stack_status "$STACK")
  [[ $status == NONE || $status == REVIEW_IN_PROGRESS ]] && type=CREATE
  aws cloudformation delete-change-set --stack-name "$STACK" --change-set-name "$CHANGE_SET" 2>/dev/null || true
  aws cloudformation wait change-set-delete-complete --stack-name "$STACK" --change-set-name "$CHANGE_SET" 2>/dev/null || true

  aws cloudformation create-change-set --stack-name "$STACK" --change-set-name "$CHANGE_SET" \
    --change-set-type "$type" --template-body "file://$template" ${params[@]+"${params[@]}"} \
    --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM CAPABILITY_AUTO_EXPAND --tags "${TAGS[@]}" >/dev/null
  if ! aws cloudformation wait change-set-create-complete --stack-name "$STACK" --change-set-name "$CHANGE_SET"; then
    aws cloudformation describe-change-set --stack-name "$STACK" --change-set-name "$CHANGE_SET" \
      --query StatusReason --output text >&2
    exit 1
  fi
  echo "== $STACK ($type) =="
  aws cloudformation describe-change-set --stack-name "$STACK" --change-set-name "$CHANGE_SET" \
    --query 'Changes[].ResourceChange.{Action:Action,Resource:LogicalResourceId,Type:ResourceType,Replace:Replacement}' \
    --output table
  echo "Review, then run: infra/deploy.sh apply $TARGET"
}

apply() {
  aws cloudformation describe-change-set --stack-name "$STACK" --change-set-name "$CHANGE_SET" >/dev/null 2>&1 ||
    { echo "No plan to apply. Run: infra/deploy.sh plan $TARGET" >&2; exit 1; }
  # A stack that only has a pending change set is still in REVIEW_IN_PROGRESS: this apply creates it.
  local wait=stack-update-complete
  [[ $(stack_status "$STACK") == REVIEW_IN_PROGRESS ]] && wait=stack-create-complete
  aws cloudformation execute-change-set --stack-name "$STACK" --change-set-name "$CHANGE_SET"
  aws cloudformation wait "$wait" --stack-name "$STACK"
  aws cloudformation describe-stacks --stack-name "$STACK" --query 'Stacks[0].Outputs' --output table
}

case "$ACTION" in
  plan) plan ;;
  apply) apply ;;
  *) echo "usage: infra/deploy.sh <plan|apply> <api|site|github>" >&2; exit 1 ;;
esac
