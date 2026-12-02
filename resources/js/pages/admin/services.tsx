import InputError from '@/components/input-error';
import { PageHeader } from '@/components/library/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { type Service } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Services({ services }: { services: Service[] }) {
    const { t } = useTrans();
    const [editing, setEditing] = useState<Service | null>(null);
    const form = useForm({ name_fr: '', name_ar: '' });

    const reset = () => {
        setEditing(null);
        form.reset();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) form.put(route('admin.services.update', editing.id), { onSuccess: reset, preserveScroll: true });
        else form.post(route('admin.services.store'), { onSuccess: reset, preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: t('Services'), href: route('admin.services.index') }]}>
            <Head title={t('Services')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader title={t('Services hospitaliers')} description={t('Les services auxquels les lecteurs sont rattachés.')} />
                <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                    <ul className="bg-card divide-y rounded-2xl border">
                        {services.map((s) => (
                            <li key={s.id} className="flex items-center gap-4 px-5 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium">{s.name_fr}</p>
                                    <p className="text-muted-foreground text-sm" dir="rtl">
                                        {s.name_ar}
                                    </p>
                                </div>
                                <span className="text-muted-foreground text-sm">{t(':n lecteur(s)', { n: s.users_count ?? 0 })}</span>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    aria-label={t('Modifier')}
                                    onClick={() => {
                                        setEditing(s);
                                        form.setData({ name_fr: s.name_fr, name_ar: s.name_ar });
                                    }}
                                >
                                    <Pencil />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="text-destructive"
                                    aria-label={t('Supprimer')}
                                    onClick={() => confirm(t('Supprimer ce service ?')) && router.delete(route('admin.services.destroy', s.id), { preserveScroll: true })}
                                >
                                    <Trash2 />
                                </Button>
                            </li>
                        ))}
                    </ul>
                    <form onSubmit={submit} className="bg-card space-y-4 self-start rounded-2xl border p-5">
                        <h2 className="font-semibold">{editing ? t('Modifier le service') : t('Nouveau service')}</h2>
                        <div className="grid gap-1.5">
                            <Label htmlFor="name_fr">{t('Nom en français')}</Label>
                            <Input id="name_fr" value={form.data.name_fr} onChange={(e) => form.setData('name_fr', e.target.value)} required />
                            <InputError message={form.errors.name_fr} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="name_ar">{t('Nom en arabe')}</Label>
                            <Input id="name_ar" dir="rtl" value={form.data.name_ar} onChange={(e) => form.setData('name_ar', e.target.value)} required />
                            <InputError message={form.errors.name_ar} />
                        </div>
                        <div className="flex gap-2">
                            <Button disabled={form.processing}>{editing ? t('Enregistrer') : t('Ajouter')}</Button>
                            {editing && (
                                <Button type="button" variant="ghost" onClick={reset}>
                                    {t('Annuler')}
                                </Button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
