import { clock, draw, frameLoop, init, surface } from 'vgpu';

import shader from './terrain.wgsl';

const COLUMNS = 560;
const ROWS = 320;
const INTRO_SECONDS = 2.4;

export async function renderTerrain(canvas: HTMLCanvasElement): Promise<() => void> {
    const gpu = await init();
    const output = surface(gpu, canvas, { dpr: [1, 2], clearColor: [0, 0, 0, 0] });

    const terrain = draw(gpu, {
        shader,
        vertices: 6,
        instances: COLUMNS * ROWS,
        blend: { color: { src: 'one', dst: 'one-minus-src-alpha' }, alpha: { src: 'one', dst: 'one-minus-src-alpha' } },
    });

    await terrain.compile(output);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const time = clock(gpu);

    let pointerTarget: [number, number] = [0, 0];
    let pointer: [number, number] = [0, 0];

    const trackPointer = (event: PointerEvent) => {
        pointerTarget = [(event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1];
    };

    if (!reducedMotion) {
        window.addEventListener('pointermove', trackPointer, { passive: true });
    }

    frameLoop(gpu, (frame) => {
        pointer = [
            pointer[0] + (pointerTarget[0] - pointer[0]) * 0.045,
            pointer[1] + (pointerTarget[1] - pointer[1]) * 0.045,
        ];

        terrain.set({
            params: {
                resolution: output.size,
                time: reducedMotion ? 0 : time.time,
                intro: reducedMotion ? 1 : 1 - (1 - Math.min(1, time.time / INTRO_SECONDS)) ** 3,
                pixelRatio: output.dpr,
                aspect: output.size[0] / output.size[1],
                columns: COLUMNS,
                rows: ROWS,
                pointer,
            },
        });
        frame.pass(output, terrain);
    });

    return () => {
        window.removeEventListener('pointermove', trackPointer);
        gpu.dispose();
    };
}
