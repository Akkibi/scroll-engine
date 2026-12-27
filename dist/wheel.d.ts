import type { ScrollSettings } from './settings.js';
export declare function createWheelInertia(settings: ScrollSettings): {
    push(delta: number, now: number): void;
    step(now: number, dtMs: number): number;
    stop(): void;
};
//# sourceMappingURL=wheel.d.ts.map