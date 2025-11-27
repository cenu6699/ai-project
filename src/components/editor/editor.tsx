"use client"

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { MainArea } from "./main-area";
import { CanvasPreview } from "./canvas-preview";
import { AVAILABLE_EFFECTS } from "@/data/effects";

export function Editor() {
    const [file, setFile] = useState<File | null>(null);
    const [selectedEffectId, setSelectedEffectId] = useState<string>(AVAILABLE_EFFECTS[0].id);
    const [params, setParams] = useState<Record<string, any>>({});

    const handleParamChange = (key: string, value: any) => {
        setParams(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="flex h-screen w-full overflow-hidden">
            <Sidebar
                effects={AVAILABLE_EFFECTS}
                selectedEffectId={selectedEffectId}
                onEffectChange={setSelectedEffectId}
                params={params}
                onParamChange={handleParamChange}
                onFileChange={setFile}
            />
            <MainArea>
                <CanvasPreview
                    file={file}
                    effectId={selectedEffectId}
                    params={params}
                />
            </MainArea>
        </div>
    );
}
