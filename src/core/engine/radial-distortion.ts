export function applyRadialDistortion(
    imageData: ImageData,
    amount: number // -50 to 50
): void {
    const { width, height, data } = imageData;
    const cx = width / 2;
    const cy = height / 2;

    // Normalize amount: -50..50 -> some k factor
    // Positive = Barrel? Negative = Pincushion?
    // Let's say k varies from -0.5 to 0.5 roughly
    const k = amount / 100;

    if (k === 0) return;

    // Create a copy of the source data to sample from
    const sourceData = new Uint8ClampedArray(data);

    // Max radius (corner)
    const maxRadius = Math.sqrt(cx * cx + cy * cy);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const dx = x - cx;
            const dy = y - cy;
            const r = Math.sqrt(dx * dx + dy * dy);

            // Normalize radius
            const rn = r / maxRadius;

            // Distortion formula: r' = r * (1 + k * r^2)
            // We want to find source pixel (sx, sy) that maps to current pixel (x, y)
            // Inverse mapping is tricky. Forward mapping leaves holes.
            // Let's use the formula to find WHERE the source pixel comes from.
            // If we view (x,y) as the destination, we need to find (sx, sy).
            // Usually: r_dest = r_src * (1 + k * r_src^2).
            // Approximation for inverse: r_src = r_dest / (1 + k * r_dest^2)

            const newRn = rn / (1 + k * (rn * rn));
            const newR = newRn * maxRadius;

            // Ratio to scale dx, dy
            const ratio = r === 0 ? 1 : newR / r;

            const sx = cx + dx * ratio;
            const sy = cy + dy * ratio;

            // Sample from source (Bilinear interpolation would be better, but Nearest Neighbor for speed)
            const srcX = Math.round(sx);
            const srcY = Math.round(sy);

            const destIdx = (y * width + x) * 4;

            if (srcX >= 0 && srcX < width && srcY >= 0 && srcY < height) {
                const srcIdx = (srcY * width + srcX) * 4;
                data[destIdx] = sourceData[srcIdx];
                data[destIdx + 1] = sourceData[srcIdx + 1];
                data[destIdx + 2] = sourceData[srcIdx + 2];
                data[destIdx + 3] = sourceData[srcIdx + 3];
            } else {
                // Out of bounds - black or transparent?
                // Let's keep it black or transparent
                data[destIdx] = 0;
                data[destIdx + 1] = 0;
                data[destIdx + 2] = 0;
                data[destIdx + 3] = 255; // Opaque black
            }
        }
    }
}
