const MIN_SAMPLES = 3;
export function createWheelInertia(settings) {
    let samples = [];
    let v = 0;
    let last = -Infinity;
    return {
        push(delta, now) {
            const prev = samples.at(-1)?.d ?? delta;
            if (now - last > settings.inertiaIdleMs || Math.sign(delta) !== Math.sign(prev))
                samples = [];
            samples.push({ t: now, d: delta });
            while (samples.length && now - samples[0].t > settings.inertiaWindowMs)
                samples.shift();
            v = 0;
            last = now;
        },
        step(now, dtMs) {
            if (samples.length && now - last > settings.inertiaIdleMs) {
                if (samples.length >= MIN_SAMPLES) {
                    const span = samples.at(-1).t - samples[0].t;
                    v = samples.slice(1).reduce((a, s) => a + s.d, 0) / Math.max(span, 16);
                }
                samples = [];
            }
            if (v === 0)
                return 0;
            const d = v * dtMs;
            v *= Math.exp(-dtMs / settings.inertiaTauMs);
            if (Math.abs(v) < 1e-4)
                v = 0;
            return d;
        },
        stop() {
            samples = [];
            v = 0;
        },
    };
}
//# sourceMappingURL=wheel.js.map