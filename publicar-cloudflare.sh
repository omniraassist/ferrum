#!/bin/sh
# Publica en Cloudflare Pages lo que hay en main (sin pruebas ni SQL). Necesita wrangler en ~/.gymclub-cf con sesión iniciada.
set -e
D=$(mktemp -d)
git -C "$(dirname "$0")" archive HEAD | tar -x -C "$D"
rm -rf "$D/pruebas" "$D/herramientas" "$D/.github" "$D"/package*.json "$D"/supabase*.sql "$D/README.md" "$D/.gitignore" "$D/publicar-cloudflare.sh"
WRANGLER_HIDE_BANNER=true ~/.gymclub-cf/node_modules/.bin/wrangler pages deploy "$D" --project-name gymclub --branch main --commit-dirty=true
rm -rf "$D"
