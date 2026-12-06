import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import laravel from '../../images/laravel.svg';
import sky from '../../images/sky.webp';
import { buildSteps } from '../welcome/buildSteps';

interface Props {
    laravelVersion: string;
    moduleVersion: string;
}

const docs = 'https://laravel.com/go/docs';
const builtOn = 'December 6, 2026';

const highlights = [
    'Posts CRUD — index, show, create, edit, and delete',
    'Cover image uploads stored on the public disk',
    'Typed validation with Inertia error handling',
    'Flash messages, pagination, and feature tests',
];

export default function Welcome({ laravelVersion, moduleVersion }: Props) {
    return (
        <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#fffaf3] text-[#5f5a52]">
            <Terrain />

            <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <p className="animate-rise flex items-center gap-2 text-[11px] font-medium tracking-[0.24em] text-[#8a8175] uppercase">
                    <span className="size-1.5 rounded-full bg-[#f53003]" />
                    Laravel for Go
                </p>
                <h1
                    className="animate-rise mt-5 font-serif text-4xl leading-[1.05] text-[#302b25] sm:text-6xl md:text-7xl"
                    style={{ animationDelay: '120ms' }}
                >
                    Full-stack Go,
                    <br />
                    the Laravel way.
                </h1>
                <p
                    className="animate-rise mt-6 max-w-xl text-sm leading-6 text-[#736b61] sm:text-base"
                    style={{ animationDelay: '240ms' }}
                >
                    Expressive routing, models, queues, and Inertia — a complete toolkit for shipping Go applications
                    with Laravel's signature developer experience.
                </p>
                <div className="animate-rise mt-9 flex items-center gap-3" style={{ animationDelay: '360ms' }}>
                    <a
                        href={docs}
                        target="_blank"
                        className="rounded-full bg-[#221f1b] px-6 py-2.5 text-sm font-medium text-[#fffaf3] shadow-lg transition hover:bg-[#3a352e]"
                    >
                        Get started
                    </a>
                    <span className="rounded-full border border-[#221f1b]/10 bg-white/50 px-4 py-2.5 text-xs font-medium text-[#736b61] backdrop-blur-sm">
                        v{moduleVersion}
                    </span>
                </div>
            </section>

            <section className="relative z-10 mx-auto w-full max-w-5xl px-6 pb-16">
                <div className="rounded-3xl border border-[#e7dac6] bg-white/60 p-6 shadow-sm backdrop-blur-sm sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-[11px] font-medium tracking-[0.24em] text-[#9a8f80] uppercase">
                                Practice project
                            </p>
                            <h2 className="mt-2 font-serif text-3xl text-[#302b25]">What’s inside this build</h2>
                        </div>
                        <span className="rounded-full border border-[#f53003]/20 bg-[#f53003]/5 px-3 py-1 text-[11px] font-medium text-[#b23d1b]">
                            Learning in public
                        </span>
                    </div>

                    <p className="mt-4 max-w-2xl text-sm leading-6 text-[#736b61]">
                        A hands-on Laravel for Go project: a complete Posts CRUD with cover uploads, server-side
                        validation, Inertia forms, pagination, and feature tests — built to learn the framework end to
                        end.
                    </p>

                    <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-[#eadfce] bg-white/70 p-4">
                            <dt className="text-[11px] tracking-[0.18em] text-[#9a8f80] uppercase">Laravel for Go</dt>
                            <dd className="mt-1 font-serif text-2xl text-[#302b25]">v{moduleVersion}</dd>
                            <p className="mt-1 text-[11px] text-[#9a8f80]">framework reports v{laravelVersion}</p>
                        </div>
                        <div className="rounded-2xl border border-[#eadfce] bg-white/70 p-4">
                            <dt className="text-[11px] tracking-[0.18em] text-[#9a8f80] uppercase">Built</dt>
                            <dd className="mt-1 font-serif text-2xl text-[#302b25]">{builtOn}</dd>
                        </div>
                        <div className="rounded-2xl border border-[#eadfce] bg-white/70 p-4">
                            <dt className="text-[11px] tracking-[0.18em] text-[#9a8f80] uppercase">Stack</dt>
                            <dd className="mt-1 text-sm leading-6 font-medium text-[#302b25]">
                                Go · Inertia · React · TypeScript · Tailwind
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                        <div>
                            <h3 className="text-sm font-medium text-[#4a4238]">What we built</h3>
                            <ul className="mt-3 space-y-2">
                                {highlights.map((item) => (
                                    <li key={item} className="flex gap-2.5 text-sm leading-6 text-[#736b61]">
                                        <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#f53003]" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-[#4a4238]">Explore it</h3>
                            <p className="mt-3 text-sm leading-6 text-[#736b61]">
                                Try the full flow: create a post with a cover image, edit it, browse the pages, and
                                delete it.
                            </p>
                            <div className="mt-4 flex flex-wrap gap-3">
                                <Link
                                    href="/posts"
                                    className="rounded-full bg-[#221f1b] px-5 py-2.5 text-sm font-medium text-[#fffaf3] transition hover:bg-[#3a352e]"
                                >
                                    Open Posts demo
                                </Link>
                                <Link
                                    href="/posts/create"
                                    className="rounded-full border border-[#d9cbb8] bg-white/60 px-5 py-2.5 text-sm font-medium text-[#4a4238] transition hover:border-[#b98b4e] hover:text-[#302b25]"
                                >
                                    Create a post
                                </Link>
                            </div>
                            <a
                                href={docs}
                                target="_blank"
                                className="mt-4 inline-block text-xs font-medium text-[#8a8175] underline decoration-[#f53003]/30 underline-offset-4 hover:text-[#302b25]"
                            >
                                Read the Laravel for Go docs →
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <section className="relative z-10 mx-auto w-full max-w-5xl px-6 pb-16">
                <div className="rounded-3xl border border-[#e7dac6] bg-white/60 p-6 shadow-sm backdrop-blur-sm sm:p-8">
                    <p className="text-[11px] font-medium tracking-[0.24em] text-[#9a8f80] uppercase">Under the hood</p>
                    <h2 className="mt-2 font-serif text-3xl text-[#302b25]">How this build works, line by line</h2>
                    <p className="mt-4 max-w-2xl text-sm leading-6 text-[#736b61]">
                        প্রতিটা ফাইল কী কাজ করে, কোন লাইন কী করে — কোডসহ লাইন ধরে ব্যাখ্যা। প্রতিটা কার্ডে ক্লিক করে খুলুন।
                    </p>

                    <div className="mt-6 space-y-3">
                        {buildSteps.map((step) => (
                            <details
                                key={step.number}
                                className="group overflow-hidden rounded-2xl border border-[#eadfce] bg-white/70"
                            >
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/80 [&::-webkit-details-marker]:hidden">
                                    <span className="min-w-0">
                                        <span className="block text-[11px] font-medium tracking-[0.18em] text-[#9a8f80] uppercase">
                                            {step.number} · {step.title}
                                        </span>
                                        <span className="mt-1 block truncate font-mono text-xs text-[#4a4238]">
                                            {step.file}
                                        </span>
                                    </span>
                                    <span className="chevron text-[#9a8f80]">▾</span>
                                </summary>

                                <div className="border-t border-[#f0e6d8] px-5 py-5">
                                    <p className="text-sm leading-6 text-[#736b61]">{step.summary}</p>

                                    {step.code && (
                                        <pre className="mt-4 overflow-x-auto rounded-xl bg-[#221f1b] p-4 text-[11.5px] leading-5 text-[#f4e9da]">
                                            <code>{step.code}</code>
                                        </pre>
                                    )}

                                    <ol className="mt-4 space-y-2 text-sm leading-6 text-[#5f5a52]">
                                        {step.notes.map((note, index) => (
                                            <li key={index} className="flex gap-2.5">
                                                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#f53003]" />
                                                <span>
                                                    {note.code && (
                                                        <code className="rounded bg-[#f3e6d2] px-1.5 py-0.5 font-mono text-[11px] text-[#8a4b2f]">
                                                            {note.code}
                                                        </code>
                                                    )}
                                                    {note.code && ' — '}
                                                    {note.text}
                                                </span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="relative z-10 flex items-center justify-center gap-4 pb-7">
                <img
                    src={laravel}
                    alt="Laravel"
                    title={`Laravel for Go v${moduleVersion}`}
                    className="h-6 w-auto opacity-65"
                />
                <a
                    href={docs}
                    target="_blank"
                    className="text-[11px] font-medium text-[#736b61] underline decoration-[#f53003]/30 underline-offset-4 transition hover:text-[#302b25] hover:decoration-[#f53003]"
                >
                    Documentation
                </a>
                <Link
                    href="/posts"
                    className="text-[11px] font-medium text-[#736b61] underline decoration-[#f53003]/30 underline-offset-4 transition hover:text-[#302b25] hover:decoration-[#f53003]"
                >
                    Posts demo
                </Link>
            </footer>
        </div>
    );
}

/** Draws the WebGPU terrain over the dawn sky, with a pure-CSS fallback for browsers without WebGPU. */
function Terrain() {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [rendering, setRendering] = useState(false);

    useEffect(() => {
        let stop: (() => void) | undefined;
        let cancelled = false;

        import('../welcome/terrain')
            .then(({ renderTerrain }) => renderTerrain(canvas.current!))
            .then((dispose) => {
                if (cancelled) return dispose();
                stop = dispose;
                setRendering(true);
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
            stop?.();
        };
    }, []);

    return (
        <>
            <div
                className="pointer-events-none absolute inset-0"
                style={{ background: 'linear-gradient(180deg, #fff7ec 0%, #ffe6cf 46%, #fffaf3 100%)' }}
            />
            <div
                className="pointer-events-none absolute left-1/2 top-[30%] size-[76vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255, 210, 154, 0.8) 0%, rgba(255, 210, 154, 0.28) 45%, rgba(255, 210, 154, 0) 72%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0 bg-cover bg-top opacity-[0.35] mix-blend-soft-light"
                style={{ backgroundImage: `url(${sky})` }}
            />
            <canvas
                ref={canvas}
                aria-hidden
                className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-1000 ${rendering ? 'opacity-100' : 'opacity-0'}`}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse at center, rgba(255, 250, 243, 0.9) 0%, rgba(255, 250, 243, 0.45) 42%, rgba(255, 250, 243, 0) 72%)',
                }}
            />
            <div className="grain pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-multiply" />
        </>
    );
}
