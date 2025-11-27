"use client"

import { useEffect, useRef, useState } from "react";
import { useImageProcessor } from "@/hooks/use-image-processor";

interface CanvasPreviewProps {
    file: File | null;
    effectId: string;
    params: Record<string, any>;
}

export function CanvasPreview({ file, effectId, params }: CanvasPreviewProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [originalImageData, setOriginalImageData] = useState<ImageData | null>(null);
    const { processImage, isProcessing, error } = useImageProcessor();

    // Load image from file
    useEffect(() => {
        if (!file || !canvasRef.current) return;

        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = () => {
            const canvas = canvasRef.current!;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            // Resize canvas to match image (limit max size for performance if needed)
            canvas.width = img.width;
            canvas.height = img.height;

            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            setOriginalImageData(imageData);

            URL.revokeObjectURL(url);
        };

        img.src = url;
    }, [file]);

    // Process image when effect or params change
    useEffect(() => {
        if (!originalImageData || !canvasRef.current) return;

        const process = async () => {
            try {
                // Clone original data to avoid mutating state directly in worker (though structured clone handles this)
                // We pass the original data every time to ensure we apply effects on the base image
                // In a real app with multiple stacked effects, we'd manage a pipeline
                const processedData = await processImage(originalImageData, effectId, params);

                const canvas = canvasRef.current!;
                const ctx = canvas.getContext("2d");
                if (ctx) {
                    ctx.putImageData(processedData, 0, 0);
                }
            } catch (err) {
                console.error("Failed to process image:", err);
            }
        };

        process();
    }, [originalImageData, effectId, params, processImage]);

    if (!file) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No image selected
            </div>
        );
    }

    return (
        <div className="relative w-full h-full flex items-center justify-center overflow-auto bg-neutral-100 dark:bg-neutral-900">
            <canvas
                ref={canvasRef}
                className="max-w-full max-h-full shadow-lg"
            />
            {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                    <div className="bg-background p-2 rounded shadow">Processing...</div>
                </div>
            )}
            {error && (
                <div className="absolute bottom-4 left-4 bg-red-500 text-white p-2 rounded shadow">
                    Error: {error}
                </div>
            )}
        </div>
    );
}
