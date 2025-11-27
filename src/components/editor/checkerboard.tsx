import { cn } from "@/lib/utils";

interface CheckerboardBackgroundProps extends React.HTMLAttributes<HTMLDivElement> { }

export function CheckerboardBackground({ className, ...props }: CheckerboardBackgroundProps) {
    return (
        <div
            className={cn("absolute inset-0 -z-10", className)}
            style={{
                backgroundImage: `
          conic-gradient(
            #e5e7eb 0.25turn,
            transparent 0.25turn 0.5turn,
            #e5e7eb 0.5turn 0.75turn,
            transparent 0.75turn
          )
        `,
                backgroundSize: "20px 20px",
                backgroundPosition: "0 0, 10px 10px",
            }}
            {...props}
        />
    );
}
