import { useTrans } from '@/hooks/use-trans';
import { cn } from '@/lib/utils';
import { type ReservationStatus } from '@/types';
import { Check } from 'lucide-react';

const steps: { key: ReservationStatus; label: string }[] = [
    { key: 'pending', label: 'Envoyée' },
    { key: 'validated', label: 'Validée' },
    { key: 'loaned', label: 'Retirée' },
    { key: 'returned', label: 'Rendue' },
];

/** pending → validated → loaned → returned, as a small progress line. */
export function ReservationSteps({ status }: { status: ReservationStatus }) {
    const { t } = useTrans();
    const current = steps.findIndex((s) => s.key === status);

    return (
        <ol className="flex items-center gap-2">
            {steps.map((step, i) => {
                const done = i < current || status === 'returned';
                const active = i === current && status !== 'returned';
                return (
                    <li key={step.key} className="flex flex-1 items-center gap-2 last:flex-none">
                        <span className="flex items-center gap-1.5">
                            <span
                                className={cn(
                                    'flex size-5 items-center justify-center rounded-full text-[10px] font-bold',
                                    done ? 'bg-chart-2 text-white' : active ? 'bg-primary ring-primary/20 text-white ring-4' : 'bg-muted text-muted-foreground',
                                )}
                            >
                                {done ? <Check className="size-3" /> : i + 1}
                            </span>
                            <span className={cn('text-xs whitespace-nowrap', active ? 'text-foreground font-semibold' : 'text-muted-foreground')}>{t(step.label)}</span>
                        </span>
                        {i < steps.length - 1 && <span className={cn('h-0.5 flex-1 rounded-full', done ? 'bg-chart-2' : 'bg-border')} />}
                    </li>
                );
            })}
        </ol>
    );
}
