import { BookCover } from '@/components/library/book-cover';
import { EmptyState } from '@/components/library/empty-state';
import { FilterTabs } from '@/components/library/filter-tabs';
import { PageHeader } from '@/components/library/page-header';
import { Pagination } from '@/components/library/pagination';
import { SearchInput } from '@/components/library/search-input';
import { StatusPill } from '@/components/library/status-pill';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { readerTypeLabel, reservationStatusLabel, reservationTone } from '@/lib/library';
import { type Paginated, type Reservation, type ReservationStatus } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { CalendarClock, Check, HandHelping, X } from 'lucide-react';
import { useState } from 'react';

interface Props {
    reservations: Paginated<Reservation>;
    counts: Partial<Record<ReservationStatus, number>>;
    filters: { statut: string; q: string };
}

export default function AgentReservations({ reservations, counts, filters }: Props) {
    const { t, nameOf, formatDateTime } = useTrans();
    const [rejecting, setRejecting] = useState<Reservation | null>(null);
    const rejectForm = useForm({ reason: '' });

    const go = (params: Partial<Props['filters']>) =>
        router.get(route('agent.reservations.index'), { ...filters, ...params }, { preserveState: true, replace: true });

    const tabs = [
        { value: 'pending', label: t('En attente'), count: counts.pending ?? 0 },
        { value: 'validated', label: t('À retirer'), count: counts.validated ?? 0 },
        { value: 'loaned', label: t('Prêtées') },
        { value: 'returned', label: t('Rendues') },
        { value: 'cancelled', label: t('Annulées') },
        { value: 'rejected', label: t('Refusées') },
        { value: 'expired', label: t('Expirées') },
        { value: 'all', label: t('Toutes') },
    ];

    return (
        <AppLayout breadcrumbs={[{ title: t('Réservations'), href: route('agent.reservations.index') }]}>
            <Head title={t('Réservations')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={t('Réservations')}
                    description={t('Validez les demandes, puis remettez le livre quand le lecteur se présente.')}
                    actions={<SearchInput value={filters.q} label={t('Rechercher')} placeholder={t('Lecteur, matricule, titre…')} onSearch={(q) => go({ q })} />}
                />

                <FilterTabs value={filters.statut} options={tabs} onChange={(statut) => go({ statut })} />

                {reservations.data.length === 0 ? (
                    <EmptyState icon={CalendarClock} title={t('Aucune réservation ici.')} />
                ) : (
                    <div className="bg-card overflow-x-auto rounded-2xl border">
                        <table className="w-full min-w-[860px] text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-start text-xs uppercase">
                                <tr>
                                    <th className="px-4 py-3 text-start font-medium">{t('Livre')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Lecteur')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Demandée le')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Statut')}</th>
                                    <th className="px-4 py-3 text-end font-medium">{t('Actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {reservations.data.map((r) => {
                                    const available = r.book?.available_copies_count ?? 0;
                                    return (
                                        <tr key={r.id} className="hover:bg-muted/30 align-top">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <BookCover book={r.book!} size="sm" className="w-9 shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="font-medium">{r.book!.title}</p>
                                                        <p className="text-muted-foreground text-xs">
                                                            {r.copy ? (
                                                                <span dir="ltr" className="font-mono">
                                                                    {r.copy.barcode}
                                                                </span>
                                                            ) : (
                                                                t(':n exemplaire(s) disponible(s)', { n: available })
                                                            )}
                                                        </p>
                                                        {r.reader_note && <p className="bg-muted mt-1 rounded-md px-2 py-1 text-xs">« {r.reader_note} »</p>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium">{r.user!.name}</p>
                                                <p className="text-muted-foreground text-xs">
                                                    {r.user!.matricule} · {r.user!.reader_type ? t(readerTypeLabel[r.user!.reader_type]) : ''} {nameOf(r.user!.service)}
                                                </p>
                                            </td>
                                            <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">
                                                {formatDateTime(r.created_at)}
                                                {r.status === 'validated' && r.pickup_deadline && (
                                                    <p className="text-warning text-xs font-medium">{t('Retrait avant le :date', { date: formatDateTime(r.pickup_deadline) })}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusPill tone={reservationTone[r.status]}>{t(reservationStatusLabel[r.status])}</StatusPill>
                                                {r.reject_reason && <p className="text-muted-foreground mt-1 text-xs">{r.reject_reason}</p>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    {(r.status === 'pending' || r.status === 'validated') && (
                                                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setRejecting(r)}>
                                                            <X /> {t('Refuser')}
                                                        </Button>
                                                    )}
                                                    {r.status === 'pending' && (
                                                        <Button size="sm" disabled={available === 0} onClick={() => router.patch(route('agent.reservations.validate', r.id), {}, { preserveScroll: true })}>
                                                            <Check /> {t('Valider')}
                                                        </Button>
                                                    )}
                                                    {r.status === 'validated' && (
                                                        <Button size="sm" variant="secondary" onClick={() => router.post(route('agent.reservations.lend', r.id), {}, { preserveScroll: true })}>
                                                            <HandHelping /> {t('Remettre le livre')}
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination meta={reservations} />
            </div>

            <Dialog open={!!rejecting} onOpenChange={(o) => !o && setRejecting(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('Refuser la réservation')}</DialogTitle>
                        <DialogDescription>{rejecting?.book?.title}</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="reason">{t('Motif (visible par le lecteur)')}</Label>
                        <textarea
                            id="reason"
                            rows={3}
                            value={rejectForm.data.reason}
                            onChange={(e) => rejectForm.setData('reason', e.target.value)}
                            className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRejecting(null)}>
                            {t('Annuler')}
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={rejectForm.processing}
                            onClick={() =>
                                rejectForm.patch(route('agent.reservations.reject', rejecting!.id), {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        rejectForm.reset();
                                        setRejecting(null);
                                    },
                                })
                            }
                        >
                            {t('Refuser')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
