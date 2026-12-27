import type { ScrollSettings } from './settings.js';
export interface StripOptions {
    view: HTMLElement;
    track: HTMLElement;
    bar: HTMLElement;
    thumb: HTMLElement;
    settings: ScrollSettings;
    onMove?: (x: number) => void;
}
export declare function createStrip({ view, track, bar, thumb, settings, onMove }: StripOptions): {
    update(dt: number): void;
    reveal: (el: HTMLElement, immediate?: boolean) => void;
    reset(): void;
    destroy(): void;
};
//# sourceMappingURL=strip.d.ts.map