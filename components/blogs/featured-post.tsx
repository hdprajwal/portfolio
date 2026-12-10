import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Post } from '@/lib/posts';
import { readingMinutes } from '@/lib/reading-time';
import { ViewTransition } from '@/components/view-transition';

// The home page's lead post: cover in the same bordered 16:9 frame as the
// post page hero (so the view transition morphs it), then title and meta.
export default function FeaturedPost({ post }: { post: Post }) {
  const dateStr = new Date(post.date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
  const isExternalImg = post.image ? /^https?:\/\//.test(post.image) : false;

  return (
    <Link
      href={`/blog/${post.slug}`}
      transitionTypes={['hero']}
      className="group block rounded-md transition-[scale] duration-150 ease-out active:scale-[0.99]"
    >
      {post.image ? (
        <ViewTransition name={`post-image-${post.slug}`} share="hero-morph">
          <div className="border-border relative w-full overflow-hidden rounded-md border">
            <div className="bg-muted relative aspect-video w-full">
              <Image
                src={post.image}
                alt=""
                fill
                sizes="(max-width: 699px) 100vw, 672px"
                unoptimized={isExternalImg}
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
              />
            </div>
          </div>
        </ViewTransition>
      ) : null}

      <p className="text-eyebrow text-muted-foreground mt-4">Featured</p>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        {/* No shared title transition: the post page puts its title above
            the image, so morphing it would cross the image mid-flight. */}
        <h3 className="text-foreground-strong text-title text-balance">
          {post.title}
        </h3>
        <ArrowRight className="text-muted-foreground size-3.5 shrink-0 -translate-x-1 opacity-0 transition-[opacity,translate] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:translate-x-0" />
      </div>
      <p className="text-muted-foreground text-meta mt-1.5">
        <time dateTime={post.date} className="tabular-nums">
          {dateStr}
        </time>
        {` · ${readingMinutes(post.content)} min read`}
      </p>
    </Link>
  );
}
