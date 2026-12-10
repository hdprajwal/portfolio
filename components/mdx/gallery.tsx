'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { Dialog } from '@base-ui/react/dialog';
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type GalleryImage = { src: string; alt: string; caption?: string };

// A LinkedIn-style photo mosaic: the first photo takes a 2x2 tile and the
// rest fill single tiles around it (dense flow keeps the grid gap-free).
// Clicking a tile opens a full-screen viewer with prev/next, arrow keys,
// swipe, and the caption underneath.
export function Gallery({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;
  const count = images.length;

  const step = useCallback(
    (dir: 1 | -1) =>
      setIndex((i) => (i === null ? i : (i + dir + count) % count)),
    [count]
  );

  // Horizontal swipe on touch screens; ignore mostly-vertical drags.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };

  const current = index === null ? null : images[index];

  // The grid is a fixed 3x3: the big 2x2 tile plus five small ones. Photos
  // past those six stay in the viewer, counted as "+N" on the last tile.
  const MAX_TILES = 6;
  const visible = images.slice(0, MAX_TILES);
  const hidden = count - visible.length;

  return (
    <>
      <div className="not-typeset my-[1.5em] grid grid-flow-dense auto-rows-[7.5rem] grid-cols-3 gap-1.5 sm:auto-rows-[11rem]">
        {visible.map((img, i) => {
          const isLast = i === visible.length - 1;
          const showMore = isLast && hidden > 0;
          return (
            <button
              key={img.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={
                showMore
                  ? `Open photo ${i + 1} of ${count}, ${hidden} more after it`
                  : `Open photo ${i + 1} of ${count}: ${img.alt}`
              }
              className={cn(
                'group relative cursor-zoom-in overflow-hidden rounded-md bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-link)]',
                i === 0 && 'col-span-2 row-span-2',
                // Under six photos the 3x3 isn't full: stretch the last tile
                // over the gap left in its row.
                isLast && visible.length === 4 && 'col-span-3',
                isLast && visible.length === 5 && 'col-span-2'
              )}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                unoptimized
                sizes="(min-width: 640px) 672px, 100vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              {showMore ? (
                <span
                  aria-hidden
                  className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-medium text-white sm:text-3xl"
                >
                  +{hidden}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) setIndex(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/90 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup
            className="fixed inset-0 z-50 flex flex-col text-white outline-none transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') step(1);
              if (e.key === 'ArrowLeft') step(-1);
            }}
          >
            <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 text-sm text-white/70">
              <span aria-live="polite">
                {index === null ? '' : `${index + 1} / ${count}`}
              </span>
              <Dialog.Close
                aria-label="Close"
                className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <XIcon className="size-5" />
              </Dialog.Close>
            </div>

            <div
              className="relative min-h-0 flex-1"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {current ? (
                <Image
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  fill
                  unoptimized
                  sizes="100vw"
                  className="object-contain px-2 sm:px-16"
                />
              ) : null}
              {count > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous photo"
                    className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <ChevronLeftIcon className="size-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next photo"
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <ChevronRightIcon className="size-6" />
                  </button>
                </>
              ) : null}
            </div>

            <Dialog.Title className="mx-auto max-w-2xl px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-sm leading-snug font-normal text-white/85">
              {current?.caption ?? current?.alt ?? ''}
            </Dialog.Title>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
