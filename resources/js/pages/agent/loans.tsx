import { EmptyState } from '@/components/library/empty-state';
import { FilterTabs } from '@/components/library/filter-tabs';
import { PageHeader } from '@/components/library/page-header';
import { Pagination } from '@/components/library/pagination';
import { QuickDesk } from '@/components/library/quick-desk';
import { SearchInput } from '@/components/library/search-input';
import { StatusPill } from '@/components/library/status-pill';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { conditionLabel } from '@/lib/library';
import { type Loan, type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeftRight, CalendarPlus, ChevronDown, Phone, Undo2 } from 'lucide-react';

interface Props {
    loans: Paginated<Loan>;
    filters: { filtre: string; q: string };
    counts: { 'en-cours': number; retard: number };
}

export default function AgentLoans({ loans, filters, counts }: Props) {
    const { t, nameOf, formatDate } = useTrans();
    const go = (params: Partial<Props['filters']>) => router.get(route('agent.loans.index'), { ...filters, ...params }, { preserveState: true, replace: true });
    const isOverduePage = filters.filtre === 'retard';

    const returnLoan = (loan: Loan, condition: string) => router.patch(route('agent.loans.return', loan.id), { condition }, { preserveScroll: true });

    return (
        <AppLayout breadcrumbs={[{ title: isOverduePage ? t('Retards') : t('Prêts et retours'), href: route('agent.loans.index') }]}>
            <Head title={isOverduePage ? t('Retards') : t('Prêts et retours')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={isOverduePage ? t('Retards') : t('Prêts et retours')}
                    description={isOverduePage ? t('Contactez les lecteurs dont la date de retour est dépassée.') : t('Suivez les livres prêtés, enregistrez les retours et les prolongations.')}
                    actions={<SearchInput value={filters.q} label={t('Rechercher')} placeholder={t('Lecteur, titre, code-barres…')} onSearch={(q) => go({ q })} />}
                />

                <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
                    <div className="min-w-0 space-y-4">
                        <FilterTabs
                            value={filters.filtre}
                            onChange={(filtre) => go({ filtre })}
                            options={[
                                { value: 'en-cours', label: t('En cours'), count: counts['en-cours'] },
                                { value: 'retard', label: t('En retard'), count: counts.retard },
                                { value: 'rendus', label: t('Rendus') },
                            ]}
                        />

                        {loans.data.length === 0 ? (
                            <EmptyState icon={ArrowLeftRight} title={t('Aucun prêt ici.')} />
                        ) : (
                            <div className="bg-card overflow-x-auto rounded-2xl border">
                                <table className="w-full min-w-[760px] text-sm">
                                    <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                                        <tr>
                                            <th className="px-4 py-3 text-start font-medium">{t('Livre')}</th>
                                            <th className="px-4 py-3 text-start font-medium">{t('Lecteur')}</th>
                                            <th className="px-4 py-3 text-start font-medium">{t('Emprunté le')}</th>
                                            <th className="px-4 py-3 text-start font-medium">{t('Retour prévu')}</th>
                                            <th className="px-4 py-3 text-end font-medium">{t('Actions')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {loans.data.map((loan) => (
                                            <tr key={loan.id} className="hover:bg-muted/30">
                                                <td className="px-4 py-3">
                                                    <p className="font-medium">{loan.copy!.book!.title}</p>
                                                    <p className="text-muted-foreground font-mono text-xs" dir="ltr">
                                                        {loan.copy!.barcode}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Link href={route('agent.readers.show', loan.user_id)} className="hover:text-primary font-medium">
                                                        {loan.user!.name}
                                                    </Link>
                                                    <p className="text-muted-foreground flex items-center gap-1 text-xs">
                                                        {nameOf(loan.user!.service)}
                                                        {loan.user!.phone && (
                                                            <>
                                                                <Phone className="ms-1 size-3" />
                                                                <span dir="ltr">{loan.user!.phone}</span>
                                                            </>
                                                        )}
                                                    </p>
                                                </td>
                                                <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">{formatDate(loan.loaned_at)}</td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    {loan.returned_at ? (
                                                        <span className="text-muted-foreground">
                                                            {t('Rendu le :date', { date: formatDate(loan.returned_at) })}
                                                            {loan.return_condition && ` · ${t(conditionLabel[loan.return_condition])}`}
                                                        </span>
                                                    ) : (
                                                        <div className="flex flex-col items-start gap-1">
                                                            <span>{formatDate(loan.due_at)}</span>
                                                            <StatusPill tone={loan.is_overdue ? 'danger' : (loan.days_left ?? 9) <= 2 ? 'warning' : 'success'}>
                                                                {loan.is_overdue ? t('Retard :n j', { n: Math.abs(loan.days_left ?? 0) }) : t('J-:n', { n: loan.days_left ?? 0 })}
                                                            </StatusPill>
                                                            {loan.renewed_count > 0 && <span className="text-muted-foreground text-xs">{t('Prolongé')}</span>}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {!loan.returned_at && (
                                                        <div className="flex justify-end gap-2">
                                                            {loan.renewed_count === 0 && !loan.is_overdue && (
                                                                <Button size="sm" variant="ghost" onClick={() => router.patch(route('agent.loans.renew', loan.id), {}, { preserveScroll: true })}>
                                                                    <CalendarPlus /> {t('Prolonger')}
                                                                </Button>
                                                            )}
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button size="sm" variant="secondary">
                                                                        <Undo2 /> {t('Retour')} <ChevronDown />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem onClick={() => returnLoan(loan, 'good')}>{t('Bon état')}</DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => returnLoan(loan, 'worn')}>{t('Usé')}</DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => returnLoan(loan, 'damaged')}>{t('Abîmé (mis en réparation)')}</DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <Pagination meta={loans} />
                    </div>

                    <div>
                        <QuickDesk />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
