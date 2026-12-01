import {test} from 'node:test';import assert from 'node:assert/strict';
import {correctPresenter} from './api/correct-current-presenter.js';
test('correction preserves identities, history and wheel alignment',()=>{
 const people=Array.from({length:13},(_,i)=>({id:String(i),name:'Candidate '+i}));
 const state={revision:2,people,winners:[{...people[11],at:'2026-01-01T12:00:00Z'}],rotation:.8380802555884159,currentDraw:{id:'test-draw',winnerId:'11',completedAt:1,endRotation:.8380802555884159,phases:[{from:0,to:10,duration:20,samples:[0,5,10]}]}};
 const args={revision:2,drawId:'test-draw',fromId:'11',toId:'6'};
 const next=correctPresenter(state,args);assert.equal(next.winners.at(-1).id,'6');assert.equal(state.winners.at(-1).id,'11');assert.deepEqual(next.people,state.people);assert.equal(next.winners.at(-1).at,state.winners.at(-1).at);assert.equal(next.currentDraw.winnerId,'6');assert.equal(next.currentDraw.completedAt,1);assert.notEqual(next.currentDraw.id,state.currentDraw.id);assert.equal(Math.floor(((2*Math.PI-next.rotation)%(2*Math.PI))/(2*Math.PI/13)),6);assert.equal(next.rotation,next.currentDraw.endRotation);
 assert.throws(()=>correctPresenter(state,{...args,revision:1}));assert.throws(()=>correctPresenter(next,args));assert.throws(()=>correctPresenter({...state,winners:[{id:'6'},...state.winners]},args));assert.throws(()=>correctPresenter({...state,currentDraw:{...state.currentDraw,completedAt:null}},args));
});
