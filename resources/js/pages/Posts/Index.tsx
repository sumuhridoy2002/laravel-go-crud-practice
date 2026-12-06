import { Head, Link, router } from '@inertiajs/react';

import Pagination from '../../components/Pagination';
import AppLayout from '../../layouts/AppLayout';
import type { Paginator, Post } from '../../types/posts';

interface Props {
    posts: Paginator<Post>;
}

export default function Index({ posts }: Props) {
    const range = posts.from !== null && posts.to !== null ? `${posts.from}–${posts.to}` : '';
    const summary =
        posts.total === 0 ? 'No posts' : range ? `Showing ${range} of ${posts.total}` : `${posts.total} posts`;
    function destroy(post: Post) {
        if (!window.confirm(`Delete “${post.title}”?`)) {
            return;
        }

        router.delete(`/posts/${post.id}`, { preserveScroll: true });
    }

    return (
        <AppLayout>
            <Head title="Posts" />

            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-[11px] font-medium tracking-[0.24em] text-[#9a8f80] uppercase">CRUD demo</p>
                    <h1 className="mt-2 font-serif text-4xl text-[#302b25]">Latest posts</h1>
                </div>
                <p className="text-sm text-[#736b61]">{summary}</p>
            </div>

            {posts.data.length === 0 ? (
                <div className="mt-10 rounded-3xl border border-dashed border-[#d9cbb8] bg-white/60 px-8 py-16 text-center">
                    <h2 className="font-serif text-2xl text-[#302b25]">
                        {posts.total === 0 ? 'No posts yet' : 'Nothing on this page'}
                    </h2>
                    <p className="mt-2 text-sm text-[#736b61]">
                        {posts.total === 0
                            ? 'Create your first post with a cover image.'
                            : 'Try going back to the first page.'}
                    </p>
                </div>
            ) : (
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.data.map((post) => (
                        <article
                            key={post.id}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-[#eadfce] bg-white shadow-sm"
                        >
                            <Link
                                href={`/posts/${post.id}`}
                                className="block aspect-[4/3] overflow-hidden bg-[#f3e6d2]"
                            >
                                {post.image_url ? (
                                    <img
                                        src={post.image_url}
                                        alt={post.title}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#f7ead6,#ead7b8)] text-xs tracking-[0.18em] text-[#a08c6d] uppercase">
                                        No cover
                                    </div>
                                )}
                            </Link>

                            <div className="flex flex-1 flex-col p-5">
                                <p className="text-[11px] tracking-[0.18em] text-[#9a8f80] uppercase">
                                    {post.created_at}
                                </p>
                                <h2 className="mt-2 font-serif text-2xl leading-tight text-[#302b25]">
                                    <Link href={`/posts/${post.id}`} className="transition hover:text-[#8a4b2f]">
                                        {post.title}
                                    </Link>
                                </h2>
                                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#736b61]">{post.body}</p>

                                <div className="mt-auto flex items-center gap-4 pt-5 text-xs font-medium">
                                    <Link href={`/posts/${post.id}/edit`} className="text-[#302b25] hover:underline">
                                        Edit
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => destroy(post)}
                                        className="text-[#a2432b] hover:underline"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <Pagination links={posts.links} lastPage={posts.last_page} />
        </AppLayout>
    );
}
