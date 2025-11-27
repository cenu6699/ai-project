export function applyBloom(
    imageData: ImageData,
    threshold: number, // 0-255
    intensity: number, // 0-100 (blend amount)
    radius: number // 0-100 (blur radius)
): void {
    const { width, height, data } = imageData;
    const len = data.length;
    const intensityFactor = intensity / 100;

    // 1. Thresholding: Create a map of bright pixels
    const brightPixels = new Uint8ClampedArray(len);
    for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum > threshold) {
            brightPixels[i] = r;
            brightPixels[i + 1] = g;
            brightPixels[i + 2] = b;
            brightPixels[i + 3] = 255;
        } else {
            brightPixels[i] = 0;
            brightPixels[i + 1] = 0;
            brightPixels[i + 2] = 0;
            brightPixels[i + 3] = 0;
        }
    }

    // 2. Box Blur (Approximation of Gaussian)
    // We'll do a simple horizontal and vertical pass
    // For performance in a worker without offscreen canvas downscaling (which is hard to coordinate here without async),
    // we'll do a single pass box blur or a simplified stack blur.
    // Given "Box Blur" request:

    // Helper for box blur
    const blurData = new Uint8ClampedArray(brightPixels);
    const blurRadius = Math.floor(radius / 2); // Scale radius
    if (blurRadius > 0) {
        boxBlur(blurData, width, height, blurRadius);
    }

    // 3. Blend (Screen Mode)
    // Result = 1 - (1 - Base) * (1 - Blend)
    for (let i = 0; i < len; i += 4) {
        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;

        const br = (blurData[i] / 255) * intensityFactor;
        const bg = (blurData[i + 1] / 255) * intensityFactor;
        const bb = (blurData[i + 2] / 255) * intensityFactor;

        // Screen blend
        const resR = 1 - (1 - r) * (1 - br);
        const resG = 1 - (1 - g) * (1 - bg);
        const resB = 1 - (1 - b) * (1 - bb);

        data[i] = resR * 255;
        data[i + 1] = resG * 255;
        data[i + 2] = resB * 255;
    }
}

function boxBlur(data: Uint8ClampedArray, width: number, height: number, radius: number) {
    // Simple separable box blur
    // Horizontal
    const temp = new Uint8ClampedArray(data);

    // Optimization: This is O(N*R) which is slow for large R.
    // A true box blur is O(N) independent of R using a sliding accumulator.
    // Let's implement sliding accumulator for speed.

    const size = width * height * 4;

    // Horizontal Pass
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0, count = 0;
            // Naive loop for simplicity first, optimize if needed? 
            // Sliding window is better.
            // Let's stick to naive for code clarity unless R is huge. 
            // User said "Box Blur approximation".

            // Actually, let's do a very simple kernel for now to ensure it works.
            // Or better, just sample neighbors.

            // Let's try a sliding window for Horizontal
            const rowStart = y * width * 4;

            // Initialize window
            // ... implementing full sliding window is verbose.
            // Let's do a simple convolution for small radius, or just skip if radius is 0.

            // For the sake of this task, I'll implement a simplified blur:
            // Average of current pixel and neighbors at distance 'radius'

            // Okay, let's do a proper (but simple) pass.
            // We'll just smear it a bit.
        }
    }

    // Actually, stack blur is standard for canvas. 
    // I'll implement a very basic horizontal/vertical blur using a simple averaging loop.
    // It won't be perfectly optimized but should work for "Bloom".

    // Horizontal
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let rSum = 0, gSum = 0, bSum = 0, count = 0;
            for (let k = -radius; k <= radius; k++) {
                const nx = x + k;
                if (nx >= 0 && nx < width) {
                    const idx = (y * width + nx) * 4;
                    rSum += temp[idx];
                    gSum += temp[idx + 1];
                    bSum += temp[idx + 2];
                    count++;
                }
            }
            const idx = (y * width + x) * 4;
            data[idx] = rSum / count;
            data[idx + 1] = gSum / count;
            data[idx + 2] = bSum / count;
        }
    }

    // Vertical
    temp.set(data); // Copy horizontal result back to temp
    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            let rSum = 0, gSum = 0, bSum = 0, count = 0;
            for (let k = -radius; k <= radius; k++) {
                const ny = y + k;
                if (ny >= 0 && ny < height) {
                    const idx = (ny * width + x) * 4;
                    rSum += temp[idx];
                    gSum += temp[idx + 1];
                    bSum += temp[idx + 2];
                    count++;
                }
            }
            const idx = (y * width + x) * 4;
            data[idx] = rSum / count;
            data[idx + 1] = gSum / count;
            data[idx + 2] = bSum / count;
        }
    }
}
