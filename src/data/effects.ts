import { EffectDefinition } from "@/types/effect";

export const AVAILABLE_EFFECTS: EffectDefinition[] = [
    {
        id: "invert",
        name: "Invert",
        description: "Inverts the colors of the image.",
        icon: "zap",
        parameters: [],
        workerHandler: "invert",
    },
    {
        id: "grain",
        name: "Film Grain",
        description: "Adds random noise to simulate film grain.",
        icon: "spray-can",
        parameters: [
            {
                id: "intensity",
                label: "Intensity",
                type: "slider",
                defaultValue: 20,
                min: 0,
                max: 100,
                step: 1,
            },
        ],
        workerHandler: "grain",
    },
];
