import { build } from 'esbuild';
await build({entryPoints:['src/bpe.ts'], outfile:'dist/bpe.js', bundle:true, platform:'browser', format:'esm', target:'es2022', legalComments:'linked'});
