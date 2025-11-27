export interface EffectParam {
    id: string;
    label: string;
    type: 'slider' | 'toggle' | 'select' | 'color';
    defaultValue: any;
    min?: number;
    max?: number;
    step?: number;
    options?: { label: string; value: string }[];
}

export interface EffectDefinition {
    id: string; // e.g., 'halftone'
    name: string; // e.g., 'Halftone'
    description: string;
    icon: string;
    parameters: EffectParam[];
    // The worker function name to invoke
    workerHandler: string;
}
