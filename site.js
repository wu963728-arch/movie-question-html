// 全站共用的頁首與頁尾。改站名：改 NAME，再改各頁 <title>、og 標籤與 og.png
const SITE = (() => {
  const NAME = '電影遊戲';
  const bar = `<a class="logo" href="/"><img src="/icon.svg" alt="" width="40" height="40">${NAME}</a><a href="/about.html">使用說明</a>`;
  const foot = `<div><div><b>${NAME}</b><p>看電影之前暖身，看完電影之後一起回想。</p></div>
    <nav aria-label="頁尾"><a href="/">所有電影</a><a href="/about.html">使用說明</a><a href="/print.html">列印紙本船票</a></nav>
    <small>本站插圖皆為自行繪製。本站為非官方網站，與電影公司無關。</small></div>`;
  document.querySelectorAll('.bar-top').forEach(e => { e.innerHTML = bar; });
  document.querySelectorAll('.foot').forEach(e => { e.innerHTML = foot; });
  return { bar: `<div class="bar-top">${bar}</div>`, foot: `<footer class="foot">${foot}</footer>` };
})();
