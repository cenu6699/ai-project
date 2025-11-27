/**
 * Inverts the colors of the image data.
 * @param data The Uint8ClampedArray representing the image data (RGBA).
 */
export function invertColors(data: Uint8ClampedArray): void {
    for (let i = 0; i < data.length; i += 4) {
        data[i] = 255 - data[i];       // Red
        data[i + 1] = 255 - data[i + 1]; // Green
        data[i + 2] = 255 - data[i + 2]; // Blue
        // Alpha (data[i + 3]) remains unchanged
    }
}
