// Version publique : site statique, sans clé, sans IA, sans serveur. Usage : npm run build:public
import { build } from 'vite';

process.env.VF_BASE = process.env.VF_BASE ?? '/VerseFall/';
process.env.VITE_PUBLIC_BUILD = '1';
await build({ build: { outDir: 'dist-public', emptyOutDir: true } });
