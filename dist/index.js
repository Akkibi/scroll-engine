import { createFling } from './fling.js';
import { defaultSettings } from './settings.js';
import { createWheelInertia } from './wheel.js';
export { defaultSettings } from './settings.js';
const EDITABLE = 'input, textarea, select, [contenteditable]';
const NOTCH_MIN = 50;
// Mouse wheel notches come as lines/pages, or as large integer pixel deltas whose size depends on the browser and OS.
export const isNotch = (e) => e.deltaMode !== 0 || (Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= NOTCH_MIN);
export function createScroll({ content, settings: init }) {
    const settings = { ...defaultSettings, ...init };
    const s = { current: 0, target: 0, limit: 0, velocity: 0, progress: 0, direction: 1, enabled: true };
    const listeners = new Set();
    const fling = createFling(settings);
    const inertia = createWheelInertia(settings);
    let touchY = null;
    let applied = NaN;
    let moving = false;
    // Native scroll of the parent, kept equal to `current` at rest so find-in-page, anchors and focus can scroll it.
    const scroller = settings.native ? content.parentElement : null;
    let base = 0;
    const vh = () => innerHeight;
    // Whole device pixels on dense screens, like native scroll: in between, thin lines and text shimmer as they move.
    const snap = (y) => (devicePixelRatio >= 2 ? Math.round(y * devicePixelRatio) / devicePixelRatio : y);
    const place = () => (content.style.transform = `translate3d(0, ${snap(base - s.current)}px, 0)`);
    const onNativeScroll = () => {
        const top = scroller.scrollTop;
        if (Math.abs(top - base) < 0.5)
            return;
        const clamped = top < base && top >= scroller.scrollHeight - scroller.clientHeight - 1;
        if (!clamped) {
            s.current += top - base;
            s.target = s.current;
            inertia.stop();
            fling.stop();
        }
        base = top;
        applied = NaN;
        place();
    };
    const commit = () => {
        if (!scroller || settings.infinite)
            return;
        const y = Math.min(s.limit, Math.max(0, s.current));
        if (Math.abs(y - base) < 0.5)
            return;
        scroller.scrollTop = y;
        base = scroller.scrollTop;
        place();
    };
    const over = () => (settings.infinite ? 0 : s.target < 0 ? -s.target : s.target > s.limit ? s.target - s.limit : 0);
    const clamp = (y) => (settings.infinite ? y : Math.min(s.limit, Math.max(0, y)));
    const push = (d) => {
        if (settings.infinite || !settings.overscroll) {
            s.target = clamp(s.target + d);
            return;
        }
        const outward = (s.target <= 0 && d < 0) || (s.target >= s.limit && d > 0);
        s.target += outward ? (d * settings.overscrollResistance) / (1 + over() / (vh() * 0.25)) : d;
    };
    const onWheel = (e) => {
        if (!s.enabled || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))
            return;
        e.preventDefault();
        if (isNotch(e)) {
            inertia.stop();
            fling.stop();
            push(Math.sign(e.deltaY) * settings.wheelStep * settings.wheelMultiplier);
            return;
        }
        const d = e.deltaY * settings.wheelMultiplier;
        push(d);
        if (settings.inertia)
            inertia.push(d, e.timeStamp);
    };
    const onKey = (e) => {
        if (!s.enabled || (e.target instanceof Element && e.target.closest(EDITABLE)))
            return;
        const page = vh() * settings.pageRatio;
        const steps = {
            ArrowDown: settings.keyStep,
            ArrowUp: -settings.keyStep,
            PageDown: page,
            PageUp: -page,
            ' ': e.shiftKey ? -page : page,
        };
        if (e.key === ' ' && e.target instanceof HTMLButtonElement)
            return;
        inertia.stop();
        fling.stop();
        if (e.key === 'Home')
            s.target = 0;
        else if (e.key === 'End' && !settings.infinite)
            s.target = s.limit;
        else if (steps[e.key] !== undefined)
            s.target = clamp(s.target + steps[e.key]);
        else
            return;
        e.preventDefault();
    };
    const onTouchStart = (e) => {
        touchY = e.touches[0]?.clientY ?? null;
        inertia.stop();
        fling.start(e.timeStamp);
    };
    const onTouchMove = (e) => {
        const y = e.touches[0]?.clientY;
        if (!s.enabled || touchY === null || y === undefined)
            return;
        const d = (touchY - y) * settings.touchMultiplier;
        push(d);
        fling.move(d, e.timeStamp);
        touchY = y;
    };
    const onTouchEnd = (e) => {
        if (s.enabled && touchY !== null)
            fling.release(e.timeStamp);
        touchY = null;
    };
    const measure = () => {
        s.limit = Math.max(0, content.scrollHeight - vh());
        if (!settings.overscroll)
            s.target = Math.min(s.limit, s.target);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(content);
    addEventListener('resize', measure);
    addEventListener('wheel', onWheel, { passive: false });
    addEventListener('keydown', onKey);
    addEventListener('touchstart', onTouchStart, { passive: true });
    addEventListener('touchmove', onTouchMove, { passive: true });
    addEventListener('touchend', onTouchEnd);
    scroller?.addEventListener('scroll', onNativeScroll, { passive: true });
    measure();
    return {
        state: s,
        settings,
        on(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        },
        update(dt) {
            if (s.enabled)
                push(fling.step(dt * 1000));
            if (s.enabled && settings.inertia)
                push(inertia.step(performance.now(), dt * 1000));
            if (over() > 0) {
                inertia.stop();
                fling.stop();
                const f = 1 - (1 - settings.overscrollSpring) ** (dt * 60);
                s.target += ((s.target < 0 ? 0 : s.limit) - s.target) * f;
            }
            const prev = s.current;
            s.current += (s.target - s.current) * (1 - (1 - settings.smoothing) ** (dt * 60));
            if (Math.abs(s.target - s.current) < 0.01)
                s.current = s.target;
            s.velocity = dt > 0 ? (s.current - prev) / dt : 0;
            if (s.current !== prev)
                s.direction = s.current > prev ? 1 : -1;
            s.progress = s.limit > 0 && !settings.infinite ? s.current / s.limit : 0;
            if (s.current !== applied || moving) {
                applied = s.current;
                place();
                for (const fn of listeners)
                    fn(s);
            }
            moving = s.velocity !== 0;
            if (!moving && s.current === s.target && touchY === null)
                commit();
        },
        scrollTo(to, { immediate = false, offset = 0 } = {}) {
            const y = typeof to === 'number' ? to : to.getBoundingClientRect().top + s.current;
            s.target = clamp(y + offset);
            inertia.stop();
            fling.stop();
            if (immediate) {
                s.current = s.target;
                commit();
            }
        },
        resize: measure,
        setEnabled(v) {
            s.enabled = v;
            if (!v) {
                touchY = null;
                inertia.stop();
                fling.stop();
            }
        },
        destroy() {
            ro.disconnect();
            listeners.clear();
            removeEventListener('resize', measure);
            removeEventListener('wheel', onWheel);
            removeEventListener('keydown', onKey);
            removeEventListener('touchstart', onTouchStart);
            removeEventListener('touchmove', onTouchMove);
            removeEventListener('touchend', onTouchEnd);
            scroller?.removeEventListener('scroll', onNativeScroll);
        },
    };
}
//# sourceMappingURL=index.js.map