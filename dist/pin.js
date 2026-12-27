export function pinOffset(section, y) {
    const range = Math.max(0, section.height - innerHeight);
    const offset = Math.min(range, Math.max(0, y - section.top));
    return { offset, progress: range ? offset / range : 0 };
}
//# sourceMappingURL=pin.js.map