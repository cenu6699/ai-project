/**
 * Adds random noise (grain) to the image data.
 * @param data The Uint8ClampedArray representing the image data (RGBA).
 * @param intensity The intensity of the grain (0-100).
 */
export function addGrain(data: Uint8ClampedArray, intensity: number): void {
    const amount = intensity * 2.55; // Scale 0-100 to 0-255 range roughly

    for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * amount;

        data[i] = Math.min(255, Math.max(0, data[i] + noise));     // Red
        data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise)); // Green
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise)); // Blue
        // Alpha unchanged
    }
}
