import {readFile,stat} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
let html;
for(const path of ['out/canvas/index.html','out/canvas.html']){
 try{html=await readFile(path,'utf8');break}catch(e){if(e.code!=='ENOENT')throw e}
}
if(!html)throw Error('Canvas static export missing');
const scripts=[...new Set([...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map(m=>m[1]))];
if(!scripts.length)throw Error('No exported canvas scripts found');
let bytes=0;
for(const src of scripts){if(!src.startsWith('/_next/'))throw Error('Unexpected script path: '+src);bytes+=gzipSync(await readFile('out'+src)).length}
const asset=await stat('out/canvas/avatar.svg');
console.log('Canvas initial referenced JS (gzip):',bytes,'bytes; avatar:',asset.size,'bytes');
if(bytes>250*1024)throw Error('Canvas initial JS exceeds provisional 250 KiB gzip budget');
if(asset.size>64*1024)throw Error('Avatar exceeds 64 KiB budget');
