// 首頁與電影頁共用。電影頁在 <body data-movie="…"> 指定電影。
{
  const $ = id => document.getElementById(id);
  const pic = (inner, box) => `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
  $('defs').innerHTML = `<svg aria-hidden="true">${DEFS}</svg>`;
  const movie = MOVIES.find(m => m.id === document.body.dataset.movie);
  if (movie) {
    $('blurb').textContent = movie.text;
    $('games').innerHTML = [...new Set(movie.games.map(g => g.when))].map(when => `<section><h2>${when}</h2><div class="set">${movie.games.filter(g => g.when === when).map(g =>
      `<a class="tile" href="${g.url}">${pic(g.art(), '0 0 1600 900')}<span><b>${g.name}</b><em>${g.text}<small>${g.info}</small></em><i>玩這個遊戲</i></span></a>`).join('')}</div></section>`).join('');
  } else {
    $('movies').innerHTML = MOVIES.map(m => `<a class="tile" href="${m.page}">${pic(m.art(), '0 0 800 500')}<span><b>${m.name}</b><em>${m.text}<small>${m.year} 年電影，${m.games.length} 個遊戲</small></em><i>選這部電影</i></span></a>`).join('');
    document.querySelector('.home').classList.toggle('solo', MOVIES.length === 1);
  }
}
