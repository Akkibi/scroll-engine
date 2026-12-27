# @akkibi/scroll

Framework-agnostic smooth scroll engine in TypeScript: mouse-wheel notches at a fixed step on every browser, trackpad inertia, touch drag with release fling, keyboard, overscroll spring, infinite mode, native fallback (find-in-page, anchors, focus), element tracker, pin helper and a horizontal draggable strip. No dependencies.

Demo: https://scroll.akkibi.art

```sh
yarn add github:Akkibi/scroll-engine#v1.0.0
```

```ts
import { createScroll } from '@akkibi/scroll'

const scroll = createScroll({ content: document.querySelector('.content')! })
let last = performance.now()
requestAnimationFrame(function frame(now) {
  scroll.update(Math.min(0.1, (now - last) / 1000))
  last = now
  requestAnimationFrame(frame)
})
```

The content's parent should be a fixed, `overflow: hidden` viewport. Details: [docs/engine.md](docs/engine.md), releases: [docs/release.md](docs/release.md).

MIT license.
