import { build } from 'esbuild';
await build({entryPoints:['src/bpe.ts'], outfile:'dist/bpe.js', bundle:true, platform:'browser', format:'esm', target:'es2022', legalComments:'linked'});
await build({entryPoints:['src/content.ts'], outfile:'dist/content.js', bundle:true, platform:'browser', format:'iife', target:'es2022', legalComments:'linked'});
