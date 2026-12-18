import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.tsx',
            refresh: true,
        }),
        react(),
    ],
    esbuild: {
        drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    },
    build: {
        chunkSizeWarningLimit: 600,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules')) {
                        if (id.includes('@headlessui')) {
                            return 'vendor-ui';
                        }
                        if (
                            id.includes('react') ||
                            id.includes('@inertiajs') ||
                            id.includes('axios') ||
                            id.includes('scheduler')
                        ) {
                            return 'vendor-core';
                        }
                    }
                },
            },
        },
    },
});
