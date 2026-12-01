import Image from 'next/image';

import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';
import { Brand as BrandType } from '@/shared/types/blocks/common';

export function BrandLogo({ brand }: { brand: BrandType }) {
  const rawSrc = brand.logo?.src ?? '';
  const logoSrc =
    !rawSrc || rawSrc === '/brand/tpdf.svg' ? '/brand/logo.webp' : rawSrc;
  const isSvg = logoSrc.endsWith('.svg');
  const unoptimized = isSvg || logoSrc.startsWith('http');
  const logoAlt = brand.logo?.alt || brand.title || 'TranslatePDFOnline';

  return (
    <Link
      href={brand.url || '/'}
      target={brand.target || '_self'}
      title={brand.title ?? brand.logo?.alt ?? 'TranslatePDFOnline'}
      className={cn(
        'group inline-flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-90',
        brand.className
      )}
    >
      {brand.logo && (
        <span className="relative flex size-[30px] shrink-0 items-center justify-center overflow-hidden rounded-[7px] bg-[#082f3c] ring-1 ring-black/10 dark:ring-white/15">
          <Image
            src={logoSrc}
            alt={logoAlt}
            width={30}
            height={30}
            className="h-full w-full object-contain"
            unoptimized={unoptimized}
          />
        </span>
      )}
      {brand.title && (
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground whitespace-nowrap">
          {brand.title}
        </span>
      )}
    </Link>
  );
}
