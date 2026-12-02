import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type SharedData } from '@/types';

export default function Profile() {
    const { auth } = usePage<SharedData>().props;
    const { t } = useTrans();

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
        phone: (auth.user.phone as string) ?? '',
        locale: auth.user.locale ?? 'fr',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'), { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: t('Mon profil'), href: '/settings/profile' }]}>
            <Head title={t('Mon profil')} />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall title={t('Informations du compte')} description={t('Matricule : :m', { m: auth.user.matricule ?? '—' })} />

                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="name">{t('Nom complet')}</Label>
                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} required autoComplete="name" />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">{t('Adresse email')}</Label>
                            <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required autoComplete="username" />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="phone">{t('Téléphone')}</Label>
                            <Input id="phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} autoComplete="tel" dir="ltr" />
                            <InputError message={errors.phone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="locale">{t('Langue préférée')}</Label>
                            <select
                                id="locale"
                                value={data.locale}
                                onChange={(e) => setData('locale', e.target.value as 'fr' | 'ar')}
                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            >
                                <option value="fr">Français</option>
                                <option value="ar">العربية</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-4">
                            <Button disabled={processing}>{t('Enregistrer')}</Button>
                            {recentlySuccessful && <p className="text-success text-sm">{t('Enregistré')}</p>}
                        </div>
                    </form>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
