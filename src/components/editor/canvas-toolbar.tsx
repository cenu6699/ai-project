import { Button } from "@/components/ui/button";
import { Download, Copy, Loader2, Check } from "lucide-react";
import { useState } from "react";

interface CanvasToolbarProps {
    onDownload: () => void;
    onCopy: () => void;
    isExporting: boolean;
}

export function CanvasToolbar({ onDownload, onCopy, isExporting }: CanvasToolbarProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        onCopy();
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="absolute top-6 right-20 z-10 flex gap-2">
            <Button
                variant="secondary"
                size="icon"
                className="rounded-full shadow-lg w-12 h-12"
                onClick={handleCopy}
                disabled={isExporting}
                title="Copy to Clipboard"
            >
                {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
            </Button>
            <Button
                variant="default"
                size="icon"
                className="rounded-full shadow-lg w-12 h-12"
                onClick={onDownload}
                disabled={isExporting}
                title="Download PNG"
            >
                {isExporting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <Download className="w-5 h-5" />
                )}
            </Button>
        </div>
    );
}
