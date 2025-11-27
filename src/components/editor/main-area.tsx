interface MainAreaProps {
    children: React.ReactNode;
}

export function MainArea({ children }: MainAreaProps) {
    return (
        <main className="flex-1 flex items-center justify-center bg-background p-4 h-full overflow-hidden">
            <div className="border border-dashed border-muted-foreground/25 rounded-lg w-full h-full flex items-center justify-center overflow-hidden">
                {children}
            </div>
        </main>
    );
}
