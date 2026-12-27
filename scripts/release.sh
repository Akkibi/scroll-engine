#!/usr/bin/env bash
# Release the engine and bump it in every consumer listed in consumers.local. See docs/release.md.
set -euo pipefail

usage() { echo "usage: yarn release [patch|minor|major|X.Y.Z] [--dry] [--no-push]" >&2; exit 1; }
bump=patch dry=0 push=1
for a in "$@"; do
  case $a in
    --dry) dry=1 ;;
    --no-push) push=0 ;;
    patch|minor|major|[0-9]*.[0-9]*.[0-9]*) bump=$a ;;
    *) usage ;;
  esac
done

root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
repo=Akkibi/scroll-engine
name=$(node -p "require('./package.json').name")
current=$(node -p "require('./package.json').version")
next=$(node -e '
  const [c, b] = process.argv.slice(1); const [M, m, p] = c.split(".").map(Number)
  console.log(b === "major" ? `${M + 1}.0.0` : b === "minor" ? `${M}.${m + 1}.0` : b === "patch" ? `${M}.${m}.${p + 1}` : b)
' "$current" "$bump")
tag=v$next
step() { printf '\n\033[1m== %s\033[0m\n' "$*"; }

step "$name $current -> $next"
[[ $(git branch --show-current) == main ]] || { echo "not on main" >&2; exit 1; }
if [[ -n $(git status --porcelain -- . ':!src' ':!dist') ]]; then
  echo "uncommitted changes outside src/ and dist/:" >&2; git status --short -- . ':!src' ':!dist' >&2; exit 1
fi
git rev-parse -q --verify "refs/tags/$tag" >/dev/null && { echo "tag $tag already exists" >&2; exit 1; }

step "type-check + build"
yarn -s type-check
rm -rf dist
yarn -s build

consumers=()
if [[ -f consumers.local ]]; then
  while IFS= read -r line; do
    line=${line%%#*}; line=$(echo "$line" | xargs)
    [[ -n $line ]] && consumers+=("${line/#\~/$HOME}")
  done < consumers.local
fi

if (( dry )); then
  step "dry run: would commit src/ dist/ package.json, tag $tag, push, then bump:"
  printf '  %s\n' "${consumers[@]:-(no consumers.local)}"
  git status --short -- src dist
  exit 0
fi

step "commit, tag, push $tag"
node -e '
  const fs = require("fs"); const p = JSON.parse(fs.readFileSync("package.json", "utf8"))
  p.version = process.argv[1]; fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n")
' "$next"
git add src dist package.json
git commit -qm "Release $tag"
git tag "$tag"
git push -q origin main "$tag"

ok=() failed=()
for dir in "${consumers[@]}"; do
  step "$dir"
  if ! (
    cd "$dir"
    [[ -f yarn.lock ]] || { echo "no yarn.lock, skipped" >&2; exit 1; }
    git-adopt >/dev/null
    yarn -s add "$name@github:$repo#$tag" >/dev/null 2>&1 || yarn add "$name@github:$repo#$tag"
    if node -e 'process.exit(require("./package.json").scripts?.["type-check"] ? 0 : 1)'; then yarn -s type-check
    else npx tsc --noEmit -p .
    fi
    git add package.json yarn.lock
    git commit -qm "@akkibi/scroll $tag"
    if (( push )); then git push -q; fi
    echo "on $(git branch --show-current): $(git log --oneline -1)"
  ); then failed+=("$dir"); else ok+=("$dir"); fi
done

step "done: $tag"
for d in "${ok[@]}"; do echo "  ok     $d"; done
for d in "${failed[@]}"; do echo "  FAILED $d (nothing committed there after the failing step)"; done
(( ${#failed[@]} == 0 ))
