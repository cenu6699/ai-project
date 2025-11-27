import { hexToRgb } from "@/lib/utils";

export function applyBrutalism(
    data: Uint8ClampedArray,
    threshold: number, // 0-255
    color1Hex: string,
    color2Hex: string
): void {
    const len = data.length;
    const c1 = hexToRgb(color1Hex) || { r: 0, g: 0, b: 0 };
    const c2 = hexToRgb(color2Hex) || { r: 255, g: 255, b: 255 };

    for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum < threshold) {
            data[i] = c1.r;
            data[i + 1] = c1.g;
            data[i + 2] = c1.b;
        } else {
            data[i] = c2.r;
            data[i + 1] = c2.g;
            data[i + 2] = c2.b;
        }
    }
}
