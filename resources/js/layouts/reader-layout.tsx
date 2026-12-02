import AppLogo from '@/components/app-logo';
import { FlashMessages } from '@/components/library/flash-messages';
import { LanguageSwitcher } from '@/components/library/language-switcher';
import { QuotaMeter } from '@/components/library/quota-meter';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useTrans } from '@/hooks/use-trans';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Bell, BookOpenText, History, LayoutDashboard, UserRound } from 'lucide-react';
import { type ReactNode } from 'react';

export default function ReaderLayout({ children }: { children: ReactNode }) {
    const { auth, library } = usePage<SharedData>().props;
    const { t } = useTrans();
    const isStaff = auth.user.role !== 'reader';

    const nav = [
        { label: t('Catalogue'), href: route('catalog.index'), icon: BookOpenText, active: route().current('catalog.*') },
        { label: t('Mon espace'), href: route('space.index'), icon: UserRound, active: route().current('space.index') },
        { label: t('Historique'), href: route('space.history'), icon: History, active: route().current('space.history') },
    ];

    return (
        <div className="bg-background min-h-svh">
            <FlashMessages />
            <header className="bg-background/85 sticky top-0 z-40 border-b backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
                    <Link href={route('catalog.index')} className="flex items-center gap-2">
                        <AppLogo />
                    </Link>

                    <nav className="ms-6 hidden items-center gap-1 md:flex">
                        {nav.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                    item.active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <item.icon className="size-4" />
                                {item.label}
                            </Link>
                        ))}
                        {isStaff && (
                            <Link href={route('agent.dashboard')} className="text-primary hover:bg-accent flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold">
                                <LayoutDashboard className="size-4" />
                                {t('Espace agent')}
                            </Link>
                        )}
                    </nav>

                    <div className="ms-auto flex items-center gap-3">
                        {!isStaff && <QuotaMeter className="hidden lg:flex" />}
                        <LanguageSwitcher />
                        <Link
                            href={route('space.index')}
                            className="hover:bg-accent relative flex size-10 items-center justify-center rounded-full"
                            aria-label={t('Notifications')}
                        >
                            <Bell className="size-5" />
                            {!!library?.unread_notifications && (
                                <span className="bg-destructive absolute end-1.5 top-1.5 flex size-4 items-center justify-center rounded-full text-[10px] font-bold text-white">
                                    {library.unread_notifications}
                                </span>
                            )}
                        </Link>
                        <DropdownMenu>
                            <DropdownMenuTrigger className="hover:bg-accent flex items-center gap-2 rounded-full p-1 pe-3 text-start">
                                <UserInfo user={auth.user} />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="min-w-56 rounded-lg" align="end">
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <nav className="flex gap-1 overflow-x-auto border-t px-4 py-2 md:hidden">
                    {nav.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
                                item.active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
                            )}
                        >
                            <item.icon className="size-4" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
        </div>
    );
}
