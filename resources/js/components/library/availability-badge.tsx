import { useTrans } from '@/hooks/use-trans';
import { StatusPill } from './status-pill';

export function AvailabilityBadge({ available = 0, total = 0, className }: { available?: number; total?: number; className?: string }) {
    const { t } = useTrans();

    if (available <= 0) {
        return (
            <StatusPill tone="danger" className={className}>
                {t('Indisponible')}
            </StatusPill>
        );
    }

    return (
        <StatusPill tone={available === 1 ? 'warning' : 'success'} className={className}>
            {t(':available sur :total disponible(s)', { available, total })}
        </StatusPill>
    );
}
