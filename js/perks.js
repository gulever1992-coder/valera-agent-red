'use strict';
// Покупки действуют поверх штатных атак. Коллизии, сценарные предметы и сохранения уровней не меняются.
G.Rewards = (() => {
  const ids = { wand:15, belly:4 };
  const enabled = { wand:false, belly:false };
  function load() {
    try {
      const owned=JSON.parse(localStorage.getItem('valera_shop_v1'))?.owned || [];
      for (const k of Object.keys(ids)) enabled[k]=owned.includes(ids[k]) && localStorage.getItem('nastya_'+k)==='1';
    } catch {}
  }
  load();
  window.addEventListener('storage', load);
  function toggle(k,on) {
    if (!Object.hasOwn(ids,k)) return;
    try { localStorage.setItem('nastya_'+k,on?'1':'0'); } catch {}
    enabled[k]=!!on;
  }
  const wand=new Image(), bolts=new Image();
  wand.src='shop/wand.png'; bolts.src='shop/bolts.png';
  const active=()=>App.state==='play' && !Scene.dialog && App.level?.canPause && !App.level?.P?.cine;
  const size=()=>enabled.belly && active() ? 1+.34*Math.sin(App.t*2.4) : 1;
  function stick(c,x,y,d=1,s=1,angle=-.46) {
    if(!enabled.wand||!active()||!wand.naturalWidth)return;
    c.save();c.translate(x,y);c.scale(d*s,s);c.rotate(angle);
    c.drawImage(wand,-5,-13,36,26);c.restore();
  }
  function bolt(c,x,y,angle=0,i=1) {
    if(!bolts.naturalWidth)return;
    c.save(); c.translate(x,y);c.rotate(angle);
    c.drawImage(bolts,i*94,0,94,42,-20,-9,40,18);c.restore();
  }
  const states=new WeakMap();
  function update(p,world,dt,ctl,I) {
    if(!enabled.wand||!active()||!world.playerAttack||p.dead||p.hidden||p.held||p.stuck||p.auto||p.seq)return;
    let state=states.get(p);
    if(!state||state.world!==world){state={world,shots:[],cd:0};states.set(p,state)}
    state.cd-=dt;
    if(ctl&&!p.climb&&state.cd<=0&&(I.held('punch')||I.pressed('punch'))){
      const d=p.facing||1,up=I.held('up'),s=p.sc||1;
      state.cd=.24;
      if(world.castSpell && p instanceof L6.Player){
        if(!p.hasWand || p.wmode!=='wand') { p.cast(world,I); p.castCool=.24; }
        return;
      }
      const a=up?-Math.PI/3:0;
      state.shots.push({x:p.x+d*31*s,y:p.y-(p.crouch?23:42)*s,
        vx:d*Math.cos(a)*435,vy:Math.sin(a)*435,age:0,kind:'punch',hit:new Set(),fr:Math.floor(Math.random()*7)});
      Sound.play('zap',.42);
    }
    state.shots=state.shots.filter(b=>{
      b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.age>1.12||b.x<0||b.x>world.w)return false;
      world.playerAttack({x:b.x-12,y:b.y-12,w:24,h:24},2,b,p);
      return !b.hit.size;
    });
  }
  function draw(c,p,x,y) {
    if(!enabled.wand||!active())return;
    const state=states.get(p);
    if(!state)return;
    for(const b of state.shots)bolt(c,x+b.x-p.x,y+b.y-p.y,Math.atan2(b.vy,b.vx),b.fr);
    if(p.hasRifle?.()||p.forcePose||p.hidden||p.dead||p.climb||p.stuck||p.castT>0)return;
    const d=p.facing||1,s=(p.sc||1)*size();
    const running=p.anim==='run'||p.anim==='walk';
    const handX=p.crouch?19:running?16:20, handY=p.crouch?19:running?40:26;
    c.save(); c.translate(x,y); c.scale(G.TX||1,1);
    stick(c,handX*d*s,-handY*s,d,s,G.Input.held('up')?-1.05:state.cd>.14?-.12:-.53);
    c.restore();
  }
  return {enabled,toggle,size,update,draw,stick,bolt};
})();
