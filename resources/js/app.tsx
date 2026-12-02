import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
}

const appName = import.meta.env.VITE_APP_NAME || 'Bibliothèque CHU';

// Keep <html dir/lang> in sync when the user switches between French and Arabic.
function applyDirection(props: Record<string, unknown>) {
    const locale = (props.locale as string) ?? 'fr';
    document.documentElement.lang = locale;
    document.documentElement.dir = (props.dir as string) ?? 'ltr';
}

router.on('navigate', (event) => applyDirection(event.detail.page.props));

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);
        applyDirection(props.initialPage.props);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#12A08A',
    },
});

// This will set light / dark mode on load...
initializeTheme();
