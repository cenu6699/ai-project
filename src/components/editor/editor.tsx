"use client"

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { MainArea } from "./main-area";
import { CanvasPreview } from "./canvas-preview";
import { AVAILABLE_EFFECTS } from "@/data/effects";

export function Editor() {
    const [file, setFile] = useState<File | null>(null);
    const [selectedEffectId, setSelectedEffectId] = useState<string>("invert");
    const [params, setParams] = useState<Record<string, any>>({});
    const [isProcessing, setIsProcessing] = useState(false);

    const handleEffectChange = (id: string) => {
        setSelectedEffectId(id);
        // Reset params when effect changes (optional, or keep if compatible)
        setParams({});
    };

    const handleParamChange = (key: string, value: any) => {
        setParams(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="flex h-screen w-full overflow-hidden bg-background">
            <Sidebar
                effects={AVAILABLE_EFFECTS}
                selectedEffectId={selectedEffectId}
                onEffectChange={handleEffectChange}
                params={params}
                onParamChange={handleParamChange}
                onFileChange={setFile}
                isProcessing={isProcessing}
            />
            <MainArea>
                <CanvasPreview
                    file={file}
                    effectId={selectedEffectId}
                    params={params}
                    onProcessingChange={setIsProcessing}
                />
            </MainArea>
        </div>
    );
}
