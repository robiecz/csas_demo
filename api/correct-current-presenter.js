import {load,save} from '../store.mjs';
import {createHash,timingSafeEqual,randomUUID} from 'node:crypto';
const FROM='82b5b714-9c12-4f68-8d79-9a0fc2c462e6',TO='14fed825-4ed7-4ef0-8275-e1eb94c07134';
const DRAW='8963707f-8ef3-48d8-9de8-7f7217fbf3f2';
const fail=message=>{throw Object.assign(Error(message),{status:409})};
export function correctPresenter(state,revision,now=Date.now()){
 if(state.revision!==revision)fail('Seznam se mezitím změnil.');
 const plan=state.currentDraw,previous=state.winners.at(-1);
 if(plan?.id!==DRAW||plan.winnerId!==FROM||previous?.id!==FROM||!plan.completedAt||now<(state.lockedUntil||0))fail('Aktuální losování již neodpovídá požadované opravě.');
 const oldIndex=state.people.findIndex(p=>p.id===FROM),newIndex=state.people.findIndex(p=>p.id===TO);
 if(oldIndex<0||newIndex<0||state.winners.some(w=>w.id===TO))fail('Účastníci již neodpovídají požadované opravě.');
 const next=structuredClone(state),tau=Math.PI*2,delta=(oldIndex-newIndex)*tau/state.people.length;
 const normalize=a=>((a%tau)+tau)%tau;
 next.winners[next.winners.length-1]={...state.people[newIndex],at:previous.at};
 next.currentDraw={...next.currentDraw,id:randomUUID(),winnerId:TO,endRotation:normalize(plan.endRotation+delta),correctedFrom:{drawId:plan.id,winnerId:FROM,at:new Date(now).toISOString()},phases:plan.phases.map(p=>({...p,from:p.from+delta,to:p.to+delta,...(p.samples?{samples:p.samples.map(a=>a+delta)}:{})}))};
 next.rotation=next.currentDraw.endRotation;
 return next;
}
export default async function handler(req,res){
 const reply=(status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
 try{
 if(Date.now()>Date.parse('2026-12-02T23:59:59Z'))return reply(410,{error:'Jednorázová oprava již není dostupná.'});
 if(req.method!=='POST')return reply(405,{error:'Použij POST.'});
 const password=process.env.ADMIN_PASSWORD;if(!password)return reply(503,{error:'Administrace není nastavena.'});
 const hash=x=>createHash('sha256').update(x).digest();
 if(!timingSafeEqual(hash(req.headers.authorization||''),hash('Basic '+Buffer.from('admin:'+password).toString('base64'))))return reply(401,{error:'Přihlas se do administrace.'});
 if(req.headers.origin&&req.headers.origin!=='https://'+req.headers.host)return reply(403,{error:'Neplatný původ.'});
 const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
 const state=await load(),next=correctPresenter(state,body.revision);
 await save(next,state.revision);
 return reply(200,{ok:true,winner:next.winners.at(-1).name,revision:next.revision});
 }catch(e){return reply(e.status||500,{error:e.status?e.message:'Oprava se nepodařila.'})}
}
