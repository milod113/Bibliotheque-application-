import { BookCard } from '@/components/library/book-card';
import { EmptyState } from '@/components/library/empty-state';
import { Pagination } from '@/components/library/pagination';
import { QuotaMeter } from '@/components/library/quota-meter';
import { ReserveDialog } from '@/components/library/reserve-dialog';
import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type Book, type Category, type Paginated, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { BookX, Search, SlidersHorizontal, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Props {
    books: Paginated<Book>;
    categories: Category[];
    filters: { q: string; categorie: number | null; langue: string | null; disponible: boolean };
    myBookIds: number[];
}

export default function CatalogIndex({ books, categories, filters, myBookIds }: Props) {
    const { t, nameOf } = useTrans();
    const { library } = usePage<SharedData>().props;
    const [query, setQuery] = useState(filters.q);
    const [selected, setSelected] = useState<Book | null>(null);

    const quotaReached = !!library && library.active_count >= library.max_books;

    const apply = (changes: Partial<Props['filters']>) => {
        const next = { ...filters, q: query, ...changes };
        router.get(
            route('catalog.index'),
            {
                q: next.q || undefined,
                categorie: next.categorie || undefined,
                langue: next.langue || undefined,
                disponible: next.disponible ? 1 : undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        apply({ q: query });
    };

    const hasFilters = !!(filters.q || filters.categorie || filters.langue || filters.disponible);

    return (
        <AppLayout>
            <Head title={t('Catalogue')} />

            <section className="from-primary relative overflow-hidden rounded-3xl bg-gradient-to-br to-[hsl(188,75%,30%)] px-6 py-10 text-white sm:px-10 sm:py-12">
                <div className="absolute -end-20 -top-24 size-80 rounded-full bg-white/5" />
                <div className="absolute end-40 -bottom-32 size-72 rounded-full bg-white/5" />
                <div className="relative max-w-2xl">
                    <p className="text-sm font-medium text-white/75">{t('Bibliothèque médicale du CHU')}</p>
                    <h1 className="mt-2 text-3xl leading-tight font-bold sm:text-4xl">{t('Trouvez le bon livre et réservez-le en un clic')}</h1>
                    <p className="mt-3 text-white/80">{t('Consultez la disponibilité en temps réel, réservez, puis retirez votre livre au comptoir.')}</p>

                    <form onSubmit={submit} className="mt-6 flex gap-2 rounded-2xl bg-white p-2 shadow-xl" role="search">
                        <div className="relative flex-1">
                            <Search className="text-muted-foreground absolute start-3 top-1/2 size-5 -translate-y-1/2" />
                            <label htmlFor="q" className="sr-only">
                                {t('Rechercher')}
                            </label>
                            <input
                                id="q"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={t('Titre, auteur, ISBN…')}
                                className="h-12 w-full rounded-xl bg-transparent ps-11 pe-3 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none"
                            />
                        </div>
                        <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
                            {t('Rechercher')}
                        </Button>
                    </form>
                </div>
                {library && (
                    <div className="relative mt-6 inline-flex items-center gap-3 rounded-full bg-white/15 px-4 py-2 backdrop-blur [&_span]:text-white">
                        <QuotaMeter />
                    </div>
                )}
            </section>

            <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
                <CategoryChip active={!filters.categorie} onClick={() => apply({ categorie: null })}>
                    {t('Toutes les spécialités')}
                </CategoryChip>
                {categories.map((c) => (
                    <CategoryChip key={c.id} active={filters.categorie === c.id} color={c.color} onClick={() => apply({ categorie: c.id })}>
                        {nameOf(c)}
                        <span className="opacity-60">{c.books_count}</span>
                    </CategoryChip>
                ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
                <p className="text-muted-foreground me-auto text-sm">
                    <span className="text-foreground font-semibold">{books.total}</span> {t('ouvrage(s)')}
                </p>
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="text-muted-foreground size-4" />
                    <label htmlFor="langue" className="sr-only">
                        {t('Langue')}
                    </label>
                    <select
                        id="langue"
                        value={filters.langue ?? ''}
                        onChange={(e) => apply({ langue: e.target.value || null })}
                        className="border-input bg-background h-9 rounded-lg border px-3 text-sm"
                    >
                        <option value="">{t('Toutes les langues')}</option>
                        <option value="fr">{t('Français')}</option>
                        <option value="en">{t('Anglais')}</option>
                        <option value="ar">{t('Arabe')}</option>
                    </select>
                </div>
                <label className="bg-background flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm">
                    <input type="checkbox" checked={filters.disponible} onChange={(e) => apply({ disponible: e.target.checked })} className="accent-primary size-4" />
                    {t('Disponibles seulement')}
                </label>
                {hasFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setQuery('');
                            router.get(route('catalog.index'));
                        }}
                    >
                        <X /> {t('Effacer')}
                    </Button>
                )}
            </div>

            {quotaReached && (
                <div className="border-warning/30 bg-warning-soft text-warning mt-4 rounded-xl border px-4 py-3 text-sm font-medium">
                    {t('Vous avez atteint la limite de :max livres. Rendez un livre ou annulez une réservation pour en réserver un autre.', {
                        max: library!.max_books,
                    })}
                </div>
            )}

            {books.data.length ? (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {books.data.map((book) => (
                        <BookCard key={book.id} book={book} mine={myBookIds.includes(book.id)} blocked={quotaReached} onReserve={setSelected} />
                    ))}
                </div>
            ) : (
                <div className="mt-6">
                    <EmptyState icon={BookX} title={t('Aucun livre trouvé')}>
                        {t('Essayez un autre mot-clé ou retirez des filtres.')}
                    </EmptyState>
                </div>
            )}

            <Pagination meta={books} />

            <ReserveDialog book={selected} open={!!selected} onOpenChange={(open) => !open && setSelected(null)} />
        </AppLayout>
    );
}

function CategoryChip({ active, color, onClick, children }: { active: boolean; color?: string; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cn(
                'flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
                active ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:border-primary/40',
            )}
        >
            {color && <span className="size-2.5 rounded-full" style={{ backgroundColor: active ? 'white' : color }} />}
            {children}
        </button>
    );
}
