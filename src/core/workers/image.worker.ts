import { WorkerMessage, WorkerResponse } from "@/types/worker";
import { invertColors } from "@/core/engine/invert";
import { addGrain } from "@/core/engine/grain";

self.onmessage = (event: MessageEvent<WorkerMessage>) => {
    const { type, payload } = event.data;

    if (type === 'PROCESS_IMAGE') {
        try {
            const { imageData, effectId, params } = payload;

            console.log(`Processing effect: ${effectId}`, params);

            switch (effectId) {
                case 'invert':
                    invertColors(imageData.data);
                    break;
                case 'grain':
                    addGrain(imageData.data, params.intensity || 0);
                    break;
                default:
                    console.warn(`Unknown effect: ${effectId}`);
                    break;
            }

            const response: WorkerResponse = {
                type: 'IMAGE_PROCESSED',
                payload: imageData
            };

            self.postMessage(response);
        } catch (error) {
            const response: WorkerResponse = {
                type: 'ERROR',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
            self.postMessage(response);
        }
    }
};
