import { AvailabilityBadge } from '@/components/library/availability-badge';
import { BookCard } from '@/components/library/book-card';
import { BookCover } from '@/components/library/book-cover';
import { ReserveDialog } from '@/components/library/reserve-dialog';
import { StatusPill } from '@/components/library/status-pill';
import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { copyStatusLabel, copyTone, languageLabel, reservationStatusLabel, reservationTone } from '@/lib/library';
import { type Book, type CopyStatus, type Reservation } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, BookMarked, CalendarDays, Clock, Hash, Languages, MapPin, ScrollText } from 'lucide-react';
import { useState } from 'react';

interface Props {
    book: Book;
    copies: { id: number; barcode: string; status: CopyStatus }[];
    myReservation: Pick<Reservation, 'id' | 'status' | 'pickup_deadline' | 'created_at'> | null;
    hasLoan: boolean;
    canBorrow: { overdue: boolean; quota_reached: boolean };
    rules: { loan_days: number; pickup_hours: number };
    similar: Book[];
}

export default function CatalogShow({ book, copies, myReservation, hasLoan, canBorrow, rules, similar }: Props) {
    const { t, nameOf, formatDateTime } = useTrans();
    const [open, setOpen] = useState(false);
    const available = book.available_copies_count ?? 0;

    const details = [
        { icon: BookMarked, label: t('Édition'), value: [book.edition, book.year].filter(Boolean).join(' · ') },
        { icon: ScrollText, label: t('Éditeur'), value: book.publisher },
        { icon: Hash, label: 'ISBN', value: book.isbn },
        { icon: Languages, label: t('Langue'), value: t(languageLabel[book.language]) },
        { icon: ScrollText, label: t('Pages'), value: book.pages },
        { icon: MapPin, label: t('Emplacement'), value: book.shelf_location },
    ].filter((d) => d.value);

    const blockedReason = canBorrow.overdue
        ? t('Vous avez un livre en retard. Rendez-le avant de réserver à nouveau.')
        : canBorrow.quota_reached
          ? t('Vous avez atteint votre limite de livres.')
          : null;

    return (
        <AppLayout>
            <Head title={book.title} />

            <Link href={route('catalog.index')} className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm">
                <ArrowLeft className="size-4 rtl:rotate-180" /> {t('Retour au catalogue')}
            </Link>

            <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr_340px]">
                <div className="bg-muted/50 rounded-3xl p-6">
                    <BookCover book={book} size="lg" className="mx-auto max-w-[230px] shadow-xl" />
                </div>

                <div className="min-w-0">
                    {book.category && (
                        <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: `${book.category.color}1a`, color: book.category.color }}>
                            <span className="size-2 rounded-full" style={{ backgroundColor: book.category.color }} />
                            {nameOf(book.category)}
                        </span>
                    )}
                    <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight">{book.title}</h1>
                    {book.subtitle && <p className="text-muted-foreground mt-1 text-lg">{book.subtitle}</p>}
                    <p className="mt-2 font-medium">{book.authors}</p>

                    <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                        {details.map((d) => (
                            <div key={d.label} className="flex items-start gap-3">
                                <d.icon className="text-primary mt-0.5 size-4 shrink-0" />
                                <div>
                                    <dt className="text-muted-foreground text-xs">{d.label}</dt>
                                    <dd className="text-sm font-medium">{d.value}</dd>
                                </div>
                            </div>
                        ))}
                    </dl>

                    {book.description && (
                        <div className="mt-6">
                            <h2 className="font-semibold">{t('Résumé')}</h2>
                            <p className="text-muted-foreground mt-2 leading-relaxed whitespace-pre-line">{book.description}</p>
                        </div>
                    )}

                    <div className="mt-8">
                        <h2 className="font-semibold">{t('Exemplaires')}</h2>
                        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                            {copies.map((c) => (
                                <li key={c.id} className="bg-card flex items-center justify-between rounded-xl border px-4 py-3">
                                    <span className="font-mono text-sm" dir="ltr">
                                        {c.barcode}
                                    </span>
                                    <StatusPill tone={copyTone[c.status]}>{t(copyStatusLabel[c.status])}</StatusPill>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <aside className="lg:sticky lg:top-24 lg:self-start">
                    <div className="bg-card rounded-3xl border p-6 shadow-sm">
                        <p className="text-muted-foreground text-sm">{t('Disponibilité')}</p>
                        <p className="mt-1 text-4xl font-bold tabular-nums">
                            {available}
                            <span className="text-muted-foreground text-lg font-medium"> / {book.total_copies_count}</span>
                        </p>
                        <AvailabilityBadge available={available} total={book.total_copies_count} className="mt-2" />

                        <ul className="text-muted-foreground mt-6 space-y-3 border-t pt-5 text-sm">
                            <li className="flex items-center gap-2">
                                <Clock className="text-primary size-4" /> {t('Retrait sous :h h après validation', { h: rules.pickup_hours })}
                            </li>
                            <li className="flex items-center gap-2">
                                <CalendarDays className="text-primary size-4" /> {t('Prêt de :d jours', { d: rules.loan_days })}
                            </li>
                        </ul>

                        <div className="mt-6">
                            {hasLoan ? (
                                <StatusPill tone="success" className="w-full justify-center py-2">
                                    {t('Vous avez ce livre en prêt')}
                                </StatusPill>
                            ) : myReservation ? (
                                <div className="space-y-3">
                                    <div className="bg-accent rounded-xl p-4 text-sm">
                                        <StatusPill tone={reservationTone[myReservation.status]}>{t(reservationStatusLabel[myReservation.status])}</StatusPill>
                                        {myReservation.pickup_deadline && (
                                            <p className="text-accent-foreground mt-2 font-medium">
                                                {t('À retirer avant le :date', { date: formatDateTime(myReservation.pickup_deadline) })}
                                            </p>
                                        )}
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => router.delete(route('reservations.destroy', myReservation.id), { preserveScroll: true })}
                                    >
                                        {t('Annuler ma réservation')}
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <Button size="lg" className="w-full" disabled={available === 0 || !!blockedReason} onClick={() => setOpen(true)}>
                                        {available === 0 ? t('Aucun exemplaire disponible') : t('Réserver ce livre')}
                                    </Button>
                                    {blockedReason && (
                                        <p className="text-warning mt-3 flex gap-2 text-sm">
                                            <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {blockedReason}
                                        </p>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </aside>
            </div>

            {similar.length > 0 && (
                <section className="mt-12">
                    <h2 className="text-lg font-semibold">{t('Dans la même spécialité')}</h2>
                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {similar.map((b) => (
                            <BookCard key={b.id} book={b} onReserve={() => router.visit(route('catalog.show', b.id))} />
                        ))}
                    </div>
                </section>
            )}

            <ReserveDialog book={book} open={open} onOpenChange={setOpen} rules={rules} />
        </AppLayout>
    );
}
