/** Réglages de construction. Lus sans Vite aussi (essais sous Node), d'où l'accès prudent à import.meta.env. */
interface BuildEnv {
  BASE_URL?: string;
  VITE_PUBLIC_BUILD?: string;
}

const env: BuildEnv = (import.meta as unknown as { env?: BuildEnv }).env ?? {};

/** Racine du site, avec sa barre finale : « / » dans AI Studio, « /VerseFall/ » sur GitHub Pages. */
export const BASE_URL: string = env.BASE_URL ?? '/';

/** Version publique et statique : la chronique écrite, sans clé, sans IA, sans serveur. */
export const PUBLIC_BUILD: boolean = env.VITE_PUBLIC_BUILD === '1';

export const assetUrl = (path: string): string => BASE_URL + path.replace(/^\//, '');
