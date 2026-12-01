/**
 * 浏览器端图片规范化：
 * 百度大模型文档翻译后端使用 pdf-lib 封装单页 PDF，仅原生嵌入 PNG/JPEG。
 * 当用户选择 WebP 或 BMP 图片时，先在浏览器 Canvas 无损转为 PNG 再上传。
 */
export async function normalizeImageFileForPdfWrap(file: File): Promise<File> {
  const lower = file.name.toLowerCase();
  const needsConvert =
    file.type === 'image/webp' ||
    file.type === 'image/bmp' ||
    /\.(webp|bmp)$/i.test(lower);
  if (!needsConvert || typeof document === 'undefined') {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );
    if (!blob) return file;

    const pngName = file.name.replace(/\.[^.]+$/, '') + '.png';
    return new File([blob], pngName, { type: 'image/png' });
  } catch {
    return file;
  }
}
