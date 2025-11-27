export type WorkerMessage = {
    type: 'PROCESS_IMAGE';
    payload: {
        imageData: ImageData;
        effectId: string;
        params: Record<string, any>;
    };
};

export type WorkerResponse =
    | {
        type: 'IMAGE_PROCESSED';
        payload: ImageData;
    }
    | {
        type: 'ERROR';
        error: string;
    };
