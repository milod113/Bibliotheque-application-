import InputError from '@/components/input-error';
import { PageHeader } from '@/components/library/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import { readerTypeLabel } from '@/lib/library';
import { type Reader, type Service, type SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

export default function ReaderForm({ reader, services }: { reader: Reader | null; services: Service[] }) {
    const { auth } = usePage<SharedData>().props;
    const { t, nameOf } = useTrans();
    const isAdmin = auth.user.role === 'admin';

    const { data, setData, post, put, processing, errors, transform } = useForm({
        matricule: reader?.matricule ?? '',
        name: reader?.name ?? '',
        email: reader?.email ?? '',
        phone: reader?.phone ?? '',
        reader_type: reader?.reader_type ?? 'doctor',
        service_id: reader?.service_id ?? '',
        locale: reader?.locale ?? 'fr',
        is_active: reader?.is_active ?? true,
        role: reader?.role ?? 'reader',
        password: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        transform((d) => {
            const payload: Record<string, unknown> = { ...d };
            if (!isAdmin) delete payload.role;
            return payload as typeof d;
        });
        if (reader) put(route('agent.readers.update', reader.id));
        else post(route('agent.readers.store'));
    };

    const select = (id: keyof typeof data, label: string, options: [string, string][]) => (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            <select
                id={id}
                value={String(data[id] ?? '')}
                onChange={(e) => setData(id, e.target.value as never)}
                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
            >
                {options.map(([v, l]) => (
                    <option key={v} value={v}>
                        {l}
                    </option>
                ))}
            </select>
            <InputError message={errors[id as keyof typeof errors]} />
        </div>
    );

    const input = (id: keyof typeof data, label: string, props: React.ComponentProps<typeof Input> = {}) => (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} value={String(data[id] ?? '')} onChange={(e) => setData(id, e.target.value as never)} {...props} />
            <InputError message={errors[id as keyof typeof errors]} />
        </div>
    );

    return (
        <AppLayout breadcrumbs={[{ title: t('Lecteurs'), href: route('agent.readers.index') }, { title: reader?.name ?? t('Nouveau compte'), href: '#' }]}>
            <Head title={reader?.name ?? t('Nouveau compte')} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader title={reader ? t('Modifier le compte') : t('Nouveau compte')} />
                <form onSubmit={submit} className="bg-card max-w-3xl space-y-5 rounded-2xl border p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {input('name', t('Nom complet'), { required: true })}
                        {input('matricule', t('Matricule'), { required: true, dir: 'ltr' })}
                        {input('email', t('Adresse email'), { type: 'email', required: true })}
                        {input('phone', t('Téléphone'), { dir: 'ltr' })}
                        {select(
                            'reader_type',
                            t('Type de lecteur'),
                            Object.entries(readerTypeLabel).map(([k, v]) => [k, t(v)]),
                        )}
                        {select('service_id', t('Service'), [['', '—'], ...services.map((s) => [String(s.id), nameOf(s)] as [string, string])])}
                        {select('locale', t('Langue préférée'), [
                            ['fr', 'Français'],
                            ['ar', 'العربية'],
                        ])}
                        {isAdmin &&
                            select('role', t('Rôle'), [
                                ['reader', t('Lecteur')],
                                ['agent', t('Agent de bibliothèque')],
                                ['admin', t('Administrateur')],
                            ])}
                        {input('password', reader ? t('Nouveau mot de passe (laisser vide pour garder)') : t('Mot de passe'), {
                            type: 'password',
                            required: !reader,
                            autoComplete: 'new-password',
                        })}
                        <label className="flex items-center gap-3 self-end pb-2 text-sm">
                            <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="accent-primary size-4" />
                            {t('Compte actif')}
                        </label>
                    </div>
                    <div className="flex justify-end border-t pt-5">
                        <Button disabled={processing}>{reader ? t('Enregistrer') : t('Créer le compte')}</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
