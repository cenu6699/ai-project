import { EffectDefinition } from "@/types/effect";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Loader2, Zap, SprayCan, Film, Palette, CircleDot, Sun, Square, LucideIcon } from "lucide-react";

interface SidebarProps {
    effects: EffectDefinition[];
    selectedEffectId: string;
    onEffectChange: (id: string) => void;
    params: Record<string, any>;
    onParamChange: (key: string, value: any) => void;
    onFileChange: (file: File) => void;
    isProcessing?: boolean;
}

const iconMap: Record<string, LucideIcon> = {
    "zap": Zap,
    "spray-can": SprayCan,
    "film": Film,
    "palette": Palette,
    "circle-dot": CircleDot,
    "sun": Sun,
    "square": Square,
};

export function Sidebar({
    effects,
    selectedEffectId,
    onEffectChange,
    params,
    onParamChange,
    onFileChange,
    isProcessing
}: SidebarProps) {
    const selectedEffect = effects.find(e => e.id === selectedEffectId);

    return (
        <aside className="flex h-screen w-80 flex-col border-r bg-card text-card-foreground">
            {/* 1. Header */}
            <div className="p-4 border-b space-y-4 flex-none">
                <h2 className="font-semibold flex items-center justify-between">
                    VibeEngine
                    {isProcessing && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </h2>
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

            {/* 2. Scrollable Effect Grid */}
            <div className="flex-1 overflow-y-auto p-4">
                <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wider">Effects</h3>
                <div className="grid grid-cols-2 gap-3">
                    {effects.map((effect) => {
                        const Icon = iconMap[effect.icon] || Zap;
                        const isActive = selectedEffectId === effect.id;
                        return (
                            <div
                                key={effect.id}
                                className={cn(
                                    "cursor-pointer rounded-lg border p-4 flex flex-col items-center gap-2 transition-all duration-200 hover:bg-muted/50",
                                    isActive
                                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary"
                                        : "border-transparent bg-muted/20"
                                )}
                                onClick={() => onEffectChange(effect.id)}
                            >
                                <Icon className="h-6 w-6" />
                                <span className="text-xs font-medium">{effect.name}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 3. Fixed Controls Panel */}
            <div className="flex-none border-t bg-background p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-10">
                <h3 className="font-semibold mb-4 text-sm text-muted-foreground uppercase tracking-wider">
                    {selectedEffect?.name} Controls
                </h3>
                {selectedEffect?.parameters.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic text-center py-4">No parameters to adjust.</p>
                ) : (
                    <div className="space-y-6">
                        {selectedEffect?.parameters.map((param) => (
                            <div key={param.id} className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <Label htmlFor={param.id} className="text-sm font-medium">{param.label}</Label>
                                </div>
                                {param.type === "slider" && (
                                    <div className="flex items-center gap-4">
                                        <Slider
                                            id={param.id}
                                            min={param.min}
                                            max={param.max}
                                            step={param.step}
                                            value={[params[param.id] ?? param.defaultValue]}
                                            onValueChange={(value) => onParamChange(param.id, value[0])}
                                            className="flex-1"
                                        />
                                        <Input
                                            type="number"
                                            value={params[param.id] ?? param.defaultValue}
                                            onChange={(e) => {
                                                const val = parseFloat(e.target.value);
                                                if (!isNaN(val)) {
                                                    onParamChange(param.id, val);
                                                }
                                            }}
                                            className="w-16 h-8 text-right font-mono text-xs"
                                            min={param.min}
                                            max={param.max}
                                            step={param.step}
                                        />
                                    </div>
                                )}
                                {param.type === "color" && (
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1 flex items-center gap-2">
                                            <input
                                                type="color"
                                                id={param.id}
                                                value={params[param.id] ?? param.defaultValue}
                                                onChange={(e) => onParamChange(param.id, e.target.value)}
                                                className="h-10 w-full cursor-pointer rounded-md border border-input bg-background p-1"
                                            />
                                        </div>
                                        <Input
                                            type="text"
                                            value={params[param.id] ?? param.defaultValue}
                                            onChange={(e) => onParamChange(param.id, e.target.value)}
                                            className="w-24 h-10 font-mono text-xs"
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </aside>
    );
}
