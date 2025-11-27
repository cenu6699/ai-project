import { useEffect, useRef, useState, useCallback } from 'react';
import { WorkerMessage, WorkerResponse } from '@/types/worker';

export function useImageProcessor() {
    const workerRef = useRef<Worker | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Initialize worker
        workerRef.current = new Worker(new URL('@/core/workers/image.worker.ts', import.meta.url));

        return () => {
            workerRef.current?.terminate();
        };
    }, []);

    const processImage = useCallback((
        imageData: ImageData,
        effectId: string,
        params: Record<string, any>
    ): Promise<ImageData> => {
        return new Promise((resolve, reject) => {
            if (!workerRef.current) {
                reject(new Error('Worker not initialized'));
                return;
            }

            setIsProcessing(true);
            setError(null);

            const handleMessage = (event: MessageEvent<WorkerResponse>) => {
                const { type } = event.data;

                if (type === 'IMAGE_PROCESSED') {
                    setIsProcessing(false);
                    // Cleanup listener
                    workerRef.current?.removeEventListener('message', handleMessage);
                    resolve(event.data.payload);
                } else if (type === 'ERROR') {
                    setIsProcessing(false);
                    setError(event.data.error);
                    workerRef.current?.removeEventListener('message', handleMessage);
                    reject(new Error(event.data.error));
                }
            };

            workerRef.current.addEventListener('message', handleMessage);

            const message: WorkerMessage = {
                type: 'PROCESS_IMAGE',
                payload: {
                    imageData,
                    effectId,
                    params
                }
            };

            workerRef.current.postMessage(message);
        });
    }, []);

    const processImageHighRes = useCallback(async (
        imageData: ImageData,
        effectId: string,
        params: Record<string, any>
    ): Promise<ImageData> => {
        // 1. Check dimensions and scale if needed
        const MAX_DIMENSION = 4000;
        let dataToProcess = imageData;

        if (imageData.width > MAX_DIMENSION || imageData.height > MAX_DIMENSION) {
            const ratio = Math.min(MAX_DIMENSION / imageData.width, MAX_DIMENSION / imageData.height);
            const newWidth = Math.round(imageData.width * ratio);
            const newHeight = Math.round(imageData.height * ratio);

            const offscreen = new OffscreenCanvas(newWidth, newHeight);
            const ctx = offscreen.getContext('2d');
            if (!ctx) throw new Error('Failed to create offscreen context');

            // Draw original data to offscreen canvas to scale
            const tempCanvas = new OffscreenCanvas(imageData.width, imageData.height);
            const tempCtx = tempCanvas.getContext('2d');
            if (!tempCtx) throw new Error('Failed to create temp context');
            tempCtx.putImageData(imageData, 0, 0);

            ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
            dataToProcess = ctx.getImageData(0, 0, newWidth, newHeight);
        }

        // 2. Process using existing worker logic
        // We reuse processImage but manage state locally if needed, or just let it handle global isProcessing
        // Ideally export shouldn't block main UI preview, but for now sharing state is acceptable
        return processImage(dataToProcess, effectId, params);
    }, [processImage]);

    return {
        processImage,
        processImageHighRes,
        isProcessing,
        error
    };
}
