import { BookCover } from '@/components/library/book-cover';
import { StatCard } from '@/components/library/stat-card';
import { StatusPill } from '@/components/library/status-pill';
import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { type Loan, type Reservation, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlarmClock, ArrowLeftRight, ArrowRight, BookCopy, CalendarClock, Check, HandHelping, PackageCheck, Users, X } from 'lucide-react';
import { QuickDesk } from '@/components/library/quick-desk';

interface Props {
    stats: Record<'pending' | 'to_pickup' | 'active_loans' | 'due_today' | 'overdue' | 'books' | 'copies' | 'readers', number>;
    pending: Reservation[];
    toPickup: Reservation[];
    overdue: Loan[];
    dueSoon: Loan[];
    activity: { id: number; action: string; created_at: string; user: { name: string } | null }[];
}

const actionLabel: Record<string, string> = {
    'reservation.created': 'Nouvelle réservation',
    'reservation.validated': 'Réservation validée',
    'reservation.rejected': 'Réservation refusée',
    'reservation.cancelled': 'Réservation annulée',
    'loan.created': 'Livre remis',
    'loan.returned': 'Livre rendu',
    'loan.renewed': 'Prêt prolongé',
};

export default function AgentDashboard({ stats, pending, toPickup, overdue, dueSoon, activity }: Props) {
    const { auth } = usePage<SharedData>().props;
    const { t, nameOf, formatDate, formatDateTime } = useTrans();

    return (
        <AppLayout breadcrumbs={[{ title: t('Tableau de bord'), href: route('agent.dashboard') }]}>
            <Head title={t('Tableau de bord')} />
            <div className="space-y-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-muted-foreground text-sm">{formatDate(new Date().toISOString(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                        <h1 className="text-2xl font-bold tracking-tight">{t('Bonjour :name', { name: auth.user.name.split(' ')[0] })}</h1>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label={t('Réservations à traiter')} value={stats.pending} icon={CalendarClock} tone="warning" href={route('agent.reservations.index')} />
                    <StatCard
                        label={t('En attente de retrait')}
                        value={stats.to_pickup}
                        icon={PackageCheck}
                        tone="info"
                        href={route('agent.reservations.index', { statut: 'validated' })}
                    />
                    <StatCard
                        label={t('Prêts en cours')}
                        value={stats.active_loans}
                        icon={ArrowLeftRight}
                        tone="success"
                        href={route('agent.loans.index')}
                        hint={t(":n à rendre aujourd'hui", { n: stats.due_today })}
                    />
                    <StatCard label={t('En retard')} value={stats.overdue} icon={AlarmClock} tone="danger" href={route('agent.loans.index', { filtre: 'retard' })} />
                </div>

                <div className="grid gap-6 xl:grid-cols-3">
                    <section className="bg-card rounded-2xl border xl:col-span-2">
                        <header className="flex items-center justify-between border-b px-5 py-4">
                            <h2 className="font-semibold">{t('Réservations à traiter')}</h2>
                            <Link href={route('agent.reservations.index')} className="text-primary flex items-center gap-1 text-sm font-medium">
                                {t('Tout voir')} <ArrowRight className="size-4 rtl:rotate-180" />
                            </Link>
                        </header>
                        <ul className="divide-y">
                            {pending.length === 0 && <li className="text-muted-foreground px-5 py-8 text-center text-sm">{t('Rien à traiter pour le moment.')}</li>}
                            {pending.map((r) => (
                                <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                                    <BookCover book={r.book!} size="sm" className="w-10 shrink-0" />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium">{r.book!.title}</p>
                                        <p className="text-muted-foreground text-sm">
                                            {r.user!.name} · {nameOf(r.user!.service)} · {formatDateTime(r.created_at)}
                                        </p>
                                    </div>
                                    <StatusPill tone={(r.book!.available_copies_count ?? 0) > 0 ? 'success' : 'danger'}>
                                        {t(':n dispo.', { n: r.book!.available_copies_count ?? 0 })}
                                    </StatusPill>
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="outline" aria-label={t('Refuser')} onClick={() => router.patch(route('agent.reservations.reject', r.id), {}, { preserveScroll: true })}>
                                            <X />
                                        </Button>
                                        <Button size="sm" disabled={(r.book!.available_copies_count ?? 0) === 0} onClick={() => router.patch(route('agent.reservations.validate', r.id), {}, { preserveScroll: true })}>
                                            <Check /> {t('Valider')}
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <QuickDesk />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <section className="bg-card rounded-2xl border">
                        <header className="border-b px-5 py-4">
                            <h2 className="font-semibold">{t('À remettre au comptoir')}</h2>
                        </header>
                        <ul className="divide-y">
                            {toPickup.length === 0 && <li className="text-muted-foreground px-5 py-6 text-sm">{t('Aucun livre en attente de retrait.')}</li>}
                            {toPickup.map((r) => (
                                <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{r.book!.title}</p>
                                        <p className="text-muted-foreground text-xs">
                                            {r.user!.name} ·{' '}
                                            <span dir="ltr" className="font-mono">
                                                {r.copy?.barcode}
                                            </span>
                                        </p>
                                        <p className="text-warning text-xs">{t('Avant le :date', { date: formatDateTime(r.pickup_deadline) })}</p>
                                    </div>
                                    <Button size="sm" variant="secondary" onClick={() => router.post(route('agent.reservations.lend', r.id), {}, { preserveScroll: true })}>
                                        <HandHelping /> {t('Remettre')}
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="bg-card rounded-2xl border">
                        <header className="flex items-center justify-between border-b px-5 py-4">
                            <h2 className="font-semibold">{t('Retards')}</h2>
                            <StatusPill tone="danger">{stats.overdue}</StatusPill>
                        </header>
                        <ul className="divide-y">
                            {overdue.length === 0 && <li className="text-muted-foreground px-5 py-6 text-sm">{t('Aucun retard. Bravo !')}</li>}
                            {overdue.map((l) => (
                                <li key={l.id} className="px-5 py-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="truncate text-sm font-medium">{l.copy!.book!.title}</p>
                                        <StatusPill tone="danger">{t(':n j', { n: Math.abs(l.days_left ?? 0) })}</StatusPill>
                                    </div>
                                    <p className="text-muted-foreground text-xs">
                                        {l.user!.name} · {nameOf(l.user!.service)} {l.user!.phone && <span dir="ltr">· {l.user!.phone}</span>}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="bg-card rounded-2xl border">
                        <header className="border-b px-5 py-4">
                            <h2 className="font-semibold">{t('Retours attendus (2 jours)')}</h2>
                        </header>
                        <ul className="divide-y">
                            {dueSoon.length === 0 && <li className="text-muted-foreground px-5 py-6 text-sm">{t('Aucun retour prévu.')}</li>}
                            {dueSoon.map((l) => (
                                <li key={l.id} className="flex items-center justify-between gap-2 px-5 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">{l.copy!.book!.title}</p>
                                        <p className="text-muted-foreground text-xs">{l.user!.name}</p>
                                    </div>
                                    <span className="text-muted-foreground text-xs whitespace-nowrap">{formatDate(l.due_at, { day: 'numeric', month: 'short' })}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <section className="bg-card rounded-2xl border p-5 lg:col-span-2">
                        <h2 className="font-semibold">{t('Activité récente')}</h2>
                        <ol className="mt-4 space-y-3">
                            {activity.map((a) => (
                                <li key={a.id} className="flex items-center gap-3 text-sm">
                                    <span className="bg-primary size-2 shrink-0 rounded-full" />
                                    <span className="font-medium">{t(actionLabel[a.action] ?? a.action)}</span>
                                    <span className="text-muted-foreground truncate">{a.user?.name}</span>
                                    <span className="text-muted-foreground ms-auto text-xs whitespace-nowrap">{formatDateTime(a.created_at)}</span>
                                </li>
                            ))}
                            {activity.length === 0 && <li className="text-muted-foreground text-sm">{t('Aucune activité.')}</li>}
                        </ol>
                    </section>
                    <section className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                        <MiniStat icon={BookCopy} label={t('Titres')} value={stats.books} />
                        <MiniStat icon={BookCopy} label={t('Exemplaires')} value={stats.copies} />
                        <MiniStat icon={Users} label={t('Lecteurs')} value={stats.readers} />
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}

function MiniStat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
    return (
        <div className="bg-card flex items-center gap-3 rounded-2xl border p-4">
            <Icon className="text-primary size-5" />
            <span className="text-muted-foreground text-sm">{label}</span>
            <span className="ms-auto text-lg font-bold tabular-nums">{value}</span>
        </div>
    );
}
