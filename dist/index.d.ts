import { type ScrollSettings } from './settings.js';
export type { ScrollSettings } from './settings.js';
export { defaultSettings } from './settings.js';
export interface ScrollState {
    current: number;
    target: number;
    limit: number;
    velocity: number;
    progress: number;
    direction: 1 | -1;
    enabled: boolean;
}
export interface ScrollOptions {
    content: HTMLElement;
    settings?: Partial<ScrollSettings>;
}
type Listener = (s: ScrollState) => void;
export declare const isNotch: (e: WheelEvent) => boolean;
export declare function createScroll({ content, settings: init }: ScrollOptions): {
    state: ScrollState;
    settings: ScrollSettings;
    on(fn: Listener): () => boolean;
    update(dt: number): void;
    scrollTo(to: number | HTMLElement, { immediate, offset }?: {
        immediate?: boolean | undefined;
        offset?: number | undefined;
    }): void;
    resize: () => void;
    setEnabled(v: boolean): void;
    destroy(): void;
};
export type Scroll = ReturnType<typeof createScroll>;
//# sourceMappingURL=index.d.ts.map