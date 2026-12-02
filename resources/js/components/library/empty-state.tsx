import { type LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center">
            <div className="bg-accent text-primary mb-4 flex size-12 items-center justify-center rounded-full">
                <Icon className="size-6" />
            </div>
            <p className="font-semibold">{title}</p>
            {children && <div className="text-muted-foreground mt-1 max-w-sm text-sm">{children}</div>}
        </div>
    );
}
