import AppLogoIcon from '@/components/app-logo-icon';
import { FlashMessages } from '@/components/library/flash-messages';
import { LanguageSwitcher } from '@/components/library/language-switcher';
import { useTrans } from '@/hooks/use-trans';
import { BookMarked, CalendarCheck, Search } from 'lucide-react';
import { type ReactNode } from 'react';

export default function AuthLayout({ children, title, description }: { children: ReactNode; title: string; description: string }) {
    const { t } = useTrans();

    const steps = [
        { icon: Search, text: t('Cherchez un ouvrage par titre, auteur ou spécialité') },
        { icon: BookMarked, text: t('Voyez sa disponibilité et réservez-le en un clic') },
        { icon: CalendarCheck, text: t('Retirez-le au comptoir et suivez vos prêts') },
    ];

    return (
        <div className="bg-background grid min-h-svh lg:grid-cols-2">
            <FlashMessages />
            <aside className="from-primary relative hidden overflow-hidden bg-gradient-to-br to-[hsl(190,80%,28%)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
                <div className="absolute -end-24 -top-24 size-96 rounded-full bg-white/5" />
                <div className="absolute -start-16 bottom-10 size-72 rounded-full bg-white/5" />
                <div className="relative flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                        <AppLogoIcon className="size-6" />
                    </div>
                    <div>
                        <p className="font-bold">{t('Bibliothèque CHU')}</p>
                        <p className="text-sm text-white/75">{t('Bibliothèque médicale')}</p>
                    </div>
                </div>
                <div className="relative max-w-md">
                    <h2 className="text-4xl leading-tight font-bold">{t('Le savoir médical, à portée de main.')}</h2>
                    <ul className="mt-8 space-y-4">
                        {steps.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-3 text-white/90">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                                    <Icon className="size-4" />
                                </span>
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>
                <p className="relative text-sm text-white/60">{t('Réservé au personnel et aux étudiants du CHU.')}</p>
            </aside>

            <main className="flex flex-col p-6 md:p-10">
                <div className="flex justify-end">
                    <LanguageSwitcher />
                </div>
                <div className="flex flex-1 items-center justify-center">
                    <div className="w-full max-w-sm">
                        <div className="mb-8 flex flex-col items-center gap-3 text-center lg:items-start lg:text-start">
                            <div className="from-primary to-chart-2 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md lg:hidden">
                                <AppLogoIcon className="size-6" />
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                            <p className="text-muted-foreground text-sm">{description}</p>
                        </div>
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
