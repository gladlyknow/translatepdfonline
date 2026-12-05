'use client';

import { lucideIconRegistry } from '@/shared/blocks/common/lucide-icon-registry';
import { riIconRegistry } from '@/shared/blocks/common/ri-icon-registry';

function detectIconLibrary(name: string): 'ri' | 'lucide' {
  if (name && name.startsWith('Ri')) {
    return 'ri';
  }
  return 'lucide';
}

export function SmartIcon({
  name,
  size = 24,
  className,
  ...props
}: {
  name: string;
  size?: number;
  className?: string;
  [key: string]: any;
}) {
  const library = detectIconLibrary(name);
  const IconComponent =
    library === 'ri'
      ? riIconRegistry[name] || riIconRegistry.RiQuestionLine
      : lucideIconRegistry[name] || lucideIconRegistry.HelpCircle;

  return <IconComponent size={size} className={className} {...props} />;
}
