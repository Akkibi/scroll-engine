# scroll-engine

`@akkibi/scroll`, the smooth scroll engine shared by Akira's projects, public on GitHub (MIT). Brain page: `~/Documents/PROJETS/brain/projects/scroll.md` (demo site repo: `~/Documents/PROJETS/scroll`).

## Docs
- [docs/engine.md](docs/engine.md): inputs, settings, state, tracker, pin, strip
- [docs/release.md](docs/release.md): build, tag, update the consumers (consumer list in the brain page)

## Commands
- `yarn build`: `tsc` to `dist/` (committed, consumers install from git)
- `yarn type-check`
- `yarn release [patch|minor|major] [--dry] [--no-push]`: build, tag, push, then bump every project in `consumers.local` (see docs/release.md)

## Notes
- Public repo: no client names, private project details or local paths in code or docs.
