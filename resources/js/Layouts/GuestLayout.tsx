import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas-bg px-4 py-8 sm:px-6">
            <div className="mb-6 flex flex-col items-center">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand-primary border border-brand-sky shadow-2xs">
                        <ApplicationLogo className="h-7 w-7 fill-current" />
                    </div>
                </Link>
            </div>

            <div className="w-full overflow-hidden bg-white px-6 py-8 shadow-sm sm:max-w-md rounded-2xl border border-line-subtle">
                {children}
            </div>
        </div>
    );
}
