import { EmptyState } from '@/components/library/empty-state';
import { FilterTabs } from '@/components/library/filter-tabs';
import { PageHeader } from '@/components/library/page-header';
import { Pagination } from '@/components/library/pagination';
import { SearchInput } from '@/components/library/search-input';
import { StatusPill } from '@/components/library/status-pill';
import { Button } from '@/components/ui/button';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { readerTypeLabel } from '@/lib/library';
import { type Paginated, type Reader, type Service, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Users } from 'lucide-react';

interface Props {
    users: Paginated<Reader>;
    services: Service[];
    filters: { q: string; role: string; service: string | null };
}

export default function ReadersIndex({ users, services, filters }: Props) {
    const { auth } = usePage<SharedData>().props;
    const { t, nameOf } = useTrans();
    const go = (params: Partial<Props['filters']>) => router.get(route('agent.readers.index'), { ...filters, ...params }, { preserveState: true, replace: true });

    return (
        <AppLayout breadcrumbs={[{ title: t('Lecteurs'), href: route('agent.readers.index') }]}>
            <Head title={t('Lecteurs')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={t('Lecteurs')}
                    description={t(':n compte(s)', { n: users.total })}
                    actions={
                        <Button asChild>
                            <Link href={route('agent.readers.create')}>
                                <Plus /> {t('Nouveau compte')}
                            </Link>
                        </Button>
                    }
                />

                <div className="flex flex-wrap items-center gap-3">
                    {auth.user.role === 'admin' && (
                        <FilterTabs
                            value={filters.role}
                            onChange={(role) => go({ role })}
                            options={[
                                { value: 'reader', label: t('Lecteurs') },
                                { value: 'agent', label: t('Agents') },
                                { value: 'admin', label: t('Administrateurs') },
                            ]}
                        />
                    )}
                    <SearchInput value={filters.q} label={t('Rechercher')} placeholder={t('Nom, matricule, email…')} onSearch={(q) => go({ q })} />
                    <select
                        aria-label={t('Service')}
                        value={filters.service ?? ''}
                        onChange={(e) => go({ service: e.target.value || null })}
                        className="border-input bg-background h-10 rounded-lg border px-3 text-sm"
                    >
                        <option value="">{t('Tous les services')}</option>
                        {services.map((s) => (
                            <option key={s.id} value={s.id}>
                                {nameOf(s)}
                            </option>
                        ))}
                    </select>
                </div>

                {users.data.length === 0 ? (
                    <EmptyState icon={Users} title={t('Aucun compte trouvé')} />
                ) : (
                    <div className="bg-card overflow-x-auto rounded-2xl border">
                        <table className="w-full min-w-[720px] text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                                <tr>
                                    <th className="px-4 py-3 text-start font-medium">{t('Nom')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Matricule')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Service')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Prêts')}</th>
                                    <th className="px-4 py-3 text-start font-medium">{t('Statut')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.data.map((u) => (
                                    <tr key={u.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <Link href={route('agent.readers.show', u.id)} className="hover:text-primary font-medium">
                                                {u.name}
                                            </Link>
                                            <p className="text-muted-foreground text-xs">
                                                {u.reader_type ? t(readerTypeLabel[u.reader_type]) : ''} · {u.email}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs" dir="ltr">
                                            {u.matricule}
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3">{nameOf(u.service) || '—'}</td>
                                        <td className="px-4 py-3">
                                            <span className="tabular-nums">{u.active_loans_count}</span>
                                            {!!u.overdue_loans_count && (
                                                <StatusPill tone="danger" className="ms-2">
                                                    {t(':n en retard', { n: u.overdue_loans_count })}
                                                </StatusPill>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusPill tone={u.is_active ? 'success' : 'neutral'}>{u.is_active ? t('Actif') : t('Désactivé')}</StatusPill>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination meta={users} />
            </div>
        </AppLayout>
    );
}
