import { WorkerMessage, WorkerResponse } from "@/types/worker";
import { invertColors } from "@/core/engine/invert";
import { addGrain } from "@/core/engine/grain"; // Keeping original grain for backward compat if needed, or replacing
import { applyFilmGrain } from "@/core/engine/film-grain";
import { applyGradientMap } from "@/core/engine/gradient-map";
import { applyRadialDistortion } from "@/core/engine/radial-distortion";
import { applyBloom } from "@/core/engine/bloom";
import { applyBrutalism } from "@/core/engine/brutalism";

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
                case 'grain': // Legacy or simple grain
                    addGrain(imageData.data, params.intensity || 0);
                    break;
                case 'film_grain':
                    applyFilmGrain(imageData.data, params.amount || 0, params.warmth || 0, params.iso || 0);
                    break;
                case 'gradient_map':
                    applyGradientMap(imageData.data, params.color1, params.color2, params.blend || 100);
                    break;
                case 'radial_distortion':
                    applyRadialDistortion(imageData, params.amount || 0);
                    break;
                case 'bloom':
                    applyBloom(imageData, params.threshold || 200, params.intensity || 50, params.radius || 10);
                    break;
                case 'brutalism':
                    applyBrutalism(imageData.data, params.threshold || 128, params.color1, params.color2);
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
