'use strict';

// За кассой. Номер лота остаётся неизменным в сохранениях.
const Shop = (() => {
  const goods = [
    {"id":1,"price":3400,"face":"seller","name":"Соседи"},
    {"id":2,"price":3900,"face":"valera","name":"Ты где был?"},
    {"id":3,"price":4500,"face":"natasha","name":"Грамота от Наташки"},
    {"id":14,"price":5100,"face":"seller","name":"Викей ТВ"},
    {"id":8,"price":5800,"face":"valera","name":"Властелин писек"},
    {"id":9,"price":6600,"face":"valera","name":"Валера в 3D"},
    {"id":11,"price":7500,"face":"valera","name":"Собери лук в ЦУМе"},
    {"id":5,"price":8500,"face":"vova","name":"Тихая охота"},
    {"id":6,"price":9600,"face":"basov","name":"Лемурия"},
    {"id":10,"price":10900,"face":"seller","name":"Чёрный кирпич"},
    {"id":7,"price":12300,"face":"stas","name":"Картошка на вынос"},
    {"id":12,"price":14000,"face":"valera3","name":"Циркуль Валеры"},
    {"id":13,"price":16500,"face":"valera4","name":"Шахтёрнет"},
    {"id":15,"price":20500,"face":"natasha","name":"Волшебная палочка"},
    {"id":4,"price":25000,"face":"seller","name":"Пучит животик"}
  ];
  const key = 'valera_shop_v1', paid = new WeakSet();
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  function read() {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const s = JSON.parse(raw);
        return valid(s.balance) && Array.isArray(s.owned) && s.owned.every(valid) ? s : null;
      }
      // До магазина сохранялись только рекорды. Переносим их до записи нового рекорда.
      let balance = 0;
      for (let id = 1; id <= 10; id++) {
        const best = localStorage.getItem('valera_best2_l' + id);
        if (!best) continue;
        try { const n = JSON.parse(best)?.total; if (valid(n)) balance += n; } catch {}
      }
      return { balance, owned: [] };
    } catch { return null; }
  }
  function save(s) {
    if (!valid(s.balance)) return false;
    try { localStorage.setItem(key, JSON.stringify(s)); return true; }
    catch { return false; }
  }
  function credit(level, total) {
    const s = read();
    if (!s || !valid(total)) return null;
    if (paid.has(level)) return s.balance;
    s.balance += total;
    if (!save(s)) return null;
    paid.add(level);
    return s.balance;
  }

  let wallet, sel = 0, view, message, openedAt;
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const number = i => String(i + 1).padStart(2, '0');
  const owned = item => wallet?.owned.includes(item.id);
  const error = 'Нет доступа к сохранению. Покупка отменена.';
  function open() {
    wallet = read();
    view = 'grid'; message = '';
    sel = Math.max(0, goods.findIndex(item => !owned(item)));
    setState('shop');
  }
  function back() {
    if (view === 'grid') setState('title');
    else { view = 'grid'; message = ''; }
    Sound.play('select');
  }

  const effects = {"none":"none","mono":"grayscale(1)","blur":"blur(3.5px)","negative":"invert(1)","retro":"sepia(.95)","ice":"hue-rotate(165deg)","neon":"saturate(2) hue-rotate(285deg)"};
  let media = null, effect = 'none';
  function applyFilter(id) {
    if (!Object.hasOwn(effects,id)) return;
    effect = id;
    document.getElementById('game').style.filter = effects[id];
  }
  try {
    if (read()?.owned.includes(goods[9].id)) applyFilter(localStorage.getItem('valera_filter'));
  } catch {}
  window.canViewShopReward = i => !!media && sel===i && owned(goods[i]);
  function show() {
    if (media) return;
    Sound.play('coin'); Music.stop();
    media = document.createElement('iframe');
    media.title = goods[sel].name;
    media.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#0c141e';
    media.allowFullscreen = true;
    media.src = 'shop/index.html?v=1217&i='+sel+'&fx='+effect+'&wand='+Number(G.Rewards.enabled.wand)+'&belly='+Number(G.Rewards.enabled.belly);
    (document.fullscreenElement || document.body).appendChild(media);
    media.focus();
  }
  window.addEventListener('message', e => {
    if (!media || e.origin!==location.origin || e.source!==media.contentWindow || !e.data?.shop) return;
    if (owned(goods[sel]) && ((goods[sel].id===15 && e.data.action==='wand') || (goods[sel].id===4 && e.data.action==='belly'))) {
      G.Rewards.toggle(e.data.action,e.data.value===true);
    }
    if (e.data.action==='fx' && sel===9 && owned(goods[9])) {
      applyFilter(e.data.value);
      try { localStorage.setItem('valera_filter',effect); } catch {}
    }
    if (e.data.action==='close') {
      media.remove(); media=null; view='grid'; message=''; window.focus(); Music.play('title');
    }
  });
  function accept() {
    const item = goods[sel];
    wallet = read();
    if (owned(item)) return show();
    if (!wallet || wallet.balance < item.price) {
      message = wallet ? 'Не хватает ' + fmt(item.price - wallet.balance) + ' очк. Проходи уровни ещё раз!' : error;
      view = 'grid'; Sound.play('warn'); return;
    }
    if (view === 'grid') { view = 'confirm'; Sound.play('select'); return; }
    const next = { balance: wallet.balance - item.price, owned: [...wallet.owned, item.id] };
    if (!save(next)) { message = error; view = 'grid'; Sound.play('warn'); return; }
    wallet = next; show();
  }
  function update(I) {
    if (media) return;
    if (I.pressed('pause') || I.pressed('throw')) return back();
    if (view === 'grid') {
      const d = I.pressed('left') ? -1 : I.pressed('right') ? 1 : I.pressed('up') ? -5 : I.pressed('down') ? 5 : 0;
      if (d) { sel = (sel + d + goods.length) % goods.length; message = ''; Sound.play('select'); }
    }
    if (I.anyPressed() && (view !== 'confirm' || G.t-openedAt >= 0.28)) accept();
  }

  const amber = '#ffbc46', mint = '#87edbe', paper = '#fff2d8', dim = '#aac0d1';
  const label = (s,x,y,size=9,color=paper,align='center') => G.text(s,x,y,{size,color,align});
  function rect(c,x,y,w,h,color) { c.fillStyle = color; c.fillRect(x,y,w,h); }
  function portrait(c, who, x, y, size) {
    const img = G.portraits[who === 'valera' ? 'valeraOrig' : who] || G.portraits[who];
    if (img) c.drawImage(img,x,y,size,size);
  }
  function button(c,x,y,w,color,text) {
    rect(c,x,y+3,w,42,'#090e15'); rect(c,x,y,w,42,color);
    rect(c,x,y,w,2,'#ffffff40'); label(text,x+w/2,y+17,9);
  }
  // Координаты кнопок и попаданий отсчитываются от центра игрового поля.
  function tap(x,y) {
    if (media) return;
    x -= WIDE/2;
    if (view !== 'grid') {
      if (y < 236 || y >= 282) return;
      if (x >= -228 && x < -60) back();
      else if (x >= -48 && x < 228) accept();
      return;
    }
    if (x >= -294 && x < -200 && y >= 5 && y < 51) return back();
    const col = Math.floor((x+295)/119), row = Math.floor((y-56)/71);
    if (col<0 || col>=5 || row<0 || row>=3) return;
    sel = row*5+col; message = ''; accept();
  }
  const covers = new Map();
  function cover(c,item,x,y) {
    const files = {"1":"lot21-1.png","2":"lot21-0.png","3":"lot21-2.png","4":"lot21-4.png","5":"lot21-7.png","6":"lot21-8.png","7":"lot21-10.png","8":"lot21-14.png","9":"lot21-5.png","10":"lot21-9.png","11":"lot21-6.png","12":"lot21-11.png","13":"lot21-12.png","14":"lot21-13.png","15":"lot21-3.png"};
    const file=files[item.id];
    if (!file) return portrait(c,item.face,x+38,y+3,40);
    if (!covers.has(file)) { const img=new Image(); img.src='shop/'+file; covers.set(file,img); }
    const img=covers.get(file);
    if (img.naturalWidth) {
      const scale=Math.min(64/img.naturalWidth,39/img.naturalHeight);
      const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
      c.drawImage(img,x+57-w/2,y+22-h/2,w,h);
    }
  }
  function grid(c) {
    const mid = W/2, cx = mid-295;
    button(c,mid-294,6,94,'#30465b','НАЗАД');
    label('МАГАЗИН У НАСТИ',mid-180,13,14,amber,'left');
    label('ОТКРЫТО '+(wallet?.owned.length||0)+'/15',mid-179,35,8,dim,'left');
    label('НА СЧЕТУ',mid+294,9,8,dim,'right');
    label(wallet ? fmt(wallet.balance)+' ОЧК.' : 'НЕДОСТУПНО',mid+294,26,13,mint,'right');
    goods.forEach((item,i)=>{
      const x = cx+(i%5)*119, y = 56+Math.floor(i/5)*71;
      const has = owned(item), active = sel===i, canBuy = wallet && wallet.balance>=item.price;
      const edge = active ? amber : has ? '#579e85' : '#43546a';
      rect(c,x,y+3,113,65,'#070c14'); rect(c,x,y,113,65,edge);
      rect(c,x+2,y+2,109,61,has ? '#184139' : active ? '#543621' : '#1b2b3b');
      rect(c,x+2,y+43,109,20,active ? '#a44411' : '#0b1520');
      label(number(i),x+8,y+8,8,active ? amber : dim,'left');
      if (has) cover(c,item,x,y);
      else label('?',x+57,y+10,25,active ? amber : '#d1dfeb');
      label(has ? 'ОТКРЫТЬ' : fmt(item.price),x+57,y+49,10,has||canBuy ? mint : active ? paper : dim);
    });
    rect(c,cx,274,589,58,'#111e2d');
    portrait(c,'seller',cx+4,276,56);
    const line = message || (!wallet ? 'Сохранение недоступно.' : owned(goods[sel]) ? goods[sel].name+' • Открыть бесплатно' : 'Сначала платишь, потом узнаешь за что.');
    label(line,cx+69,286,9,message ? amber : paper,'left');
    label(!wallet ? 'Проверь настройки браузера.' : wallet.owned.length===goods.length ? 'Всё раскуплено. Валера, ты легенда!' : 'Очки за пройденные уровни можно тратить здесь.',cx+69,307,8,dim,'left');
    if (!G.Touch?.on) label('СТРЕЛКИ - выбор     ENTER - открыть     ESC - назад',mid,341,8,dim);
  }
  function dialog(c) {
    const item=goods[sel], mid=W/2, x=mid-248;
    rect(c,x,55,496,254,'#080e16'); rect(c,x,51,496,254,amber); rect(c,x+2,53,492,250,'#132232');
    label('СЕКРЕТНЫЙ ЛОТ '+number(sel),x+20,70,10,amber,'left');
    label('ЦЕНА '+fmt(item.price),x+476,70,9,dim,'right');
    rect(c,x+20,91,456,1,'#47596a');
    label('ПОТРАТИТЬ '+fmt(item.price)+' ОЧКОВ?',mid,120,14);
    label('Останется '+fmt(wallet.balance-item.price)+' очк.',mid,157,10,mint);
    label('Обмена и возврата нет. Даже по знакомству.',mid,197,9,dim);
    button(c,mid-228,236,168,'#334960','ОТМЕНА');
    button(c,mid-48,236,276,'#b84c14','КУПИТЬ ВСЛЕПУЮ');
    if (!G.Touch?.on) label('ESC',mid-144,289,7,dim), label('ENTER',mid+90,289,7,dim);
  }
  function draw(c) {
    if (G.bg.shop) c.drawImage(G.bg.shop,0,0,W,H);
    rect(c,0,0,W,H,'rgba(6,12,21,0.84)');
    if (media || view==='grid') grid(c); else dialog(c);
  }
  window.addEventListener('storage', e=>{ if (e.key===key && App.state==='shop') wallet=read(); });
  return { open, credit, draw, tap, update };
})();
