import { cn } from '@/lib/utils';

export function FilterTabs<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; count?: number }[]; onChange: (v: T) => void }) {
    return (
        <div className="bg-muted flex gap-1 overflow-x-auto rounded-xl p-1" role="tablist">
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="tab"
                    aria-selected={value === o.value}
                    onClick={() => onChange(o.value)}
                    className={cn(
                        'flex min-h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
                        value === o.value ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {o.label}
                    {o.count !== undefined && <span className="bg-muted-foreground/10 rounded-full px-1.5 text-xs tabular-nums">{o.count}</span>}
                </button>
            ))}
        </div>
    );
}
