'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, SunDim } from 'lucide-react';
import { useTheme } from 'next-themes';

import { cn } from '@/shared/lib/utils';

type Props = {
  className?: string;
};

export const AnimatedThemeToggler = ({ className }: Props) => {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDarkMode = resolvedTheme === 'dark';

  const changeTheme = async () => {
    const nextTheme = isDarkMode ? 'light' : 'dark';
    const supportsTransition =
      typeof document !== 'undefined' &&
      typeof (document as Document & { startViewTransition?: unknown })
        .startViewTransition === 'function';

    if (!supportsTransition || !buttonRef.current) {
      setTheme(nextTheme);
      return;
    }

    try {
      await document.startViewTransition(() => {
        flushSync(() => {
          document.documentElement.classList.toggle('dark', nextTheme === 'dark');
          setTheme(nextTheme);
        });
      }).ready;

      const { top, left, width, height } =
        buttonRef.current.getBoundingClientRect();
      const y = top + height / 2;
      const x = left + width / 2;
      const right = window.innerWidth - left;
      const bottom = window.innerHeight - top;
      const maxRad = Math.hypot(Math.max(left, right), Math.max(top, bottom));

      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRad}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 500,
          easing: 'ease-in-out',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    } catch {
      setTheme(nextTheme);
    }
  };

  if (!mounted) {
    return (
      <span
        aria-hidden
        className={cn(
          'inline-flex size-9 shrink-0 items-center justify-center rounded-md',
          className
        )}
      />
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={changeTheme}
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
        className
      )}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDarkMode ? <SunDim className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
};
