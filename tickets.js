// 登船記憶任務的船票資料，ticket.html 與 print.html 共用（圖案來自 items.js、scenes.js）
// adv: false 一般船票（Allen 3.6～4）：姓名、艙等、行李一件，兩個選項
// adv: true  進階船票（Allen 5）：姓名、艙等、房號、行李兩件，四到六個選項
const CLASSES = { 1: { n: '頭等艙', c: '#a92f26' }, 2: { n: '二等艙', c: '#1f5c94' }, 3: { n: '三等艙', c: '#2c6b45' } };
const TICKETS = [
  { id: 1, name: '安娜', lady: true, seed: 5, cls: 1, bags: ['umbrella'] },
  { id: 2, name: '湯姆', lady: false, seed: 8, cls: 3, bags: ['violin'] },
  { id: 3, name: '瑪莉', lady: true, seed: 21, cls: 2, bags: ['compass'] },
  { id: 4, name: '約翰', lady: false, seed: 34, cls: 1, bags: ['tophat'] },
  { id: 5, name: '露西', lady: true, seed: 47, cls: 3, bags: ['teacup'] },
  { id: 6, name: '亨利', lady: false, seed: 52, cls: 2, bags: ['lantern'] },
  { id: 7, name: '愛瑪', lady: true, seed: 66, cls: 1, bags: ['book'] },
  { id: 8, name: '喬治', lady: false, seed: 71, cls: 3, bags: ['boots'] },
  { id: 9, name: '蘇菲', lady: true, seed: 131, cls: 2, bags: ['scarf'] },
  { id: 10, name: '彼得', lady: false, seed: 144, cls: 1, bags: ['watch'] },
  { id: 11, name: '海蒂', lady: true, seed: 157, cls: 3, bags: ['accordion'] },
  { id: 12, name: '大衛', lady: false, seed: 163, cls: 2, bags: ['binocs'] },
  { id: 13, name: '珍妮', lady: true, seed: 178, cls: 1, bags: ['perfume'] },
  { id: 14, name: '保羅', lady: false, seed: 189, cls: 3, bags: ['cards'] },
  { id: 15, name: '莉莉', lady: true, seed: 192, cls: 2, bags: ['fan'] },
  { id: 16, name: '馬克', lady: false, seed: 205, cls: 1, bags: ['camera'] },
  { id: 17, name: '艾琳・懷特', lady: true, seed: 83, cls: 2, room: 'D 27', bags: ['fan', 'book'], adv: true },
  { id: 18, name: '威廉・布朗', lady: false, seed: 92, cls: 1, room: 'B 14', bags: ['watch', 'umbrella'], adv: true },
  { id: 19, name: '海倫・格林', lady: true, seed: 105, cls: 3, room: 'F 52', bags: ['scarf', 'accordion'], adv: true },
  { id: 20, name: '查理・史密斯', lady: false, seed: 118, cls: 2, room: 'E 36', bags: ['camera', 'cards'], adv: true },
];

const itemArt = k => `<svg viewBox="-48 -48 96 96" aria-hidden="true">${ITEMS[k].d}</svg>`;
// 固定第三個亂數來決定男女，讓畫像和名字一致
const portrait = t => {
  const r = rng(t.seed * 7919); let n = 0;
  const rnd = () => { n++; const v = r(); return n === 3 ? (t.lady ? .1 : .9) : n === 4 ? .9 : v; };
  return `<svg viewBox="-42 -172 84 84" aria-hidden="true">${person(0, 0, 1, rnd)}</svg>`;
};
const classArt = c => `<i class="cls" style="background:${CLASSES[c].c}">${c}</i>`;

// 整張船票；mark 可標出其中一欄（name / cls / room / bags）
const ticketCard = (t, mark) => {
  const row = (k, label, art, text) => `<div class="f f-${k}${mark === k ? ' hl' : ''}"><div class="art">${art}</div><div><small>${label}</small><b>${text}</b></div></div>`;
  return `<article class="tk${t.adv ? ' adv' : ''}" style="--c:${CLASSES[t.cls].c}">
    <header><span>鐵達尼號船票</span><strong>${t.id} 號</strong></header>
    <div class="fs">${row('name', '乘客', portrait(t), t.name)}${row('cls', '艙等', classArt(t.cls), CLASSES[t.cls].n)}${t.room ? row('room', '房號', '<i class="door"></i>', t.room) : ''}${row('bags', '行李', t.bags.map(itemArt).join(''), t.bags.map(b => ITEMS[b].n).join('、'))}</div>
  </article>`;
};
