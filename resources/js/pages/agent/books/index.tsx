import { AvailabilityBadge } from '@/components/library/availability-badge';
import { BookCover } from '@/components/library/book-cover';
import { EmptyState } from '@/components/library/empty-state';
import { PageHeader } from '@/components/library/page-header';
import { Pagination } from '@/components/library/pagination';
import { SearchInput } from '@/components/library/search-input';
import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { languageLabel } from '@/lib/library';
import { type Book, type Category, type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { BookCopy, Pencil, Plus } from 'lucide-react';

interface Props {
    books: Paginated<Book>;
    categories: Category[];
    filters: { q: string; categorie: string | null };
}

export default function BooksIndex({ books, categories, filters }: Props) {
    const { t, nameOf } = useTrans();
    const go = (params: Partial<Props['filters']>) => router.get(route('agent.books.index'), { ...filters, ...params }, { preserveState: true, replace: true });

    return (
        <AppLayout breadcrumbs={[{ title: t('Catalogue'), href: route('agent.books.index') }]}>
            <Head title={t('Catalogue')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={t('Catalogue')}
                    description={t(':n titre(s) dans la bibliothèque', { n: books.total })}
                    actions={
                        <Button asChild>
                            <Link href={route('agent.books.create')}>
                                <Plus /> {t('Ajouter un livre')}
                            </Link>
                        </Button>
                    }
                />

                <div className="flex flex-wrap gap-3">
                    <SearchInput value={filters.q} label={t('Rechercher')} placeholder={t('Titre, auteur, ISBN…')} onSearch={(q) => go({ q })} />
                    <select
                        aria-label={t('Spécialité')}
                        value={filters.categorie ?? ''}
                        onChange={(e) => go({ categorie: e.target.value || null })}
                        className="border-input bg-background h-10 rounded-lg border px-3 text-sm"
                    >
                        <option value="">{t('Toutes les spécialités')}</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {nameOf(c)}
                            </option>
                        ))}
                    </select>
                </div>

                {books.data.length === 0 ? (
                    <EmptyState icon={BookCopy} title={t('Aucun livre trouvé')} />
                ) : (
                    <div className="bg-card overflow-x-auto rounded-2xl border">
                        <table className="w-full min-w-[760px] text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                                <tr>
                                    <th className="px-4 py-3 text-start font-medium">{t('Livre')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Spécialité')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Langue')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Emplacement')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Disponibilité')}</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {books.data.map((book) => (
                                    <tr key={book.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <BookCover book={book} size="sm" className="w-9 shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="font-medium">{book.title}</p>
                                                    <p className="text-muted-foreground text-xs">{book.authors}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex items-center gap-2">
                                                <span className="size-2 rounded-full" style={{ backgroundColor: book.category?.color }} />
                                                {nameOf(book.category)}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3">{t(languageLabel[book.language])}</td>
                                        <td className="text-muted-foreground px-4 py-3">{book.shelf_location ?? '—'}</td>
                                        <td className="px-4 py-3">
                                            <AvailabilityBadge available={book.available_copies_count} total={book.total_copies_count} />
                                        </td>
                                        <td className="px-4 py-3 text-end">
                                            <Button size="sm" variant="ghost" asChild>
                                                <Link href={route('agent.books.edit', book.id)}>
                                                    <Pencil /> {t('Modifier')}
                                                </Link>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination meta={books} />
            </div>
        </AppLayout>
    );
}
