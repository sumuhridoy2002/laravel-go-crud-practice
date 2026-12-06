import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

export default function AppLayout({ children }: { children: ReactNode }) {
    const { flash } = usePage();
    const toast = typeof flash.toast === 'string' ? flash.toast : null;

    return (
        <div className="min-h-screen bg-[#fdf8f1] text-[#3a342c]">
            <header className="sticky top-0 z-20 border-b border-[#eadfce] bg-[#fdf8f1]/85 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
                    <Link href="/" className="font-serif text-2xl text-[#302b25]">
                        Laravel for Go
                    </Link>
                    <nav className="flex items-center gap-5 text-sm">
                        <Link href="/posts" className="text-[#736b61] transition hover:text-[#302b25]">
                            Posts
                        </Link>
                        <Link
                            href="/posts/create"
                            className="rounded-full bg-[#221f1b] px-4 py-2 text-xs font-medium text-[#fffaf3] transition hover:bg-[#3a352e]"
                        >
                            New post
                        </Link>
                    </nav>
                </div>
            </header>

            {toast && (
                <div className="mx-auto mt-6 w-full max-w-5xl px-6">
                    <p
                        role="status"
                        className="rounded-xl border border-[#c9dcc4] bg-[#eef5e9] px-4 py-3 text-sm text-[#3d5a34]"
                    >
                        {toast}
                    </p>
                </div>
            )}

            <main className="mx-auto w-full max-w-5xl px-6 py-10">{children}</main>
        </div>
    );
}
