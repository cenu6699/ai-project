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

    return {
        processImage,
        isProcessing,
        error
    };
}
