import { cn } from '@/lib/utils';
import { type Paginated } from '@/types';
import { Link } from '@inertiajs/react';

export function Pagination({ meta }: { meta: Paginated<unknown> }) {
    if (meta.last_page <= 1) return null;

    return (
        <nav className="flex flex-wrap items-center justify-center gap-1 pt-4" aria-label="Pagination">
            {meta.links.map((link, i) => {
                const label = link.label.replace('&laquo;', '‹').replace('&raquo;', '›').replace(/Previous|Next|pagination\.\w+/g, '').trim() || (i === 0 ? '‹' : '›');
                return link.url ? (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        className={cn(
                            'flex min-h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors',
                            link.active ? 'bg-primary text-primary-foreground' : 'hover:bg-accent text-muted-foreground',
                            (i === 0 || i === meta.links.length - 1) && 'rtl:rotate-180',
                        )}
                    >
                        {label}
                    </Link>
                ) : (
                    <span key={i} className={cn('text-muted-foreground/50 flex min-h-9 min-w-9 items-center justify-center px-3 text-sm', (i === 0 || i === meta.links.length - 1) && 'rtl:rotate-180')}>
                        {label}
                    </span>
                );
            })}
        </nav>
    );
}
