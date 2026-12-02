import { type Category, type Service, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { useCallback } from 'react';

/**
 * French text is the translation key. In Arabic the key is looked up in lang/ar.json;
 * missing keys fall back to the French text. `:name` placeholders are replaced.
 */
export function useTrans() {
    const { translations, locale, dir } = usePage<SharedData>().props;

    const t = useCallback(
        (key: string, replace: Record<string, string | number> = {}) => {
            let text = translations?.[key] ?? key;
            for (const [k, v] of Object.entries(replace)) {
                text = text.replaceAll(`:${k}`, String(v));
            }
            return text;
        },
        [translations],
    );

    const intlLocale = locale === 'ar' ? 'ar-DZ' : 'fr-FR';

    const formatDate = useCallback(
        (value: string | null | undefined, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
            value ? new Intl.DateTimeFormat(intlLocale, options).format(new Date(value)) : '—',
        [intlLocale],
    );

    const formatDateTime = useCallback(
        (value: string | null | undefined) =>
            formatDate(value, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
        [formatDate],
    );

    /** Bilingual records (categories, services) carry name_fr / name_ar. */
    const nameOf = useCallback((item?: Pick<Category | Service, 'name_fr' | 'name_ar'> | null) => (item ? (locale === 'ar' ? item.name_ar : item.name_fr) : ''), [locale]);

    return { t, locale, dir, isRtl: dir === 'rtl', formatDate, formatDateTime, nameOf };
}
