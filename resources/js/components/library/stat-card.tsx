import { type Tone, toneClasses } from '@/lib/library';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { type LucideIcon } from 'lucide-react';

export function StatCard({ label, value, icon: Icon, tone = 'info', href, hint }: { label: string; value: number | string; icon: LucideIcon; tone?: Tone; href?: string; hint?: string }) {
    const body = (
        <div className="bg-card flex h-full items-start gap-4 rounded-2xl border p-5 transition-shadow hover:shadow-md">
            <div className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl', toneClasses[tone])}>
                <Icon className="size-5" />
            </div>
            <div className="min-w-0">
                <p className="text-muted-foreground text-sm">{label}</p>
                <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
                {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
            </div>
        </div>
    );

    return href ? (
        <Link href={href} className="focus-visible:ring-ring rounded-2xl focus-visible:ring-2 focus-visible:outline-none">
            {body}
        </Link>
    ) : (
        body
    );
}
