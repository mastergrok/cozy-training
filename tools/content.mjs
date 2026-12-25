// node tools/content.mjs seal  : chiffre content/content.json dans public/content.bin
// node tools/content.mjs open  : déchiffre public/content.bin dans content/content.json
// La clé est dans le fichier .key (jamais publié). C'est la partie après #setup= du lien de configuration.
import fs from 'fs';import {webcrypto as c} from 'crypto';import {deflateSync,inflateSync} from 'fflate';
const root=new URL('../',import.meta.url),f=p=>new URL(p,root);
let k=fs.existsSync(f('.key'))?fs.readFileSync(f('.key'),'utf8').trim():'';
if(!k){if(process.argv[2]!=='seal'||fs.existsSync(f('public/content.bin')))throw 'Fichier .key manquant';k=Buffer.from(c.getRandomValues(new Uint8Array(32))).toString('base64url');fs.writeFileSync(f('.key'),k,{mode:0o600})}
const key=await c.subtle.importKey('raw',Buffer.from(k,'base64url'),'AES-GCM',false,['encrypt','decrypt']);
const lire=async()=>{const u=fs.readFileSync(f('public/content.bin'));return Buffer.from(inflateSync(new Uint8Array(await c.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},key,u.subarray(12)))))};
const pareil=async()=>{try{return(await lire()).equals(fs.readFileSync(f('content/content.json')))}catch{return false}}; // rien à refaire si le contenu n'a pas changé
if(process.argv[2]==='seal'&&await pareil())console.log('content.bin inchangé');
else if(process.argv[2]==='seal'){const iv=c.getRandomValues(new Uint8Array(12)),p=deflateSync(fs.readFileSync(f('content/content.json')),{level:9}),b=new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},key,p));fs.writeFileSync(f('public/content.bin'),Buffer.concat([iv,b]));console.log('content.bin',b.length+12)}
else{const p=await lire();fs.mkdirSync(f('content/'),{recursive:true});fs.writeFileSync(f('content/content.json'),p);console.log('content.json')}
