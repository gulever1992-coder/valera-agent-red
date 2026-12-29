const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const engine=fs.readFileSync(__dirname+'/../js/engine.js','utf8');const level=fs.readFileSync(__dirname+'/../js/level3.js','utf8');
const src=engine.slice(engine.indexOf('// Ограничиваем число'),engine.indexOf('// качественное уменьшение'));
const recover=level.slice(level.indexOf('const wallRetry'),level.indexOf('L3.load ='));
function make(policy,webp=[],mobile=true){
 const stats={requests:[],active:0,max:0,warnings:[]};
 class Image {set src(url){this.url=url;stats.requests.push(url);stats.active++;stats.max=Math.max(stats.max,stats.active);setTimeout(()=>{stats.active--;const res=policy(url,stats.requests);if(res==='ok'){this.naturalWidth=1195;this.naturalHeight=720;this.onload?.()} else if(res==='zero'){this.onload?.()}else this.onerror?.()},2)}removeAttribute(){} }
 const G={VER:'1210'}, WEBP_OK=new Set(webp), L3={img:{}}; const ctx=vm.createContext({G,L3,window:{WEBP_OK,matchMedia:true,WALLS3:{wall_corridor:{img:'assets/wall_corridor.jpg'}}},WEBP_OK,matchMedia:()=>({matches:mobile}),Image,Map,Date,Promise,setTimeout,clearTimeout,console:{warn: (...a)=>stats.warnings.push(a)}});vm.runInContext(src+'\n'+recover,ctx);return {G,L3,stats};
}
(async()=>{
 let t=make((u)=>u.includes('retry=')?'ok':'fail'); let img=await t.G.loadImage('assets/wall_corridor.jpg');assert.equal(img.naturalWidth,1195);assert.equal(t.stats.requests.length,2);assert.match(t.stats.requests[1],/\?v=1210&retry=/);console.log('PASS JPEG retry after transient failure');
 t=make(u=>u.includes('.webp')?'fail':'ok',['assets/a.png']);assert.ok(await t.G.loadImage('assets/a.png'));assert.deepEqual(t.stats.requests,['assets/a.webp?v=1210','assets/a.png?v=1210']);console.log('PASS WebP fallback to original');
 t=make(()=> 'ok');const promises=Array.from({length:20},(_,i)=>t.G.loadImage('assets/'+i+'.png'));assert.equal(promises[0],t.G.loadImage('assets/0.png'));await Promise.all(promises);assert.equal(t.stats.max,6);assert.equal(t.stats.requests.length,20);console.log('PASS mobile concurrency maximum six and in-flight deduplication');
 t=make(()=> 'ok',[],false);await Promise.all(Array.from({length:30},(_,i)=>t.G.loadImage('assets/'+i+'.png')));assert.equal(t.stats.max,12);console.log('PASS desktop concurrency maximum twelve');
 t=make((u)=>u.includes('retry=')?'ok':'zero');assert.ok(await t.G.loadImage('assets/a.jpg'));console.log('PASS zero-size load retried');
 let online=false;t=make(()=>online?'ok':'fail');assert.equal(await t.G.loadImage('assets/wall_corridor.jpg'),null);assert.equal(t.stats.warnings.length,1);online=true;t.L3.ensureWall('wall_corridor');t.L3.ensureWall('wall_corridor');await new Promise(r=>setTimeout(r,25));assert.ok(t.L3.img.wall_corridor);assert.equal(t.stats.requests.length,3);console.log('PASS missing level-three wall recovers in game without reload');
 t=make(()=> 'ok');let a=Array.from({length:8},(_,i)=>t.G.loadImage('asset'+i+'.jpg'));let b=t.G.loadImage('wall.jpg',true);await Promise.all([...a,b]);assert.equal(t.stats.requests[6],'wall.jpg?v=1210');console.log('PASS foreground priority');
})().catch(e=>{console.error(e);process.exitCode=1});
