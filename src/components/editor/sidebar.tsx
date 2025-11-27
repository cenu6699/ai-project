import { EffectDefinition } from "@/types/effect";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";

interface SidebarProps {
    effects: EffectDefinition[];
    selectedEffectId: string;
    onEffectChange: (id: string) => void;
    params: Record<string, any>;
    onParamChange: (key: string, value: any) => void;
    onFileChange: (file: File) => void;
}

export function Sidebar({
    effects,
    selectedEffectId,
    onEffectChange,
    params,
    onParamChange,
    onFileChange
}: SidebarProps) {
    const selectedEffect = effects.find(e => e.id === selectedEffectId);

    return (
        <aside className="w-80 border-r bg-muted/40 flex flex-col h-full">
            <div className="p-4 border-b space-y-4">
                <h2 className="font-semibold">Image</h2>
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="picture">Upload Image</Label>
                    <input
                        id="picture"
                        type="file"
                        accept="image/*"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onFileChange(file);
                        }}
                    />
                </div>
            </div>

            <div className="p-4 border-b">
                <h2 className="font-semibold mb-4">Effects</h2>
                <RadioGroup value={selectedEffectId} onValueChange={onEffectChange}>
                    {effects.map((effect) => (
                        <div key={effect.id} className="flex items-center space-x-2">
                            <RadioGroupItem value={effect.id} id={effect.id} />
                            <Label htmlFor={effect.id}>{effect.name}</Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>

            <div className="flex-1 p-4 overflow-auto">
                <h2 className="font-semibold mb-4">Parameters</h2>
                {selectedEffect?.parameters.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No parameters for this effect.</p>
                ) : (
                    <div className="space-y-6">
                        {selectedEffect?.parameters.map((param) => (
                            <div key={param.id} className="space-y-2">
                                <div className="flex justify-between">
                                    <Label htmlFor={param.id}>{param.label}</Label>
                                    <span className="text-xs text-muted-foreground">
                                        {params[param.id] ?? param.defaultValue}
                                    </span>
                                </div>
                                {param.type === "slider" && (
                                    <Slider
                                        id={param.id}
                                        min={param.min}
                                        max={param.max}
                                        step={param.step}
                                        value={[params[param.id] ?? param.defaultValue]}
                                        onValueChange={(value) => onParamChange(param.id, value[0])}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </aside>
    );
}
