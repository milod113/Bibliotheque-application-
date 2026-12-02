import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { useTrans } from '@/hooks/use-trans';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { AlarmClock, ArrowLeftRight, BookCopy, BookOpenText, CalendarClock, LayoutGrid, Settings2, Stethoscope, Tags, Users } from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth, library } = usePage<SharedData>().props;
    const { t, isRtl } = useTrans();

    const agentItems: NavItem[] = [
        { title: t('Tableau de bord'), url: route('agent.dashboard'), icon: LayoutGrid },
        { title: t('Réservations'), url: route('agent.reservations.index'), icon: CalendarClock, badge: library?.pending_reservations },
        { title: t('Prêts et retours'), url: route('agent.loans.index'), icon: ArrowLeftRight },
        { title: t('Retards'), url: route('agent.loans.index', { filtre: 'retard' }), icon: AlarmClock, badge: library?.overdue_loans, badgeTone: 'danger' },
        { title: t('Catalogue'), url: route('agent.books.index'), icon: BookCopy },
        { title: t('Lecteurs'), url: route('agent.readers.index'), icon: Users },
    ];

    const adminItems: NavItem[] = [
        { title: t('Spécialités'), url: route('admin.categories.index'), icon: Tags },
        { title: t('Services'), url: route('admin.services.index'), icon: Stethoscope },
        { title: t('Paramètres'), url: route('admin.settings.edit'), icon: Settings2 },
    ];

    const readerItems: NavItem[] = [{ title: t('Vue lecteur'), url: route('catalog.index'), icon: BookOpenText }];

    return (
        <Sidebar collapsible="icon" variant="inset" side={isRtl ? 'right' : 'left'}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('agent.dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain label={t('Bibliothèque')} items={agentItems} />
                {auth.user.role === 'admin' && <NavMain label={t('Administration')} items={adminItems} />}
                <NavMain label={t('Lecteur')} items={readerItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
