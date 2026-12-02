import { useTrans } from '@/hooks/use-trans';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

export function QuotaMeter({ className, compact = false }: { className?: string; compact?: boolean }) {
    const { library } = usePage<SharedData>().props;
    const { t } = useTrans();
    if (!library) return null;

    const { active_count: used, max_books: max } = library;
    const full = used >= max;

    return (
        <div className={cn('flex items-center gap-3', className)} title={t('Livres réservés ou empruntés')}>
            <div className="flex gap-1" aria-hidden>
                {Array.from({ length: max }).map((_, i) => (
                    <span key={i} className={cn('h-2 w-5 rounded-full', i < used ? (full ? 'bg-warning' : 'bg-chart-2') : 'bg-border')} />
                ))}
            </div>
            <span className={cn('text-xs font-semibold whitespace-nowrap', full ? 'text-warning' : 'text-muted-foreground')}>
                {compact ? `${used}/${max}` : t(':used / :max livres', { used, max })}
            </span>
        </div>
    );
}
