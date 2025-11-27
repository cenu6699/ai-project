"use client"

import { useEffect, useRef, useState } from "react";
import { useImageProcessor } from "@/hooks/use-image-processor";

interface CanvasPreviewProps {
    file: File | null;
    effectId: string;
    params: Record<string, any>;
    onProcessingChange?: (processing: boolean) => void;
}

import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckerboardBackground } from "@/components/editor/checkerboard";
import { CanvasToolbar } from "@/components/editor/canvas-toolbar";
import { cn } from "@/lib/utils";

export function CanvasPreview({ file, effectId, params, onProcessingChange }: CanvasPreviewProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [originalImageData, setOriginalImageData] = useState<ImageData | null>(null);
    const [processedImageData, setProcessedImageData] = useState<ImageData | null>(null);
    const [isComparing, setIsComparing] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const { processImage, processImageHighRes, isProcessing, error } = useImageProcessor();

    // Notify parent about processing state
    useEffect(() => {
        onProcessingChange?.(isProcessing);
    }, [isProcessing, onProcessingChange]);

    // Load image from file
    useEffect(() => {
        if (!file || !canvasRef.current) return;

        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = () => {
            const canvas = canvasRef.current!;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            // Resize canvas to match image
            canvas.width = img.width;
            canvas.height = img.height;

            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            setOriginalImageData(imageData);
            setProcessedImageData(imageData); // Initialize processed with original

            URL.revokeObjectURL(url);
        };

        img.src = url;
    }, [file]);

    // Process image when effect or params change
    useEffect(() => {
        if (!originalImageData || !canvasRef.current) return;

        const process = async () => {
            try {
                const result = await processImage(originalImageData, effectId, params);
                setProcessedImageData(result);
            } catch (err) {
                console.error("Failed to process image:", err);
            }
        };

        process();
    }, [originalImageData, effectId, params, processImage]);

    // Render based on compare state
    useEffect(() => {
        if (!canvasRef.current || !originalImageData || !processedImageData) return;

        const ctx = canvasRef.current.getContext("2d");
        if (!ctx) return;

        if (isComparing) {
            ctx.putImageData(originalImageData, 0, 0);
        } else {
            ctx.putImageData(processedImageData, 0, 0);
        }
    }, [isComparing, originalImageData, processedImageData]);

    const handleExport = async (type: 'download' | 'copy') => {
        if (!originalImageData) return;

        try {
            setIsExporting(true);
            // Process high-res
            const result = await processImageHighRes(originalImageData, effectId, params);

            // Create temp canvas to get blob
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = result.width;
            tempCanvas.height = result.height;
            const ctx = tempCanvas.getContext('2d');
            if (!ctx) throw new Error('Failed to create temp context');
            ctx.putImageData(result, 0, 0);

            tempCanvas.toBlob(async (blob) => {
                if (!blob) throw new Error('Failed to create blob');

                if (type === 'download') {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `vibe_export_${Date.now()}.png`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                } else {
                    await navigator.clipboard.write([
                        new ClipboardItem({ 'image/png': blob })
                    ]);
                }
                setIsExporting(false);
            }, 'image/png');

        } catch (err) {
            console.error("Export failed:", err);
            setIsExporting(false);
        }
    };

    if (!file) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No image selected
            </div>
        );
    }

    return (
        <div className="relative w-full h-full flex items-center justify-center overflow-auto bg-neutral-100 dark:bg-neutral-900 p-10">
            <div className={cn("relative shadow-2xl transition-opacity duration-200", isProcessing && "opacity-80")}>
                <CheckerboardBackground />
                <canvas
                    ref={canvasRef}
                    className="relative max-w-full max-h-[80vh] object-contain"
                />
            </div>

            {/* Toolbar */}
            <CanvasToolbar
                onDownload={() => handleExport('download')}
                onCopy={() => handleExport('copy')}
                isExporting={isExporting}
            />

            {/* Compare Button */}
            <div className="absolute top-6 right-6 z-10">
                <Button
                    variant="secondary"
                    size="icon"
                    className="rounded-full shadow-lg w-12 h-12"
                    onMouseDown={() => setIsComparing(true)}
                    onMouseUp={() => setIsComparing(false)}
                    onMouseLeave={() => setIsComparing(false)}
                    onTouchStart={() => setIsComparing(true)}
                    onTouchEnd={() => setIsComparing(false)}
                    title="Hold to compare"
                >
                    <Eye className="w-6 h-6" />
                </Button>
            </div>

            {error && (
                <div className="absolute bottom-4 left-4 bg-red-500 text-white p-2 rounded shadow">
                    Error: {error}
                </div>
            )}
        </div>
    );
}
