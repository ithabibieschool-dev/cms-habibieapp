import Dropdown from '@/Components/Dropdown';
import { PropsWithChildren, ReactNode } from 'react';

interface Props {
    title: string;
    active?: boolean;
    align?: 'left' | 'right';
    width?: '48' | '56' | '64' | '72' | '80';
    children: ReactNode;
}

export default function NavDropdown({
    title,
    active = false,
    align = 'left',
    width = '64',
    children,
}: PropsWithChildren<Props>) {
    return (
        <div className="inline-flex items-center">
            <Dropdown>
                <Dropdown.Trigger>
                    <button
                        type="button"
                        className={
                            'inline-flex items-center gap-1 border-b-2 px-1 pt-1 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none ' +
                            (active
                                ? 'border-indigo-500 text-gray-900 font-semibold focus:border-indigo-700'
                                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 focus:border-gray-300 focus:text-gray-700')
                        }
                    >
                        <span>{title}</span>
                        <svg
                            className={`h-4 w-4 transition-transform duration-200 ${
                                active ? 'text-indigo-600' : 'text-gray-400'
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                            />
                        </svg>
                    </button>
                </Dropdown.Trigger>

                <Dropdown.Content align={align} width={width} contentClasses="py-2 bg-white rounded-2xl shadow-xl border border-gray-100">
                    {children}
                </Dropdown.Content>
            </Dropdown>
        </div>
    );
}
