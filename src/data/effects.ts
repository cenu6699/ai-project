import { EffectDefinition } from "@/types/effect";

export const AVAILABLE_EFFECTS: EffectDefinition[] = [
    {
        id: "invert",
        name: "Invert Colors",
        description: "Inverts the colors of the image.",
        parameters: [],
        workerHandler: "invert",
    },
    {
        id: "grain",
        name: "Film Grain",
        description: "Adds random noise to simulate film grain.",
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
