import { Link } from '@inertiajs/react';

import type { PaginationLink } from '../types/posts';

interface Props {
    links: PaginationLink[];
    lastPage: number;
}

const base =
    'inline-flex min-w-9 items-center justify-center rounded-full border px-3.5 py-2 text-xs font-medium transition';

export default function Pagination({ links, lastPage }: Props) {
    if (lastPage <= 1) {
        return null;
    }

    return (
        <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {links.map((link, index) =>
                link.url ? (
                    <Link
                        key={index}
                        href={link.url}
                        aria-current={link.active ? 'page' : undefined}
                        className={`${base} ${
                            link.active
                                ? 'border-[#221f1b] bg-[#221f1b] text-[#fffaf3]'
                                : 'border-[#e0d2bd] bg-white/70 text-[#736b61] hover:border-[#b98b4e] hover:text-[#302b25]'
                        }`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ) : (
                    <span
                        key={index}
                        aria-disabled
                        className={`${base} border-transparent text-[#c2b6a5]`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ),
            )}
        </nav>
    );
}
