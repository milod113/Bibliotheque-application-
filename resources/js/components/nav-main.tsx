import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ items = [], label }: { items: NavItem[]; label?: string }) {
    const page = usePage();
    const current = window.location.origin + page.url;

    const isActive = (url: string) => {
        const target = new URL(url);
        const here = new URL(current);
        if (target.search) return here.pathname === target.pathname && here.search === target.search;
        if (here.searchParams.get('filtre') === 'retard') return false;
        // "/agent" is a prefix of every agent page: only match it exactly.
        return here.pathname === target.pathname || (target.pathname.split('/').length > 2 && here.pathname.startsWith(target.pathname + '/'));
    };

    return (
        <SidebarGroup className="px-2 py-0">
            {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                            <Link href={item.url} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                        {!!item.badge && (
                            <SidebarMenuBadge className={cn('rounded-full', item.badgeTone === 'danger' ? 'bg-danger-soft text-destructive' : 'bg-accent text-accent-foreground')}>
                                {item.badge}
                            </SidebarMenuBadge>
                        )}
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
