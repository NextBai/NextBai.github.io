export const supportedLangs = ['zh', 'en'] as const;
export type Lang = (typeof supportedLangs)[number];
export const defaultLang: Lang = 'zh';

export function getLangFromUrl(url: URL): Lang {
  const segment = url.pathname.split('/')[1];
  return supportedLangs.includes(segment as Lang) ? segment as Lang : defaultLang;
}

export function useTranslatedPath(path: string, targetLang: Lang): string {
  const cleanPath = path === '/' ? '' : path.replace(/^\//, '').replace(/\/$/, '');
  return `/${targetLang}${cleanPath ? `/${cleanPath}` : ''}/`;
}
