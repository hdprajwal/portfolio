import Link from 'next/link';
import CommandMenu from '@/components/CommandMenu';
import Scatter404 from '@/components/scatter-404';
import { ArrowRight } from 'lucide-react';

const links = [
  { href: '/', label: 'Go home' },
  { href: '/projects', label: 'View projects' },
  { href: '/blog', label: 'Read the blog' },
];

export default function NotFound() {
  return (
    <>
      <main className="flex min-h-screen items-center justify-center overflow-x-clip px-4">
        <div className="w-full max-w-[460px] py-24">
          <h1 className="text-title text-foreground-strong flex items-center gap-2.5">
            <span>404</span>{' '}
            <span aria-hidden="true" className="h-px flex-1 bg-current" />
            <span>not found</span>
          </h1>
          <div className="my-5">
            <Scatter404 />
          </div>
          <p className="text-body text-foreground">It was here a moment ago.</p>

          <nav
            className="mt-10 flex flex-wrap justify-center gap-4"
            aria-label="Quick navigation"
          >
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-meta text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                {label}
              </Link>
            ))}
          </nav>

          <p className="text-subtitle text-muted-foreground mt-6 text-center">
            If you believe this is a broken link,{' '}
            <a
              href="mailto:hdprajwal01@gmail.com?subject=404%20on%20site"
              className="text-foreground-strong decoration-accent-link hover:decoration-foreground-strong underline underline-offset-4 transition-colors"
            >
              let me know
            </a>
            .
          </p>
        </div>
      </main>
      <CommandMenu />
    </>
  );
}
