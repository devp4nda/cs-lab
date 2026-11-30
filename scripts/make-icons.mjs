import {writeFile} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
const crc=b=>{let c=0xffffffff;for(const v of b)c=table[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
function chunk(type,data){const name=Buffer.from(type),len=Buffer.alloc(4),check=Buffer.alloc(4);len.writeUInt32BE(data.length);check.writeUInt32BE(crc(Buffer.concat([name,data])));return Buffer.concat([len,name,data,check]);}
const glyphs=['01110','10001','10000','10000','10000','10001','01110'].map((row,i)=>row+'00'+['00001','00001','00010','00100','01000','10000','10000'][i]+'00'+['01111','10000','10000','01110','00001','00001','11110'][i]);
for(const size of [192,512]){
 const raw=Buffer.alloc((size*4+1)*size),unit=Math.floor(size/27),width=19*unit,height=7*unit,left=Math.floor((size-width)/2),top=Math.floor((size-height)/2);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const index=y*(size*4+1)+1+x*4, gx=Math.floor((x-left)/unit),gy=Math.floor((y-top)/unit);
   const letter=gx>=0&&gx<19&&gy>=0&&gy<7&&glyphs[gy][gx]==='1';
   const color=letter?[250,249,246]:[46,97,86];raw.set([...color,255],index);
 }
 const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
 await writeFile(new URL(`../public/icon-${size}.png`,import.meta.url),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
await writeFile(new URL('../public/icon.svg',import.meta.url),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="34" fill="#2e6156"/><text x="96" y="118" text-anchor="middle" font-family="Arial,sans-serif" font-size="64" font-weight="bold" fill="#faf9f6">C/S</text></svg>');
console.log('C/S Lab icons generated.');
