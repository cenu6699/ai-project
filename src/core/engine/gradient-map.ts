import { hexToRgb } from "@/lib/utils";

export function applyGradientMap(
    data: Uint8ClampedArray,
    color1Hex: string, // Shadow color
    color2Hex: string, // Highlight color
    blendAmount: number // 0-100
): void {
    const len = data.length;
    const blend = blendAmount / 100;

    const c1 = hexToRgb(color1Hex) || { r: 0, g: 0, b: 0 };
    const c2 = hexToRgb(color2Hex) || { r: 255, g: 255, b: 255 };

    for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Luminance
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const t = lum / 255;

        // Interpolate
        const mapR = c1.r + t * (c2.r - c1.r);
        const mapG = c1.g + t * (c2.g - c1.g);
        const mapB = c1.b + t * (c2.b - c1.b);

        // Blend with original
        data[i] = r * (1 - blend) + mapR * blend;
        data[i + 1] = g * (1 - blend) + mapG * blend;
        data[i + 2] = b * (1 - blend) + mapB * blend;
    }
}
