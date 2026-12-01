import {test} from 'node:test';import assert from 'node:assert/strict';
import {correctPresenter} from './api/correct-current-presenter.js';
test('jednorázová výměna Petra za Danielu zachová ostatní data a výseč',()=>{
 const from='82b5b714-9c12-4f68-8d79-9a0fc2c462e6',to='14fed825-4ed7-4ef0-8275-e1eb94c07134';
 const people=Array.from({length:13},(_,i)=>({id:String(i),name:'Jméno '+i,email:'test'+i+'@example.cz'}));people[11]={id:from,name:'Petr Michalík'};people[6]={id:to,name:'Daniela Pešková',email:'daniela@example.cz'};
 const state={revision:426,people,winners:[{...people[11],at:'2026-12-01T08:56:51Z'}],rotation:.8380802555884159,animalsEnabled:true,currentDraw:{id:'8963707f-8ef3-48d8-9de8-7f7217fbf3f2',winnerId:from,completedAt:1,endRotation:.8380802555884159,phases:[{from:0,to:10,duration:20,samples:[0,5,10]}]}};
 const next=correctPresenter(state,426);assert.equal(next.winners.at(-1).id,to);assert.equal(state.winners.at(-1).id,from);assert.deepEqual(next.people,state.people);assert.equal(next.winners.at(-1).email,'daniela@example.cz');assert.equal(next.winners.at(-1).at,state.winners.at(-1).at);assert.equal(next.currentDraw.winnerId,to);assert.equal(next.currentDraw.completedAt,1);assert.notEqual(next.currentDraw.id,state.currentDraw.id);assert.equal(Math.floor(((2*Math.PI-next.rotation)%(2*Math.PI))/(2*Math.PI/13)),6);assert.equal(next.rotation,next.currentDraw.endRotation);assert.equal(next.animalsEnabled,true);
 assert.throws(()=>correctPresenter(state,425));assert.throws(()=>correctPresenter(next,426));assert.throws(()=>correctPresenter({...state,winners:[{id:to},...state.winners]},426));assert.throws(()=>correctPresenter({...state,currentDraw:{...state.currentDraw,completedAt:null}},426));
});
