import { createFling } from './fling.js';
import { createWheelInertia } from './wheel.js';
const THRESHOLD = 5; // px before a press becomes a drag
// Horizontal counterpart of the page scroll: `track` (as wide as its content) slides inside `view`,
// with the same smoothing, inertia, fling and overscroll. Vertical input stays with the page.
// Sets `data-draggable` on `view` when the track overflows and `data-dragging` during a drag.
export function createStrip({ view, track, bar, thumb, settings, onMove }) {
    const fling = createFling(settings);
    const inertia = createWheelInertia(settings);
    let current = 0;
    let target = 0;
    let limit = 0;
    let applied = NaN;
    let range = 0;
    const clamp = (x) => Math.min(limit, Math.max(0, x));
    const over = () => (target < 0 ? -target : target > limit ? target - limit : 0);
    const push = (d) => {
        if (!settings.overscroll) {
            target = clamp(target + d);
            return;
        }
        const outward = (target <= 0 && d < 0) || (target >= limit && d > 0);
        target += outward ? (d * settings.overscrollResistance) / (1 + over() / (view.clientWidth * 0.25)) : d;
    };
    const measure = () => {
        limit = Math.max(0, track.offsetWidth - view.clientWidth);
        target = clamp(target);
        view.toggleAttribute('data-draggable', limit > 0);
        const size = view.clientWidth / Math.max(1, track.offsetWidth);
        thumb.style.width = `${size * 100}%`;
        range = bar.clientWidth * (1 - size);
        applied = NaN;
    };
    const onWheel = (e) => {
        if (!limit || e.ctrlKey)
            return;
        const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (!sideways && !e.shiftKey)
            return;
        e.preventDefault();
        e.stopPropagation();
        const raw = sideways ? e.deltaX : e.deltaY;
        if (e.deltaMode !== 0 || e.shiftKey) {
            inertia.stop();
            fling.stop();
            push(Math.sign(raw) * settings.wheelStep * settings.wheelMultiplier);
            return;
        }
        const d = raw * settings.wheelMultiplier;
        push(d);
        if (settings.inertia)
            inertia.push(d, e.timeStamp);
    };
    // Mouse drag: never ends in a click.
    let pointer = null;
    let onBar = false;
    let dragged = false;
    let startX = 0;
    let lastX = 0;
    const onDown = (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !limit)
            return;
        inertia.stop();
        target = clamp(current);
        pointer = e.pointerId;
        onBar = bar.contains(e.target);
        dragged = false;
        startX = lastX = e.clientX;
        fling.start(e.timeStamp);
    };
    const onPointerMove = (e) => {
        if (e.pointerId !== pointer)
            return;
        if (!dragged) {
            if (Math.abs(e.clientX - startX) < THRESHOLD)
                return;
            dragged = true;
            view.setPointerCapture(pointer);
            view.setAttribute('data-dragging', '');
        }
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        const d = onBar ? (dx * limit) / Math.max(1, range) : -dx;
        push(d);
        fling.move(d, e.timeStamp);
    };
    const onUp = (e) => {
        if (e.pointerId !== pointer)
            return;
        pointer = null;
        if (!dragged)
            return;
        view.removeAttribute('data-dragging');
        if (!onBar)
            fling.release(e.timeStamp);
        // The click follows pointerup, so the flag is cleared after it.
        setTimeout(() => (dragged = false));
    };
    const onClick = (e) => {
        if (!dragged)
            return;
        e.preventDefault();
        e.stopPropagation();
    };
    // Touch: locked to one axis by the first move, vertical goes to the page.
    let touch = null;
    const onTouchStart = (e) => {
        const t = e.touches[0];
        if (!limit || !t)
            return;
        inertia.stop();
        target = clamp(current);
        touch = { x: t.clientX, y: t.clientY, axis: null };
        fling.start(e.timeStamp);
    };
    const onTouchMove = (e) => {
        const t = e.touches[0];
        if (!touch || !t)
            return;
        const dx = touch.x - t.clientX;
        const dy = touch.y - t.clientY;
        if (!touch.axis) {
            if (Math.hypot(dx, dy) < THRESHOLD)
                return;
            touch.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        }
        if (touch.axis === 'y')
            return;
        e.stopPropagation();
        touch.x = t.clientX;
        const d = dx * settings.touchMultiplier;
        push(d);
        fling.move(d, e.timeStamp);
    };
    const onTouchEnd = (e) => {
        if (touch?.axis === 'x')
            fling.release(e.timeStamp);
        touch = null;
    };
    const place = () => {
        applied = current;
        track.style.transform = `translate3d(${-current}px, 0, 0)`;
        thumb.style.transform = `translate3d(${limit ? (clamp(current) / limit) * range : 0}px, 0, 0)`;
        onMove?.(current);
    };
    // Scrolls just enough to show the whole element, inside the track's padding.
    const reveal = (el, immediate = false) => {
        if (!limit)
            return;
        const r = el.getBoundingClientRect();
        const v = view.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(track).paddingLeft);
        inertia.stop();
        fling.stop();
        if (r.left < v.left + pad)
            target = clamp(current + r.left - v.left - pad);
        else if (r.right > v.right - pad)
            target = clamp(current + r.right - v.right + pad);
        if (!immediate)
            return;
        current = target;
        place();
    };
    const onFocus = (e) => {
        const el = e.target;
        if (el.matches(':focus-visible'))
            reveal(el);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    ro.observe(track);
    view.addEventListener('wheel', onWheel, { passive: false });
    view.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onPointerMove, { passive: true });
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
    view.addEventListener('click', onClick, true);
    view.addEventListener('touchstart', onTouchStart, { passive: true });
    view.addEventListener('touchmove', onTouchMove, { passive: true });
    view.addEventListener('touchend', onTouchEnd);
    view.addEventListener('touchcancel', onTouchEnd);
    view.addEventListener('focusin', onFocus);
    measure();
    return {
        update(dt) {
            const coast = fling.step(dt * 1000);
            if (coast)
                push(coast);
            if (settings.inertia) {
                const d = inertia.step(performance.now(), dt * 1000);
                if (d)
                    push(d);
            }
            if (over() > 0) {
                inertia.stop();
                fling.stop();
                target += (clamp(target) - target) * (1 - (1 - settings.overscrollSpring) ** (dt * 60));
                if (over() < 0.01)
                    target = clamp(target);
            }
            current += (target - current) * (1 - (1 - settings.smoothing) ** (dt * 60));
            if (Math.abs(target - current) < 0.01)
                current = target;
            if (current !== applied)
                place();
        },
        reveal,
        reset() {
            inertia.stop();
            fling.stop();
            current = target = 0;
        },
        destroy() {
            ro.disconnect();
            view.removeEventListener('wheel', onWheel);
            view.removeEventListener('pointerdown', onDown);
            removeEventListener('pointermove', onPointerMove);
            removeEventListener('pointerup', onUp);
            removeEventListener('pointercancel', onUp);
            view.removeEventListener('click', onClick, true);
            view.removeEventListener('touchstart', onTouchStart);
            view.removeEventListener('touchmove', onTouchMove);
            view.removeEventListener('touchend', onTouchEnd);
            view.removeEventListener('touchcancel', onTouchEnd);
            view.removeEventListener('focusin', onFocus);
        },
    };
}
//# sourceMappingURL=strip.js.map