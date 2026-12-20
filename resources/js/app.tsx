import '../css/app.css';
import './bootstrap';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const fallbackAppName = import.meta.env.VITE_APP_NAME || 'HS-Apps';
let currentAppTitle = fallbackAppName;

function syncHeadBranding(props: Record<string, any> | undefined) {
    const systemSettings = props?.systemSettings as
        | { app_title?: string | null; school_favicon_url?: string | null }
        | undefined;

    const configuredTitle = systemSettings?.app_title?.trim();
    currentAppTitle = configuredTitle || fallbackAppName;

    const faviconUrl = systemSettings?.school_favicon_url?.trim() || '/favicon.ico';
    const faviconEl = document.getElementById('app-favicon') as HTMLLinkElement | null;
    if (faviconEl && faviconEl.getAttribute('href') !== faviconUrl) {
        faviconEl.setAttribute('href', faviconUrl);
    }
}

router.on('navigate', (event) => {
    syncHeadBranding(event.detail.page.props as Record<string, any>);
});

createInertiaApp({
    title: (title) => (title ? `${title} - ${currentAppTitle}` : currentAppTitle),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        syncHeadBranding(props.initialPage.props as Record<string, any>);
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});
