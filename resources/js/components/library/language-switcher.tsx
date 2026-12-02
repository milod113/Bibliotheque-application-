import { useTrans } from '@/hooks/use-trans';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';

export function LanguageSwitcher({ className }: { className?: string }) {
    const { locale } = useTrans();

    const switchTo = (next: 'fr' | 'ar') => {
        if (next !== locale) {
            router.post(
                route('locale.update'),
                { locale: next },
                {
                    preserveScroll: true,
                    onSuccess: (page) => {
                        document.documentElement.lang = String(page.props.locale ?? next);
                        document.documentElement.dir = String(page.props.dir ?? (next === 'ar' ? 'rtl' : 'ltr'));
                    },
                },
            );
        }
    };

    return (
        <div role="group" aria-label="Langue / اللغة" className={cn('bg-muted inline-flex items-center rounded-full p-1', className)}>
            {(
                [
                    ['fr', 'FR'],
                    ['ar', 'عربي'],
                ] as const
            ).map(([code, label]) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => switchTo(code)}
                    aria-pressed={locale === code}
                    className={cn(
                        'min-h-8 rounded-full px-3 text-xs font-semibold transition-colors',
                        locale === code ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
