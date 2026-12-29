// 電影與遊戲清單。新增電影：在 MOVIES 加一筆，再複製 titanic.html 改檔名與 data-movie。
// 新增遊戲：在該電影的 games 加一筆。when 是分組標題，同一組會排在一起。
// 遊戲開始頁的小插圖，與電影頁的卡片同一張
const gamePic = url => `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${MOVIES.flatMap(m => m.games).find(g => g.url === url).art()}</svg>`;

// 海報畫布為 800 x 500，背景往左右多畫一些，換比例裁切也不會露白
const TITANIC_ART = () => {
  const r = rng(42);
  const windows = (y, n, x, gap) => times(n, i => R(x + i * gap, y, 9, 11, i % 6 === 4 ? '#8a7a5c' : '#ffdf8e', 2));
  return `<defs>
    <linearGradient id="tSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a2140"/><stop offset=".62" stop-color="#2d6187"/><stop offset="1" stop-color="#e9b98a"/></linearGradient>
    <linearGradient id="tSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24577a"/><stop offset="1" stop-color="#061a2e"/></linearGradient>
    <linearGradient id="tFun" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0bd68"/><stop offset="1" stop-color="#ad6f2c"/></linearGradient>
  </defs>`
    + R(-1600, 0, 4000, 500, 'url(#tSky)')
    + times(180, () => C(r() * 3200 - 1200, r() * 210, .8 + r() * 1.5, '#fff', `opacity="${(.4 + r() * .6).toFixed(2)}"`))
    + E(150, 296, 190, 9, '#f6d3ab', 'opacity=".35"') + E(690, 270, 150, 7, '#f6d3ab', 'opacity=".3"')
    // 煙
    + [[430, 52, 34], [474, 38, 44], [532, 30, 52], [602, 28, 60], [684, 32, 68]].map(([x, y, s]) => E(x, y, s * 1.3, s * .5, '#c9d5dc', 'opacity=".3"')).join('')
    // 桅杆與纜繩
    + L('M400 34V200', '#d8c39a', 5) + L('M400 44L262 232M400 44L538 232', '#b9c9d2', 1.5)
    // 煙囪
    + P('M352 176L358 62H442L448 176Z', 'url(#tFun)') + P('M357 84L358 58Q400 48 442 58L443 84Q400 74 357 84Z', '#161a20')
    // 船艙
    + R(286, 158, 228, 50, '#f4f0e4', 4) + P('M400 158H514V208H400Z', '#cfd3d0') + R(276, 154, 248, 7, '#fffaf0', 3) + windows(174, 11, 297, 19.6)
    + R(262, 196, 276, 48, '#f4f0e4', 4) + P('M400 196H538V244H400Z', '#cfd3d0') + R(254, 192, 292, 7, '#fffaf0', 3) + windows(211, 13, 274, 20)
    // 海面
    + R(-1600, 372, 4000, 128, 'url(#tSea)')
    // 船身
    + P('M232 226Q400 262 568 226Q540 340 486 424H314Q260 340 232 226Z', '#171b22')
    + P('M400 246Q490 244 568 226Q540 340 486 424H400Z', '#2a313b')
    + P('M232 226Q400 262 568 226L564 241Q400 278 236 241Z', '#fffaf0')
    + P('M289 384Q400 396 511 384Q500 404 486 424H314Q300 404 289 384Z', '#b5322a') + P('M400 390Q460 390 511 384Q500 404 486 424H400Z', '#d0483a')
    + L('M400 258V424', '#0b0e13', 4)
    + times(2, i => G(i ? 482 : 318, 304, i ? 1 : 1, L('M0-14V14M-12 4Q0 22 12 4M-7-9H7', '#d9c48f', 5)))
    + times(5, i => C(290 + i * 20, 276, 4, '#ffdf8e') + C(510 - i * 20, 276, 4, '#ffdf8e'))
    // 船頭浪花
    + P('M400 408Q350 404 288 430Q200 440 150 470Q270 446 330 446Q380 444 400 424Q420 444 470 446Q530 446 650 470Q600 440 512 430Q450 404 400 408Z', '#eaf6fa')
    + times(56, i => { const x = r() * 3200 - 1200, y = 388 + r() * 100; return Math.abs(x - 380) < 200 && y < 450 ? '' : L(`M${x} ${y}q14-6 28 0t28 0`, '#8fc0d4', 2.5, 'opacity=".6"'); });
};

const MOVIES = [
  {
    id: 'titanic', name: '鐵達尼號', year: 1997, page: 'titanic.html',
    text: '1912 年，一艘大船第一次出航，也開始了一段船上的愛情。', art: TITANIC_ART,
    games: [
      {
        when: '看電影之前', name: '尋物之旅', url: 'seek.html', text: '在圖畫裡找出藏起來的東西', info: '每個場景約 3 分鐘，適合 1 人或小組',
        art: () => SCENES[0].art() + E(830, 560, 330, 300, '#04111f', 'opacity=".25"')
          + L('M1040 690L1240 860', '#5b3517', 74) + C(830, 480, 290, '#dff2f8') + C(830, 480, 290, 'none', 'stroke="#e0a62e" stroke-width="44"') + G(830, 485, 5, ITEMS.teddy.d),
      },
      {
        when: '看電影之前', name: '登船記憶任務', url: 'ticket.html', text: '記住船票上的內容，等一下再回答', info: '約 5 到 10 分鐘，1 人或多人輪流',
        art: () => R(0, 0, 1600, 900, '#1c5a86') + times(9, i => L(`M${-60 + (i % 2) * 90} ${60 + i * 105}${'q50-34 100 0t100 0'.repeat(9)}`, '#3d7ea9', 9))
          + G(800, 450, 1, R(-565, -265, 1150, 560, '#0b2f4a', 34) + R(-580, -290, 1160, 560, '#f6edd6', 34) + P('M-580-160V-256Q-580-290-546-290H546Q580-290 580-256V-160Z', '#b5322a')
            + L('M-190-120V230M200-120V230', '#cbb98f', 8, 'stroke-dasharray="4 26"') + G(-385, 60, 2.9, ITEMS.tophat.d) + G(5, 60, 2.9, ITEMS.key.d) + G(395, 60, 2.9, ITEMS.umbrella.d), -4),
      },
      {
        when: '看完電影之後', name: '電影問答', url: 'quiz.html', text: '回想劇情來答題，題目會講到結局', info: '20 題約 5 分鐘，1 人或一起討論',
        art: () => R(0, 0, 1600, 900, '#a92f26') + C(800, 450, 620, '#bd3d31') + G(800, 440, 1,
          R(-385, -105, 790, 450, '#5c1410', 30) + R(-400, -130, 790, 450, '#1c2430', 30)
          + G(-400, -140, 1, R(0, -100, 790, 100, '#f6edd6', 16) + times(4, i => P(`M${70 + i * 200} 0l70-100h90l-70 100z`, '#1c2430')), -7)
          + G(-190, 95, 1, R(-140, -120, 280, 240, '#f6edd6', 28) + L('M-62 0L-16 48L66-50', '#16805a', 34))
          + G(180, 95, 1, R(-140, -120, 280, 240, '#f6edd6', 28) + L('M-50-50L50 50M50-50L-50 50', '#b5322a', 34))),
      },
    ],
  },
];
