# Scroll engine

`src/`, framework-agnostic, ported from portfolio 2027 and refined in the scroll demo site. Release steps: [release](release.md).

## How it works
- Native scroll is off (`html, body { overflow: hidden }`); `.viewport` is fixed and the content element is moved with `translate3d(0, base - current, 0)` (compositor only).
- Native fallback (`native`, on by default, set in `createScroll`): the content's parent (`.viewport`, `overflow: hidden`) is the native scroller. Once settled (no velocity, `current` = `target`, no touch) its `scrollTop` is set to `current` clamped to `[0, limit]` and stored as `base`, so the transform goes back to the same visual position at zero cost while moving. When the browser scrolls the parent itself (find-in-page, `#anchor` links, focus moving to an off-screen element), its `scroll` event shifts `current` and `target` by the same delta, so nothing jumps and smooth scrolling resumes from there. A `scrollTop` lowered by the browser because the content got shorter only updates `base`. `scrollTo(…, { immediate: true })` syncs `scrollTop` at once, so a router that then scrolls the new page into view (Next.js) finds it already in place. Skipped in infinite mode (`base` stays 0, browser scrolls still handled). Off: the parent's native scroll is ignored, for components that handle focus themselves (e.g. an image grid that scrolls focused items into view itself).
- Inputs set `target`; `update(dt)` moves `current` toward it with a frame-rate-independent lerp: `1 - (1 - smoothing)^(dt·60)`.
- Wheel: a mouse notch (`isNotch`, exported) (line/page delta mode, or an integer pixel delta ≥ 50) moves a fixed `wheelStep` × `wheelMultiplier` with no inertia, so speed is the same on every browser and OS; smaller pixel deltas (trackpad) move 1:1 × `wheelMultiplier`. `preventDefault` except ctrl+wheel (browser zoom) and mostly-horizontal deltas (left to the browser for swipe back / forward).
- Trackpad inertia (`wheel.ts`): samples trackpad deltas in a `inertiaWindowMs` window; once deltas stop for `inertiaIdleMs` it keeps scrolling with that speed, decaying with `inertiaTauMs`. Reset on direction change.
- Touch: drag × `touchMultiplier`, release inertia (`fling.ts`): the last drag delta (as a speed) is re-applied every frame with friction, decaying over `flingMs`, so the page leaves the finger at its own speed and travels speed × `flingMs`; none if the last move is older than `flingStaleMs`. Any other input, a new touch or the overscroll stops it.
- Drawn position: on dense screens (`devicePixelRatio` 2 and up) the transform is rounded to whole device pixels, like native scroll; in-between positions make thin lines and text shimmer. `state.current` stays exact.
- Keyboard: arrows (`keyStep`), PageUp/Down/Space (`pageRatio` of viewport), Home/End; ignored in inputs and for Space on buttons.
- Overscroll: with `overscroll` on, pushing past `[0, limit]` is scaled by `overscrollResistance` and shrinks further the deeper it goes; the target springs back by `overscrollSpring` per 60 fps frame. Off: clamped.
- Infinite: with `infinite` on (not in the panel, set it in `createScroll`), there is no limit, clamping or overscroll; the target runs freely both ways, Home goes to 0 and End does nothing, `progress` stays 0.
- `limit` = content `scrollHeight` − viewport height, remeasured by a ResizeObserver on the content and on window resize.

## API
- `createScroll({ content, settings })` → `state`, `settings` (mutable, read live), `on(fn)`, `update(dt)`, `scrollTo(y | element, { immediate, offset })`, `resize()`, `setEnabled(v)`, `destroy()`.
- `state`: `current`, `target`, `limit`, `velocity` (px/s), `progress` (0–1), `direction` (±1), `enabled`.
- Listeners fire after the transform is applied, on any frame where `current` changed or velocity was non-zero (so they see it settle to 0).

## Tracker (`track.ts`)
`createTracker(scroll, root)`: `add(el)` returns a live record `{ top, left, width, height, progress, inView }`. Positions are measured once (document space, via `getBoundingClientRect().top + current`) on resize of the root/element, never per frame; `update()` derives `progress` (0 when the element's top enters the bottom of the viewport, 1 when its bottom leaves the top) and `inView` from `current`. Measuring includes the element's own transform, so don't track elements you transform.

## Pin (`pin.ts`)
`pinOffset(section, y)` → `{ offset, progress }`: the translate that keeps a viewport-high child fixed while scrolling through a taller section (`position: sticky` cannot work inside a transformed container).

## Strip (`strip.ts`)
`createStrip({ view, track, bar, thumb, settings, onMove })`: horizontal counterpart of the page scroll for a draggable row (`track` slides inside `view`), with the same smoothing, wheel inertia, fling and overscroll; vertical input stays with the page. Pointer drag past a 5 px threshold, scrollbar `thumb` in `bar`. Sets `data-draggable` on `view` when the track overflows and `data-dragging` during a drag. Not used by the demo pages.
