import type { Scroll } from './index.js';
export interface Tracked {
    top: number;
    left: number;
    width: number;
    height: number;
    progress: number;
    inView: boolean;
}
export declare function createTracker(scroll: Scroll, root: HTMLElement): {
    add(el: HTMLElement): Tracked;
    update(): void;
    remove(el: HTMLElement): void;
    clear(): void;
    measure: () => void;
    destroy(): void;
};
export type Tracker = ReturnType<typeof createTracker>;
//# sourceMappingURL=track.d.ts.map