import {mkdir,rm,copyFile,cp,readdir,readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),dist=new URL('../dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});
for(const file of ['index.html','styles.css','favicon.svg'])await copyFile(new URL(file,root),new URL(file,dist));
await cp(new URL('src/',root),new URL('src/',dist),{recursive:true});
await mkdir(new URL('downloads/',dist),{recursive:true});
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
const local=[],central=[];let offset=0;
for(const name of (await readdir(new URL('extension/',root))).sort()){
 const data=await readFile(new URL('extension/'+name,root)),filename=Buffer.from(name),crc=crc32(data);
 const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt16LE(0x21,12);h.writeUInt32LE(crc,14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(filename.length,26);
 const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(0x21,14);c.writeUInt32LE(crc,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(filename.length,28);c.writeUInt32LE(offset,42);
 local.push(h,filename,data);central.push(c,filename);offset+=h.length+filename.length+data.length;
}
const directory=Buffer.concat(central),end=Buffer.alloc(22),count=central.length/2;end.writeUInt32LE(0x06054b50);end.writeUInt16LE(count,8);end.writeUInt16LE(count,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
await writeFile(new URL('downloads/careeros-autofill.zip',dist),Buffer.concat([...local,directory,end]));
console.log('Built static app and optional Chrome extension in dist/.');
