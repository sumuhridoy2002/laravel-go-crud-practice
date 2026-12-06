import { Head, Link, router } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import type { Post } from '../../types/posts';

interface Props {
    post: Post;
}

export default function Show({ post }: Props) {
    function destroy() {
        if (!window.confirm(`Delete “${post.title}”?`)) {
            return;
        }

        router.delete(`/posts/${post.id}`);
    }

    return (
        <AppLayout>
            <Head title={post.title} />

            <article className="mx-auto max-w-3xl">
                <Link href="/posts" className="text-xs font-medium text-[#8a8175] hover:text-[#302b25]">
                    ← All posts
                </Link>

                <p className="mt-6 text-[11px] tracking-[0.18em] text-[#9a8f80] uppercase">{post.created_at}</p>
                <h1 className="mt-2 font-serif text-4xl leading-tight text-[#302b25] sm:text-5xl">{post.title}</h1>

                {post.image_url && (
                    <img
                        src={post.image_url}
                        alt={post.title}
                        className="mt-6 w-full rounded-3xl border border-[#eadfce] object-cover"
                    />
                )}

                <p className="mt-6 whitespace-pre-line text-base leading-7 text-[#4a4238]">{post.body}</p>

                <div className="mt-8 flex items-center gap-5">
                    <Link
                        href={`/posts/${post.id}/edit`}
                        className="rounded-full bg-[#221f1b] px-5 py-2.5 text-sm font-medium text-[#fffaf3] transition hover:bg-[#3a352e]"
                    >
                        Edit post
                    </Link>
                    <button type="button" onClick={destroy} className="text-sm text-[#a2432b] hover:underline">
                        Delete
                    </button>
                </div>
            </article>
        </AppLayout>
    );
}
