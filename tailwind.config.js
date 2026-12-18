import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{tsx,ts,jsx,js}',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    primary: '#005A9C',
                    dark: '#003B66',
                    light: '#EAF4FC',
                    sky: '#D6ECFA',
                },
                canvas: {
                    bg: '#F6F9FC',
                    surface: '#FFFFFF',
                },
                ink: {
                    main: '#1F2937',
                    muted: '#64748B',
                },
                line: {
                    subtle: '#E5EAF0',
                },
                state: {
                    success: '#16A36A',
                    warning: '#F2A93B',
                    danger: '#E05252',
                },
                accent: {
                    purple: '#8267C8',
                    cyan: '#36A9CE',
                },
                fm: {
                    topbar: '#14171D',
                    topbarHover: '#232832',
                    subnav: '#D8DDE3',
                    bg: '#C7CDD4',
                    card: '#F2F4F7',
                    cardInner: '#FFFFFF',
                    border: '#B8C0C9',
                    textDark: '#161B22',
                    textMuted: '#4B5563',
                    blue: '#1565D8',
                    blueHover: '#104FB0',
                    greenBg: '#9CB814',
                    badgeGreen: '#16A34A',
                },
            },
            boxShadow: {
                xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
                '2xs': '0 1px 1px 0 rgb(0 0 0 / 0.04)',
            },
            backdropBlur: {
                xs: '2px',
            },
            borderRadius: {
                xs: '0.125rem',
            },
            spacing: {
                '0.2': '0.05rem',
            },
        },
    },

    plugins: [forms],
};
