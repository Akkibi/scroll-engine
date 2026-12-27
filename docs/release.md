# Release and consumers

Projects install the engine from GitHub by tag (`"@akkibi/scroll": "github:Akkibi/scroll-engine#vX.Y.Z"`), so `dist/` is committed: a git install runs no build.

## Releasing
Edit `src/`, then `yarn release [patch|minor|major|X.Y.Z] [--dry] [--no-push]` (`scripts/release.sh`, default `patch`):
1. Checks: on `main`, nothing uncommitted outside `src/` and `dist/`, tag not taken.
2. `type-check`, then a clean `build` (`tsc`: `dist/*.js` + `.d.ts` + maps). `--dry` stops here and lists what would happen.
3. Sets `version`, commits `src/`, `dist/` and `package.json` as `Release vX.Y.Z`, tags, pushes `main` and the tag.
4. For each consumer in `consumers.local`: `git-adopt`, `yarn add @akkibi/scroll@github:Akkibi/scroll-engine#vX.Y.Z`, the project's `type-check` script (or `tsc --noEmit`), then commits `package.json` + `yarn.lock` on its current branch and pushes (`--no-push` to keep it local). A failing step skips that project's commit, leaves its edited `package.json` / `yarn.lock` for a look, and makes the script exit non-zero; the others still run.

`consumers.local` (gitignored, the repo being public): one project path per line, `~` allowed, `#` comments. Consumers must use yarn.

Imports inside `src/` use `.js` extensions (NodeNext), so the emitted ESM resolves in Node, Vite and webpack (Next.js) without a bundler alias.

## Exports
`.` (`createScroll`, `isNotch`, `defaultSettings`, types), `./fling`, `./wheel`, `./settings`, `./track`, `./pin`, `./strip`.

## Consumers
In `consumers.local` (not committed) and the private brain page (`projects/scroll.md`, Related).
