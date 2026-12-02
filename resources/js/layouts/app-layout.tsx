import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import ReaderLayout from '@/layouts/reader-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

/** Staff get the sidebar back-office; readers get the top-navigation layout. */
export default ({ children, breadcrumbs, ...props }: AppLayoutProps) => {
    const { auth } = usePage<SharedData>().props;

    if (auth.user.role === 'reader') {
        return <ReaderLayout>{children}</ReaderLayout>;
    }

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
            {children}
        </AppLayoutTemplate>
    );
};
