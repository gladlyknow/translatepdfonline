export function toPublicOcrErrorMessage(
  raw: string | null | undefined,
  fallback = 'Document translation failed. Please retry.'
): string {
  const msg = (raw || '').trim();
  if (!msg) return fallback;
  const v = msg.toLowerCase();

  if (v.includes('50 mb') || v.includes('oversize') || v.includes('216202')) {
    return 'File exceeds the 50 MB translation limit. Please split or compress the PDF and try again.';
  }
  if (v.includes('same') && v.includes('language')) {
    return 'Source and target languages must be different.';
  }
  if (v.includes('quota') || v.includes('31005') || v.includes('usage limit')) {
    return 'Translation service quota limit reached temporarily. Please try again shortly.';
  }
  if (v.includes('unsupported image') || v.includes('unsupported translation')) {
    return msg;
  }
  if (v.includes('expired')) {
    return 'Translation result expired before download. Please retry the task.';
  }
  if (
    v.includes('connect timeout') ||
    v.includes('fetch failed') ||
    v.includes('socket') ||
    v.includes('econn') ||
    v.includes('network')
  ) {
    return 'Network timeout while transferring the file. Please retry.';
  }
  if (v.includes('timed out') || v.includes('timeout')) {
    return 'Translation timed out. Please split large files or retry.';
  }
  if (v.includes('validation failed') || v.includes('invalid translation request')) {
    return 'The document could not be processed by the translation service. Check file format and try again.';
  }
  if (v.includes('credentials') || v.includes('authorization')) {
    return 'Translation service is temporarily unavailable. Please try again later.';
  }
  if (v.includes('missing')) {
    return 'Required source file is not ready yet. Please retry.';
  }
  return fallback;
}
