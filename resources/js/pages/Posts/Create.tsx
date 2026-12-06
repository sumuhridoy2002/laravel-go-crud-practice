import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

import AppLayout from '../../layouts/AppLayout';

interface PostFormData {
    title: string;
    body: string;
    cover: File | null;
}

const inputClasses =
    'mt-1.5 w-full rounded-xl border border-[#d9cbb8] bg-white px-4 py-2.5 text-sm text-[#302b25] outline-none transition focus:border-[#b98b4e] focus:ring-2 focus:ring-[#b98b4e]/20';

export default function Create() {
    const { data, setData, post, processing, progress, errors } = useForm<PostFormData>({
        title: '',
        body: '',
        cover: null,
    });
    const [preview, setPreview] = useState<string>();

    useEffect(() => {
        if (!data.cover) {
            setPreview(undefined);

            return;
        }

        const url = URL.createObjectURL(data.cover);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [data.cover]);

    function submit(event: FormEvent) {
        event.preventDefault();
        post('/posts', { forceFormData: true, preserveScroll: true });
    }

    function pickCover(event: ChangeEvent<HTMLInputElement>) {
        setData('cover', event.target.files?.[0] ?? null);
    }

    return (
        <AppLayout>
            <Head title="New post" />

            <div className="mx-auto max-w-2xl">
                <Link href="/posts" className="text-xs font-medium text-[#8a8175] hover:text-[#302b25]">
                    ← All posts
                </Link>
                <h1 className="mt-4 font-serif text-4xl text-[#302b25]">Write a post</h1>
                <p className="mt-2 text-sm text-[#736b61]">
                    A title, some words, and a cover image — that’s all it takes.
                </p>

                <form
                    onSubmit={submit}
                    className="mt-8 space-y-6 rounded-3xl border border-[#eadfce] bg-white p-6 shadow-sm sm:p-8"
                >
                    <div>
                        <label htmlFor="title" className="text-sm font-medium text-[#4a4238]">
                            Title
                        </label>
                        <input
                            id="title"
                            type="text"
                            value={data.title}
                            onChange={(event) => setData('title', event.target.value)}
                            className={inputClasses}
                        />
                        {errors.title && <p className="mt-1.5 text-xs text-[#a2432b]">{errors.title}</p>}
                    </div>

                    <div>
                        <label htmlFor="body" className="text-sm font-medium text-[#4a4238]">
                            Body
                        </label>
                        <textarea
                            id="body"
                            rows={6}
                            value={data.body}
                            onChange={(event) => setData('body', event.target.value)}
                            className={inputClasses}
                        />
                        {errors.body && <p className="mt-1.5 text-xs text-[#a2432b]">{errors.body}</p>}
                    </div>

                    <div>
                        <span className="text-sm font-medium text-[#4a4238]">Cover image</span>
                        <label
                            htmlFor="cover"
                            className="mt-1.5 flex cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#d9cbb8] bg-[#fdf8f1] transition hover:border-[#b98b4e]"
                        >
                            {preview ? (
                                <img src={preview} alt="Cover preview" className="h-56 w-full object-cover" />
                            ) : (
                                <span className="px-6 py-12 text-center text-sm text-[#8a8175]">
                                    Click to choose a JPG, PNG, GIF, or WebP — up to 2 MB
                                </span>
                            )}
                        </label>
                        <input
                            id="cover"
                            type="file"
                            accept="image/jpeg,image/png,image/gif,image/webp"
                            onChange={pickCover}
                            className="sr-only"
                        />
                        {errors.cover && <p className="mt-1.5 text-xs text-[#a2432b]">{errors.cover}</p>}
                        {progress && (
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#efe3d2]">
                                <div
                                    className="h-full rounded-full bg-[#b98b4e] transition-all"
                                    style={{ width: `${progress.percentage}%` }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Link href="/posts" className="text-sm text-[#736b61] hover:text-[#302b25]">
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-full bg-[#221f1b] px-6 py-2.5 text-sm font-medium text-[#fffaf3] transition hover:bg-[#3a352e] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Publishing…' : 'Publish'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
