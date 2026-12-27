import type { ScrollSettings } from './settings.js';
export declare function createFling(settings: ScrollSettings): {
    start(now: number): void;
    move(delta: number, now: number): void;
    release(now: number): void;
    step(dtMs: number): number;
    stop(): void;
};
//# sourceMappingURL=fling.d.ts.map