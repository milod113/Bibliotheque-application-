import { BookCover } from '@/components/library/book-cover';
import { EmptyState } from '@/components/library/empty-state';
import { Pagination } from '@/components/library/pagination';
import { StatusPill } from '@/components/library/status-pill';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { reservationStatusLabel, reservationTone } from '@/lib/library';
import { type Book, type Loan, type Paginated, type Reservation } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { History } from 'lucide-react';

export default function ReaderHistory({ loans, reservations }: { loans: Paginated<Loan>; reservations: Reservation[] }) {
    const { t, formatDate } = useTrans();

    return (
        <AppLayout>
            <Head title={t('Historique')} />
            <h1 className="text-2xl font-bold">{t('Mon historique')}</h1>

            <div className="mt-6 grid gap-8 lg:grid-cols-3">
                <section className="lg:col-span-2">
                    <h2 className="font-semibold">{t('Livres empruntés')}</h2>
                    <div className="mt-4 space-y-3">
                        {loans.data.length === 0 && <EmptyState icon={History} title={t('Aucun prêt terminé pour le moment')} />}
                        {loans.data.map((loan) => {
                            const book = loan.copy!.book as Book;
                            return (
                                <article key={loan.id} className="bg-card flex items-center gap-4 rounded-2xl border p-4">
                                    <BookCover book={book} size="sm" className="w-12 shrink-0" />
                                    <div className="min-w-0 flex-1">
                                        <Link href={route('catalog.show', book.id)} className="hover:text-primary font-semibold">
                                            {book.title}
                                        </Link>
                                        <p className="text-muted-foreground text-sm">
                                            {formatDate(loan.loaned_at)} → {formatDate(loan.returned_at)}
                                        </p>
                                    </div>
                                    <StatusPill tone="neutral">{t('Rendu')}</StatusPill>
                                </article>
                            );
                        })}
                    </div>
                    <Pagination meta={loans} />
                </section>

                <section>
                    <h2 className="font-semibold">{t('Réservations closes')}</h2>
                    <ul className="mt-4 space-y-2">
                        {reservations.length === 0 && <li className="text-muted-foreground text-sm">{t('Aucune.')}</li>}
                        {reservations.map((r) => (
                            <li key={r.id} className="bg-card rounded-xl border p-3">
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-medium">{r.book?.title}</p>
                                    <StatusPill tone={reservationTone[r.status]}>{t(reservationStatusLabel[r.status])}</StatusPill>
                                </div>
                                <p className="text-muted-foreground mt-1 text-xs">{formatDate(r.created_at)}</p>
                                {r.reject_reason && <p className="text-muted-foreground mt-1 text-xs">{t('Motif : :r', { r: r.reject_reason })}</p>}
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </AppLayout>
    );
}
