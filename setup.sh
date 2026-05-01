#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"
APP_URL="http://localhost:3000"

echo "==> Decision OS — one-command setup"

if [ ! -f .env ]; then
  cp .env.example .env
  echo "    Created .env from .env.example"
  echo "    ⚠  Edit .env and set ANTHROPIC_API_KEY for real LLM analysis"
  echo "       (Demo mode works without it: visit $APP_URL/api/decisions/demo)"
fi

if [ ! -d node_modules ]; then
  echo "==> Installing dependencies..."
  npm install --silent
fi

if [ ! -f prisma/dev.db ]; then
  echo "==> Running database migration..."
  npx prisma migrate dev --name init > /dev/null 2>&1
fi

echo "==> Starting dev server at $APP_URL"
npm run dev
