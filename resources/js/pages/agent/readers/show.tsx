import { PageHeader } from '@/components/library/page-header';
import { StatusPill } from '@/components/library/status-pill';
import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { readerTypeLabel, reservationStatusLabel, reservationTone } from '@/lib/library';
import { type Loan, type Reader, type Reservation, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Mail, Pencil, Phone, Stethoscope } from 'lucide-react';

export default function ReaderShow({ reader, loans, reservations, activeCount }: { reader: Reader; loans: Loan[]; reservations: Reservation[]; activeCount: number }) {
    const { library } = usePage<SharedData>().props;
    const { t, nameOf, formatDate, formatDateTime } = useTrans();

    return (
        <AppLayout
            breadcrumbs={[
                { title: t('Lecteurs'), href: route('agent.readers.index') },
                { title: reader.name, href: '#' },
            ]}
        >
            <Head title={reader.name} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={reader.name}
                    description={[reader.matricule, reader.reader_type ? t(readerTypeLabel[reader.reader_type]) : null].filter(Boolean).join(' · ')}
                    actions={
                        <Button variant="outline" asChild>
                            <Link href={route('agent.readers.edit', reader.id)}>
                                <Pencil /> {t('Modifier')}
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-4 md:grid-cols-3">
                    <div className="bg-card space-y-3 rounded-2xl border p-5 text-sm">
                        <p className="flex items-center gap-2">
                            <Mail className="text-primary size-4" /> {reader.email}
                        </p>
                        {reader.phone && (
                            <p className="flex items-center gap-2">
                                <Phone className="text-primary size-4" /> <span dir="ltr">{reader.phone}</span>
                            </p>
                        )}
                        <p className="flex items-center gap-2">
                            <Stethoscope className="text-primary size-4" /> {nameOf(reader.service) || '—'}
                        </p>
                        <StatusPill tone={reader.is_active ? 'success' : 'neutral'}>{reader.is_active ? t('Actif') : t('Désactivé')}</StatusPill>
                    </div>
                    <div className="bg-card rounded-2xl border p-5">
                        <p className="text-muted-foreground text-sm">{t('Livres en cours')}</p>
                        <p className="mt-1 text-4xl font-bold tabular-nums">
                            {activeCount}
                            <span className="text-muted-foreground text-lg">/{library?.max_books}</span>
                        </p>
                    </div>
                    <div className="bg-card rounded-2xl border p-5">
                        <p className="text-muted-foreground text-sm">{t('Prêts au total')}</p>
                        <p className="mt-1 text-4xl font-bold tabular-nums">{loans.length}</p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="bg-card rounded-2xl border">
                        <h2 className="border-b px-5 py-4 font-semibold">{t('Prêts')}</h2>
                        <ul className="divide-y">
                            {loans.length === 0 && <li className="text-muted-foreground px-5 py-6 text-sm">{t('Aucun prêt.')}</li>}
                            {loans.map((l) => (
                                <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">{l.copy?.book?.title}</p>
                                        <p className="text-muted-foreground text-xs">
                                            {formatDate(l.loaned_at)} → {l.returned_at ? formatDate(l.returned_at) : formatDate(l.due_at)}
                                        </p>
                                    </div>
                                    <StatusPill tone={l.returned_at ? 'neutral' : l.is_overdue ? 'danger' : 'success'}>
                                        {l.returned_at ? t('Rendu') : l.is_overdue ? t('En retard') : t('En cours')}
                                    </StatusPill>
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section className="bg-card rounded-2xl border">
                        <h2 className="border-b px-5 py-4 font-semibold">{t('Réservations')}</h2>
                        <ul className="divide-y">
                            {reservations.length === 0 && <li className="text-muted-foreground px-5 py-6 text-sm">{t('Aucune réservation.')}</li>}
                            {reservations.map((r) => (
                                <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">{r.book?.title}</p>
                                        <p className="text-muted-foreground text-xs">{formatDateTime(r.created_at)}</p>
                                    </div>
                                    <StatusPill tone={reservationTone[r.status]}>{t(reservationStatusLabel[r.status])}</StatusPill>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
