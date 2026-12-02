import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrans } from '@/hooks/use-trans';
import AuthLayout from '@/layouts/auth-layout';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { t } = useTrans();
    const { data, setData, post, processing, errors, reset } = useForm<{ login: string; password: string; remember: boolean }>({
        login: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <AuthLayout title={t('Connexion')} description={t('Connectez-vous avec votre matricule ou votre adresse email.')}>
            <Head title={t('Connexion')} />

            {status && <div className="bg-success-soft text-success mb-4 rounded-lg px-4 py-3 text-sm font-medium">{status}</div>}

            <form className="flex flex-col gap-6" onSubmit={submit}>
                <div className="grid gap-2">
                    <Label htmlFor="login">{t('Matricule ou email')}</Label>
                    <Input
                        id="login"
                        required
                        autoFocus
                        autoComplete="username"
                        value={data.login}
                        onChange={(e) => setData('login', e.target.value)}
                        placeholder="LEC001"
                        className="h-11"
                    />
                    <InputError message={errors.login} />
                </div>

                <div className="grid gap-2">
                    <div className="flex items-center">
                        <Label htmlFor="password">{t('Mot de passe')}</Label>
                        {canResetPassword && (
                            <TextLink href={route('password.request')} className="ms-auto text-sm">
                                {t('Mot de passe oublié ?')}
                            </TextLink>
                        )}
                    </div>
                    <Input
                        id="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className="h-11"
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="flex items-center gap-3">
                    <Checkbox id="remember" checked={data.remember} onCheckedChange={(v) => setData('remember', v === true)} />
                    <Label htmlFor="remember">{t('Rester connecté')}</Label>
                </div>

                <Button type="submit" className="h-11 w-full text-base" disabled={processing}>
                    {processing && <LoaderCircle className="size-4 animate-spin" />}
                    {t('Se connecter')}
                </Button>

                <p className="text-muted-foreground text-center text-xs">{t("Pas encore de compte ? Adressez-vous à l'agent de la bibliothèque.")}</p>
            </form>
        </AuthLayout>
    );
}
