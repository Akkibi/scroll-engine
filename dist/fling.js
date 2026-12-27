const FULL_STEP = 8; // ms, moves closer together than this only count in part
// Release inertia: the last drag delta keeps being applied each frame, lowered by friction.
export function createFling(settings) {
    let last = 0;
    let t = 0;
    let v = 0;
    return {
        start(now) {
            last = v = 0;
            t = now;
        },
        move(delta, now) {
            const dt = Math.max(1, now - t);
            last += (delta / dt - last) * Math.min(1, dt / FULL_STEP);
            t = now;
        },
        release(now) {
            v = now - t > settings.flingStaleMs ? 0 : last;
        },
        step(dtMs) {
            if (v === 0 || settings.flingMs <= 0)
                return 0;
            // Exact integral of the decay: same travel (v × flingMs) at any frame rate.
            const k = Math.exp(-dtMs / settings.flingMs);
            const d = v * settings.flingMs * (1 - k);
            v *= k;
            if (Math.abs(v) < 1e-3)
                v = 0;
            return d;
        },
        stop() {
            v = 0;
        },
    };
}
//# sourceMappingURL=fling.js.map