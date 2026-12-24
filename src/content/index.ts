import pl from './pl.json';
import en from './en.json';

export type Content = typeof pl;
export type Lang = 'pl' | 'en';
export const content: Record<Lang, Content> = { pl, en: en as Content };
/** Tekst w nawiasie kwadratowym to miejsce do uzupełnienia. */
export const isPlaceholder = (text: string) => /^\s*\[|\[[^\]]+\]/.test(text);
