#!/usr/bin/env bash
# Builds the site and publishes it to S3 + CloudFront. GitHub Actions runs it on every merge to main
# (credentials from OIDC); by hand it is the fallback and uses the admin profile (montania).
# None of these values are secrets; they are the outputs of the composytex-frio-* stacks.
set -euo pipefail

SITE_BUCKET=${SITE_BUCKET:-composytex-frio-site-sitebucket-uifh5cwluqyo}
DISTRIBUTION_ID=${DISTRIBUTION_ID:-E110LRDNJVKAMH}
export VITE_API_URL=${VITE_API_URL:-https://1n413k7xr4.execute-api.us-east-1.amazonaws.com}
export AWS_REGION=us-east-1
export AWS_PAGER=""
if [[ -z "${CI:-}" ]]; then
  export AWS_PROFILE=${FRIO_ADMIN_PROFILE:-montania}
fi
cd "$(dirname "$0")"

npm run build
DEST="s3://$SITE_BUCKET"

# 1. Hashed assets first, cached for a year: the new HTML never points at files that aren't there yet.
aws s3 sync dist/assets "$DEST/assets" --cache-control "public, max-age=31536000, immutable"
# 2. Other static files (favicons, OG image, robots.txt, sitemap.xml): one day.
aws s3 sync dist "$DEST" --exclude "assets/*" --exclude "*.html" --exclude "csp-script-hashes.txt" \
  --cache-control "public, max-age=86400"
# 3. HTML last, always revalidated.
aws s3 sync dist "$DEST" --exclude "*" --include "*.html" --cache-control "no-cache"
# 4. Remove what the new build no longer has (old hashed assets).
aws s3 sync dist "$DEST" --delete --exclude "csp-script-hashes.txt"

id=$(aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" \
  --query Invalidation.Id --output text)
echo "Invalidation $id requested; waiting for it to finish..."
aws cloudfront wait invalidation-completed --distribution-id "$DISTRIBUTION_ID" --id "$id"
echo "Published https://frio.composytex.com"
