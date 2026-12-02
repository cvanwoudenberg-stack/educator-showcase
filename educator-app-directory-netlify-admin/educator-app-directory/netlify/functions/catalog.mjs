import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
import {readFileSync} from 'node:fs';
const seed = JSON.parse(readFileSync(new URL('../../data/apps.json',import.meta.url),'utf8'));
const digest = s => createHash('sha256').update(s).digest();
export default async req => {
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 try {
 const store=getStore({name:'educator-catalog',consistency:'strong'});
 if(req.method==='GET') return reply(await store.get('apps',{type:'json'}) ?? seed);
 if(req.method!=='PUT' && req.method!=='POST') return reply({error:'Method not allowed'},405);
 const secret=process.env.ADMIN_PASSWORD;
 const supplied=req.headers.get('authorization') || '';
 if(!secret || !timingSafeEqual(digest(supplied),digest('Bearer '+secret))) return reply({error:'Invalid password or administrator not configured'},401);
 if(req.method==='POST') return reply({ok:true});
 const apps=await req.json();
 if(!Array.isArray(apps)||apps.length>500||JSON.stringify(apps).length>1000000) return reply({error:'Invalid catalogue'},400);
 for(const a of apps){if(!a || typeof a.title!=='string'||!a.title.trim()||typeof a.description!=='string'||typeof a.category!=='string'||typeof a.url!=='string'||!Array.isArray(a.tags)||!a.tags.every(t=>typeof t==='string')||!['https:','http:'].includes(new URL(a.url).protocol)) return reply({error:'Invalid app fields'},400);}
 await store.setJSON('apps',apps); return reply({ok:true});
 }catch(e){return reply({error:'Catalogue operation failed'},500);}
};
