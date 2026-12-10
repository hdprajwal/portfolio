import type { ReactNode } from 'react';

// Closes a post: a short rule, the sign-off line, then the author's name.
export function SignOff({
  children,
  name = 'Prajwal',
}: {
  children: ReactNode;
  name?: string;
}) {
  return (
    <div className="mt-[2.5em] mb-[1em]">
      <span aria-hidden className="mb-6 block h-px w-12 bg-border" />
      <div className="text-[1.15em] font-medium tracking-[-0.01em] italic text-foreground [&>p]:m-0">
        {children}
      </div>
      <p className="mt-1 mb-0 text-muted-foreground">{name}</p>
    </div>
  );
}
