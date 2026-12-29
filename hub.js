// 首頁與電影頁共用。電影頁在 <body data-movie="…"> 指定電影。
{
  const $ = id => document.getElementById(id);
  const pic = (inner, box) => `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
  $('defs').innerHTML = `<svg aria-hidden="true">${DEFS}</svg>`;
  const movie = MOVIES.find(m => m.id === document.body.dataset.movie);
  if (movie) {
    $('poster').innerHTML = pic(movie.art(), '100 0 600 500');
    $('games').innerHTML = [...new Set(movie.games.map(g => g.when))].map(when => `<section><h2>${when}</h2><div class="set">${movie.games.filter(g => g.when === when).map(g =>
      `<a class="tile" href="${g.url}">${pic(g.art(), '0 0 1600 900')}<span><b>${g.name}</b><em>${g.text}</em><i>玩這個遊戲</i></span></a>`).join('')}</div></section>`).join('');
  } else {
    $('movies').innerHTML = MOVIES.map(m => `<a class="tile" href="${m.page}">${pic(m.art(), '0 0 800 500')}<span><b>${m.name}</b><em>${m.games.length} 個遊戲</em><i>選這部電影</i></span></a>`).join('');
    $('movies').classList.toggle('solo', MOVIES.length === 1);
  }
}
