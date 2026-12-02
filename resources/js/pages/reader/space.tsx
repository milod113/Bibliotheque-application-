import { BookCover } from '@/components/library/book-cover';
import { EmptyState } from '@/components/library/empty-state';
import { ReservationSteps } from '@/components/library/reservation-steps';
import { StatusPill } from '@/components/library/status-pill';
import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { reservationStatusLabel, reservationTone } from '@/lib/library';
import { cn } from '@/lib/utils';
import { type AppNotification, type Book, type Loan, type Reservation, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Bell, BookOpen, CalendarClock, CheckCheck, Clock, Library } from 'lucide-react';

interface Props {
    reservations: Reservation[];
    loans: Loan[];
    notifications: AppNotification[];
    stats: { total_loans: number; returned: number };
}

export default function ReaderSpace({ reservations, loans, notifications, stats }: Props) {
    const { auth, library } = usePage<SharedData>().props;
    const { t, formatDate, formatDateTime } = useTrans();
    const used = library?.active_count ?? 0;
    const max = library?.max_books ?? 3;
    const unread = notifications.filter((n) => !n.read).length;

    return (
        <AppLayout>
            <Head title={t('Mon espace')} />

            <div className="grid gap-6 lg:grid-cols-3">
                <section className="from-primary relative overflow-hidden rounded-3xl bg-gradient-to-br to-[hsl(188,75%,30%)] p-6 text-white lg:col-span-2">
                    <div className="absolute -end-16 -top-16 size-56 rounded-full bg-white/10" />
                    <p className="text-sm text-white/75">{t('Bonjour')}</p>
                    <h1 className="text-2xl font-bold">{auth.user.name}</h1>
                    <div className="mt-6 flex flex-wrap items-end gap-8">
                        <div>
                            <p className="text-sm text-white/75">{t('Livres en cours')}</p>
                            <p className="text-5xl font-bold tabular-nums">
                                {used}
                                <span className="text-2xl text-white/60">/{max}</span>
                            </p>
                        </div>
                        <div className="flex flex-1 gap-2 pb-3" aria-hidden>
                            {Array.from({ length: max }).map((_, i) => (
                                <span key={i} className={cn('h-3 flex-1 rounded-full', i < used ? 'bg-white' : 'bg-white/20')} />
                            ))}
                        </div>
                    </div>
                    <p className="mt-4 text-sm text-white/80">
                        {used >= max
                            ? t('Limite atteinte : rendez un livre pour en réserver un autre.')
                            : t('Vous pouvez encore réserver :n livre(s).', { n: max - used })}
                    </p>
                </section>

                <section className="grid grid-cols-2 gap-4 lg:grid-cols-1">
                    <div className="bg-card rounded-3xl border p-5">
                        <p className="text-muted-foreground text-sm">{t('Prêts au total')}</p>
                        <p className="mt-1 text-3xl font-bold tabular-nums">{stats.total_loans}</p>
                    </div>
                    <div className="bg-card rounded-3xl border p-5">
                        <p className="text-muted-foreground text-sm">{t('Livres rendus')}</p>
                        <p className="mt-1 text-3xl font-bold tabular-nums">{stats.returned}</p>
                    </div>
                </section>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-3">
                <div className="space-y-8 lg:col-span-2">
                    <section>
                        <h2 className="flex items-center gap-2 text-lg font-semibold">
                            <BookOpen className="text-primary size-5" /> {t('Mes prêts en cours')}
                        </h2>
                        <div className="mt-4 space-y-3">
                            {loans.length === 0 && <EmptyState icon={BookOpen} title={t('Aucun prêt en cours')} />}
                            {loans.map((loan) => {
                                const book = loan.copy!.book as Book;
                                const late = loan.is_overdue;
                                const soon = !late && (loan.days_left ?? 99) <= 2;
                                return (
                                    <article key={loan.id} className={cn('bg-card flex gap-4 rounded-2xl border p-4', late && 'border-destructive/40')}>
                                        <BookCover book={book} size="sm" className="w-16 shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <Link href={route('catalog.show', book.id)} className="hover:text-primary font-semibold">
                                                {book.title}
                                            </Link>
                                            <p className="text-muted-foreground text-sm">{book.authors}</p>
                                            <p className="text-muted-foreground mt-2 text-xs">
                                                {t('Emprunté le :date', { date: formatDate(loan.loaned_at) })} ·{' '}
                                                <span dir="ltr" className="font-mono">
                                                    {loan.copy!.barcode}
                                                </span>
                                            </p>
                                        </div>
                                        <div className="text-end">
                                            <StatusPill tone={late ? 'danger' : soon ? 'warning' : 'success'}>
                                                {late
                                                    ? t('En retard de :n j', { n: Math.abs(loan.days_left ?? 0) })
                                                    : loan.days_left === 0
                                                      ? t("À rendre aujourd'hui")
                                                      : t('Encore :n j', { n: loan.days_left ?? 0 })}
                                            </StatusPill>
                                            <p className="text-muted-foreground mt-2 text-xs">{t('Retour le :date', { date: formatDate(loan.due_at) })}</p>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>

                    <section>
                        <h2 className="flex items-center gap-2 text-lg font-semibold">
                            <CalendarClock className="text-primary size-5" /> {t('Mes réservations')}
                        </h2>
                        <div className="mt-4 space-y-3">
                            {reservations.length === 0 && (
                                <EmptyState icon={Library} title={t('Aucune réservation en cours')}>
                                    <Link href={route('catalog.index')} className="text-primary font-medium">
                                        {t('Parcourir le catalogue')}
                                    </Link>
                                </EmptyState>
                            )}
                            {reservations.map((r) => (
                                <article key={r.id} className="bg-card rounded-2xl border p-4">
                                    <div className="flex gap-4">
                                        <BookCover book={r.book!} size="sm" className="w-16 shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <Link href={route('catalog.show', r.book_id)} className="hover:text-primary font-semibold">
                                                    {r.book!.title}
                                                </Link>
                                                <StatusPill tone={reservationTone[r.status]}>{t(reservationStatusLabel[r.status])}</StatusPill>
                                            </div>
                                            <p className="text-muted-foreground text-sm">{t('Demandée le :date', { date: formatDateTime(r.created_at) })}</p>
                                            {r.status === 'validated' && r.pickup_deadline && (
                                                <p className="bg-accent text-accent-foreground mt-2 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium">
                                                    <Clock className="size-4" />
                                                    {t('À retirer au comptoir avant le :date', { date: formatDateTime(r.pickup_deadline) })}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t pt-4">
                                        <div className="min-w-[260px] flex-1">
                                            <ReservationSteps status={r.status} />
                                        </div>
                                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => router.delete(route('reservations.destroy', r.id), { preserveScroll: true })}>
                                            {t('Annuler')}
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>

                <aside>
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-lg font-semibold">
                            <Bell className="text-primary size-5" /> {t('Notifications')}
                        </h2>
                        {unread > 0 && (
                            <Button variant="ghost" size="sm" onClick={() => router.post(route('notifications.read'), {}, { preserveScroll: true })}>
                                <CheckCheck /> {t('Tout lire')}
                            </Button>
                        )}
                    </div>
                    <ul className="mt-4 space-y-2">
                        {notifications.length === 0 && <li className="text-muted-foreground text-sm">{t('Aucune notification.')}</li>}
                        {notifications.map((n) => (
                            <li key={n.id} className={cn('rounded-xl border p-3 text-sm', !n.read && 'border-primary/30 bg-accent/50')}>
                                <p className="font-medium">
                                    {n.data.status === 'validated'
                                        ? t('Votre réservation de « :book » est validée.', { book: n.data.book_title })
                                        : t('Votre réservation de « :book » a été refusée.', { book: n.data.book_title })}
                                </p>
                                {n.data.status === 'validated' && n.data.pickup_deadline && (
                                    <p className="text-muted-foreground mt-1">{t('À retirer avant le :date', { date: formatDateTime(n.data.pickup_deadline) })}</p>
                                )}
                                {n.data.reason && <p className="text-muted-foreground mt-1">{t('Motif : :r', { r: n.data.reason })}</p>}
                                <p className="text-muted-foreground mt-1 text-xs">{formatDateTime(n.created_at)}</p>
                            </li>
                        ))}
                    </ul>
                </aside>
            </div>
        </AppLayout>
    );
}
