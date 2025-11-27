export function applyFilmGrain(
    data: Uint8ClampedArray,
    amount: number, // 0-100
    warmth: number, // 0-100
    iso: number // 0-100 (controls noise size/roughness simulation)
): void {
    const len = data.length;
    const grainAmount = amount / 100;
    const warmthFactor = warmth / 100;
    // ISO roughly maps to noise intensity variance, but here we'll use it to modulate the noise calculation
    // For a simple pixel-shader like implementation, true "size" requires spatial sampling.
    // We'll simulate ISO as noise contrast/variance.
    const isoFactor = 1 + (iso / 50);

    for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Calculate luminance
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        // Generate noise
        // Simple random noise
        let noise = (Math.random() - 0.5) * 255 * grainAmount * isoFactor;

        // Apply noise primarily to midtones (parabolic curve based on luminance)
        // Normalized lum (0-1)
        const normLum = lum / 255;
        // Parabola peaking at 0.5: 4 * x * (1 - x)
        const midtoneFactor = 4 * normLum * (1 - normLum);

        noise *= midtoneFactor;

        // Apply Warmth (Sepia-ish tint)
        // Add red/yellow to noise or base?
        // Let's blend a warm overlay based on warmthFactor
        // Sepia weights:
        // R: 0.393*r + 0.769*g + 0.189*b
        // G: 0.349*r + 0.686*g + 0.168*b
        // B: 0.272*r + 0.534*g + 0.131*b

        // We'll just nudge R and G up slightly for warmth
        const warmR = r + 30 * warmthFactor;
        const warmG = g + 15 * warmthFactor;
        const warmB = b - 10 * warmthFactor;

        // Blend original with warm version
        let finalR = r * (1 - warmthFactor) + warmR * warmthFactor;
        let finalG = g * (1 - warmthFactor) + warmG * warmthFactor;
        let finalB = b * (1 - warmthFactor) + warmB * warmthFactor;

        // Add noise
        finalR += noise;
        finalG += noise;
        finalB += noise;

        data[i] = Math.max(0, Math.min(255, finalR));
        data[i + 1] = Math.max(0, Math.min(255, finalG));
        data[i + 2] = Math.max(0, Math.min(255, finalB));
    }
}
