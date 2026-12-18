import { ButtonHTMLAttributes } from 'react';

export default function SecondaryButton({
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            type={type}
            className={
                `inline-flex items-center justify-center rounded-xl border border-line-subtle bg-white text-ink-main text-[15px] font-medium min-h-[44px] px-5 py-2.5 shadow-xs transition-all duration-150 ease-in-out hover:bg-brand-light hover:text-brand-primary hover:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-light focus:ring-offset-2 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed ${
                    disabled ? 'opacity-50 cursor-not-allowed' : ''
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
