/**
 * Converts rich HTML text (bold, italic) into LinkedIn-compatible Unicode math symbols.
 */
export const convertToLinkedInUnicode = (htmlContent: string): string => {
  if (!htmlContent) return '';

  const toMathBold = (str: string) =>
    str.replace(/[A-Za-z0-9]/g, (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d434 + (code - 97));
      if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
      return char;
    });

  const toMathItalic = (str: string) =>
    str.replace(/[A-Za-z]/g, (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d434 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d44e + (code - 97));
      return char;
    });

  let formatted = htmlContent
    .replace(/<b>(.*?)<\/b>|<strong>(.*?)<\/strong>/gi, (_, p1, p2) => toMathBold(p1 || p2))
    .replace(/<i>(.*?)<\/i>|<em>(.*?)<\/em>/gi, (_, p1, p2) => toMathItalic(p1 || p2))
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = formatted;
  return (tempDiv.textContent || '').trim().slice(0, 3000);
};