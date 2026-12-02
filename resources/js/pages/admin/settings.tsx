import InputError from '@/components/input-error';
import { PageHeader } from '@/components/library/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';

type Settings = { max_books: number; loan_days: number; pickup_hours: number; renew_days: number };

export default function SettingsPage({ settings }: { settings: Settings }) {
    const { t } = useTrans();
    const form = useForm<Settings>(settings);

    const fields: { key: keyof Settings; label: string; hint: string }[] = [
        { key: 'max_books', label: t('Livres maximum par lecteur'), hint: t('Réservations et prêts en cours confondus.') },
        { key: 'loan_days', label: t('Durée du prêt (jours)'), hint: t('Délai avant la date de retour.') },
        { key: 'pickup_hours', label: t('Délai de retrait (heures)'), hint: t('Après validation, sinon la réservation expire.') },
        { key: 'renew_days', label: t('Prolongation (jours)'), hint: t('Une seule prolongation par prêt.') },
    ];

    return (
        <AppLayout breadcrumbs={[{ title: t('Paramètres'), href: route('admin.settings.edit') }]}>
            <Head title={t('Paramètres')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader title={t('Paramètres de la bibliothèque')} description={t('Règles appliquées aux réservations et aux prêts.')} />
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.put(route('admin.settings.update'), { preserveScroll: true });
                    }}
                    className="bg-card max-w-2xl space-y-5 rounded-2xl border p-6"
                >
                    {fields.map((f) => (
                        <div key={f.key} className="grid gap-1.5 sm:grid-cols-[1fr_140px] sm:items-center">
                            <div>
                                <Label htmlFor={f.key}>{f.label}</Label>
                                <p className="text-muted-foreground text-xs">{f.hint}</p>
                            </div>
                            <div>
                                <Input id={f.key} type="number" min={1} value={form.data[f.key]} onChange={(e) => form.setData(f.key, Number(e.target.value))} />
                                <InputError message={form.errors[f.key]} />
                            </div>
                        </div>
                    ))}
                    <div className="flex justify-end border-t pt-5">
                        <Button disabled={form.processing}>{t('Enregistrer')}</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
