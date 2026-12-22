#!/usr/bin/env bash
# bash scripts/publicar.sh "mensagem": confere tudo e envia; o site atualiza sozinho
set -e
npx tsc --noEmit & a=$!; npx vitest run --silent > .teste.log 2>&1 & b=$!
wait $a; wait $b || { grep -E 'FAIL|Error|\+ ' .teste.log | head -20; exit 1; }
npm run build > .teste.log 2>&1 || { tail -20 .teste.log; exit 1; }
if grep -rqE 'generativelanguage|__minecraft' dist; then echo 'A versão pública levou algo que é só local.'; exit 1; fi
git add -A && git commit -qm "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git push -q && git log --oneline | head -1
