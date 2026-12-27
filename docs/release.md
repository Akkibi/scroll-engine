# Release and consumers

Projects install the engine from GitHub by tag (`"@akkibi/scroll": "github:Akkibi/scroll-engine#vX.Y.Z"`), so `dist/` is committed: a git install runs no build.

## Releasing
1. Edit `src/`, then `yarn build` (`tsc`: `dist/*.js` + `.d.ts` + maps) and commit `src/` and `dist/` together.
2. Bump `version` in `package.json`, commit, tag `vX.Y.Z`, push with `--tags`.
3. In each consumer: change the tag in its `package.json`, `yarn install`, type-check, commit, push.

Imports inside `src/` use `.js` extensions (NodeNext), so the emitted ESM resolves in Node, Vite and webpack (Next.js) without a bundler alias.

## Exports
`.` (`createScroll`, `isNotch`, `defaultSettings`, types), `./fling`, `./wheel`, `./settings`, `./track`, `./pin`, `./strip`.

## Consumers
Listed in the private brain page (`projects/scroll.md`, Related), not here.
