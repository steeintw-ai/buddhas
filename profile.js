// 版面程式：內容都在各資料夾的 data.json，和共用的 works.json、legend.json，這裡只負責排版。
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const get = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.json(); };
const fail = el => { el.innerHTML = '<p class="in">內容沒有載入成功，請檢查網路後重新整理。</p>'; };

// 主題：沒選過就是青燈古佛，選過的記在讀者自己的瀏覽器
const LOOKS = { midnight: '青燈古佛', xuan: '宣紙墨韻', lotus: '白蓮清淨' };
const setLook = k => {
  if (!LOOKS[k]) k = 'midnight';
  document.documentElement.dataset.look = k;
  document.querySelectorAll('.look').forEach(s => { s.value = k; });
};
const saved = () => { try { return localStorage.getItem('zen-look'); } catch { return null; } };
setLook(saved());
document.addEventListener('change', e => {
  if (!e.target.matches('.look')) return;
  setLook(e.target.value);
  try { localStorage.setItem('zen-look', e.target.value); } catch { /* 不能存就只換這一次 */ }
});

const petal = '<path d="M12 4C14.5 9 15 13 12 18 9 13 9.5 9 12 4Z"/><path d="M12 18C7.5 16 4.5 12 4 8 8 9.5 10.5 13 12 18Z"/><path d="M12 18C16.5 16 19.5 12 20 8 16 9.5 13.5 13 12 18Z"/>';
const rule = `<div class="rule"><svg viewBox="0 0 24 24" aria-hidden="true">${petal}</svg></div>`;
// 背景只放一次，內容都是裝飾
const air = `<div class="air" aria-hidden="true"><div class="halo"></div>${[[14, 8, 0, 18], [28, 15, 3, 24], [72, 10, 1, 20], [85, 20, 5, 26], [52, 5, 7, 22]].map(([x, y, w, t]) => `<div class="dust" style="left:${x}%;bottom:${y}%;animation-delay:${w}s;animation-duration:${t}s"></div>`).join('')}
<svg viewBox="0 0 200 200"><path d="M100 18C118 52 128 84 100 120 72 84 82 52 100 18ZM100 120C68 102 42 74 34 42 68 50 90 78 100 120ZM100 120C132 102 158 74 166 42 132 50 110 78 100 120ZM100 120C58 118 26 102 12 76 48 74 78 92 100 120ZM100 120C142 118 174 102 188 76 152 74 122 92 100 120ZM100 120C62 138 36 138 18 122 44 108 74 110 100 120ZM100 120C138 138 164 138 182 122 156 108 126 110 100 120Z"/><circle cx="100" cy="120" r="5"/><circle cx="100" cy="120" r="46" stroke-dasharray="2 4" stroke-width=".5"/></svg>
<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" stroke-width=".4" stroke-dasharray="3 5"/><circle cx="100" cy="100" r="68" stroke-width=".5"/><path d="M100 24C114 54 122 78 100 100 78 78 86 54 100 24ZM100 176C114 146 122 122 100 100 78 122 86 146 100 176ZM24 100C54 86 78 78 100 100 78 122 54 114 24 100ZM176 100C146 86 122 78 100 100 122 122 146 114 176 100ZM46 46C74 56 88 70 100 100 70 88 56 74 46 46ZM154 46C126 56 112 70 100 100 130 88 144 74 154 46ZM46 154C74 144 88 130 100 100 70 112 56 126 46 154ZM154 154C126 144 112 130 100 100 130 112 144 126 154 154Z"/></svg><div class="grain"></div></div>`;
document.body.insertAdjacentHTML('afterbegin', air);
// 頁首：首頁的站名是 h1，內頁的站名連回首頁
const masthead = (nav, up) => {
  const name = `<svg class="lotus" viewBox="2 2 20 20" aria-hidden="true">${petal}<path d="M5 20.5H19"/></svg>諸佛菩薩志`;
  return `<header class="top"><div class="in bar">${up ? `<a class="brand" href="${up}" aria-label="諸佛菩薩志，回首頁">${name}</a>` : `<h1 class="brand">${name}</h1>`}<select class="look" aria-label="換主題">${Object.entries(LOOKS).map(([k, t]) => `<option value="${k}"${k === document.documentElement.dataset.look ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
<nav aria-label="${up ? '跳到段落' : '佛菩薩'}"><div class="in">${nav.map(([t, links]) => `<div>${t ? `<b>${t}</b>` : ''}<p>${links.map(([u, n, c]) => `<a${c ? ` class="${c}"` : ''} href="${u}">${esc(n)}</a>`).join('')}</p></div>`).join('')}</div></nav></header>`;
};
// 右下角的浮動按鈕：捲過一個畫面才出現，按了回到最上方的導覽
const toTop = word => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'totop';
  b.setAttribute('aria-label', `${word}，回到最上方`);
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11.5 12 5.5 18 11.5"/></svg>${word}`;
  b.onclick = () => {
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    document.querySelector('.top a')?.focus({ preventScroll: true });
  };
  const show = () => b.classList.toggle('on', scrollY > innerHeight);
  addEventListener('scroll', show, { passive: true });
  addEventListener('resize', show);
  document.body.append(b);
  show();
};
// 來源標示：名稱和說明只存在 legend.json。每個標籤都是按鈕，滑鼠移過去、按一下或用鍵盤移到都會顯示說明
let L;
const tag = k => `<button type="button" class="tag ${k}" aria-describedby="tip-${k}">${esc(L.tags[k].name)}</button>`;
const legend = hint => `<aside class="key" aria-label="${esc(L.title)}"><h2>${esc(L.title)}</h2><ul>${Object.entries(L.tags).map(([k, t]) => `<li><span class="tag ${k}">${esc(t.name)}</span>${esc(t.text)}</li>`).join('')}</ul>${hint ? '<p>內文的來源標籤，滑鼠移過去或點一下，就會顯示說明。</p>' : ''}</aside>`;
const useLegend = data => {
  L = data;
  // 螢幕閱讀器讀這幾句；畫面上的提示框只有一個，直接放在 body，不會被卡片切掉
  document.body.insertAdjacentHTML('beforeend', `<div hidden>${Object.entries(L.tags).map(([k, t]) => `<span id="tip-${k}">${esc(t.text)}</span>`).join('')}</div><div class="tip" aria-hidden="true"></div>`);
  const tip = document.querySelector('.tip'), at = e => e.target.closest?.('button.tag');
  let on = null, was = null, wait;
  const hide = () => { clearTimeout(wait); on = null; tip.classList.remove('on'); };
  const show = b => {
    clearTimeout(wait);
    on = b;
    tip.textContent = document.getElementById(b.getAttribute('aria-describedby')).textContent;
    const r = b.getBoundingClientRect(), w = document.documentElement.clientWidth, half = tip.offsetWidth / 2, mid = r.left + r.width / 2;
    const x = Math.max(12 + half, Math.min(w - 12 - half, mid)), up = r.top > tip.offsetHeight + 20;
    tip.style.left = `${x + scrollX}px`;
    tip.style.top = `${(up ? r.top - tip.offsetHeight - 10 : r.bottom + 10) + scrollY}px`;
    tip.style.setProperty('--tail', `${mid - x + half}px`);
    tip.classList.toggle('below', !up);
    tip.classList.add('on');
  };
  const later = () => { clearTimeout(wait); wait = setTimeout(hide, 150); };
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    if (at(e)) show(at(e)); else if (e.target === tip) clearTimeout(wait); else if (on && on !== document.activeElement) later();
  });
  document.addEventListener('pointerdown', e => { was = at(e) === on ? on : null; if (!at(e) && e.target !== tip) hide(); });
  document.addEventListener('click', e => { const b = at(e); if (b) b === was && e.pointerType !== 'mouse' ? hide() : show(b); was = null; });
  document.addEventListener('focusin', e => { if (at(e)?.matches(':focus-visible')) show(at(e)); });
  document.addEventListener('focusout', e => { if (at(e) === on) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('resize', hide);
};
const NUM = '壹貳參肆伍陸柒捌玖拾';

// 0056c06、0056c08 → p.56c6–8
const place = q => {
  const [, p, c, l] = /^0*(\d+)([a-c])0*(\d+)$/.exec(q.from), [, p2, c2, l2] = /^0*(\d+)([a-c])0*(\d+)$/.exec(q.to);
  return `p.${p}${c}${l}` + (q.from === q.to ? '' : p + c === p2 + c2 ? `–${l2}` : `–${p2}${c2}${l2}`);
};
const canon = w => w.file.match(/^[A-Z]+/)[0] + String(w.vol).padStart(2, '0');
const cite = (q, W) => {
  const w = W[q.w];
  if (!w.file) return `<cite>《${esc(w.short)}》${esc(q.at)}　<a href="${esc(w.url)}">${esc(w.site)}</a></cite>`;
  return `<cite>《${esc(w.short)}》${w.extent === '1卷' ? '' : `卷 ${q.juan}`}${esc(q.at || '')}　<a href="https://cbetaonline.dila.edu.tw/zh/${w.file}_p${q.from}">${canon(w)} no.${w.no} ${place(q)}</a></cite>`;
};
const picture = (d, base) => `<figure><span class="scroll frame"><i></i><img src="${base}${esc(d.image.src)}" width="${d.image.w}" height="${d.image.h}" alt="${esc(d.image.title)}，${esc(d.image.by)}"></span><figcaption><b>${esc(d.image.title)}</b>${esc(d.image.by)}。${esc(d.image.from)}</figcaption></figure>`;

// 段落裡的法相：圖檔捲到才載入，點一下放大
const pics = (list, base) => `<div class="pics">${list.map(m => `<figure style="--r:${(m.w / m.h).toFixed(3)}"><button type="button" class="zoom" aria-label="放大${esc(m.title)}"><img loading="lazy" src="${base}${esc(m.src)}" width="${m.w}" height="${m.h}" alt="${esc(m.title)}，${esc(m.by)}"></button><figcaption><b>${esc(m.title)}</b>${m.note ? `<span>${esc(m.note)}</span>` : ''}${esc(m.by)}。${esc(m.from)}</figcaption></figure>`).join('')}</div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('.zoom');
  if (!b) return;
  const g = document.createElement('dialog');
  g.className = 'big';
  g.innerHTML = `<button type="button" autofocus>關閉</button>${b.innerHTML}`;
  g.onclick = () => g.close();
  g.onclose = () => { g.remove(); b.focus({ preventScroll: true }); };
  document.body.append(g);
  g.showModal();
});

// 頁尾直接顯示的聲明，首頁和各篇共用
const NOTICE = '<p class="notice"><b>閱讀之前，請先留意</b>本站的說明與白話由 AI（Anthropic 的 Claude）協助整理。編者沒有能力檢正內容是否正確，未經佛學專家審訂，也未經 CBETA 審閱或認可。閱讀時請以經文原文和歷代註疏為準，請勿當作定本引用。</p>';
const homeFooter = `<footer><div class="in"><h2>版權與來源</h2>
${NOTICE}
<p>經文原文出自財團法人佛教電子佛典基金會（CBETA）「CBETA 電子佛典集成」，聲明全文、版本資訊和圖片來源列在各篇頁面最下方。</p>
<p>原文，以及本站整理的說明與白話，都採用<a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">創用 CC 姓名標示─非商業性─相同方式分享 4.0 國際授權條款</a>。古畫和塑像圖片屬公有領域或 CC0，不受這項限制。</p></div></footer>`;
const footer = (d, W) => {
  const art = [d.image, ...d.sections.flatMap(s => s.items.flatMap(i => i.images || []))];
  const used = [...new Set([...d.sections.flatMap(s => s.items.flatMap(i => i.quotes.map(q => q.w))), ...d.texts.map(t => t[0]), ...(d.also || [])])];
  return `<footer><div class="in"><h2>版權與來源</h2>
${NOTICE}
<p>原文多數出自財團法人佛教電子佛典基金會（CBETA）「CBETA 電子佛典集成」。原文，以及本站整理的說明與白話，都採用<a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">創用 CC 姓名標示─非商業性─相同方式分享 4.0 國際授權條款</a>。不在這個授權範圍的，在下方的「版本資訊」裡另外註明。轉載或改作時請保留出處和聲明，並以相同授權釋出。</p>
<details><summary>CBETA 電子佛典資料庫使用說明</summary>
<p>以下照錄 CBETA <a href="https://www.cbeta.org/copyright">版權宣告</a>第一節全文，2026 年 12 月 27 日讀取，最新內容請以該頁為準。</p>
<blockquote cite="https://www.cbeta.org/copyright"><ol>
<li>非營利使用：本資料庫之使用限定於個人或團體非營利性用途。</li>
<li>再傳播規範：將本資料庫以網路、光碟或其它媒體再傳播、節錄引用及再加工發行時，以不改變實質內容為原則，並需於成品附上本說明及版本資訊，以利使用者查詢相關修訂資訊。</li>
<li>錯誤回報：若發現本資料庫中任何錯誤之處，請與本會聯絡。</li>
<li>免責聲明：若因使用本資料庫所產生之任何損害，本會一概不負任何責任。</li>
<li>核心授權：除下方「二、底本來源與授權分類」中特別註明不適用之文獻外，本資料庫未特別說明處皆採用「Creative Commons 姓名標示-非商業性-相同方式分享 4.0 國際授權條款」釋出。</li></ol></blockquote></details>
<details><summary>版本資訊<span>共 ${used.length} 部典籍</span></summary>
<p>CBETA XML TEI P5。文字與標點依 CBETA，只節錄引用的段落，校勘註未收錄。</p>
<ul>${used.filter(k => W[k].file).map(k => { const w = W[k]; return `<li>《${esc(w.title)}》，${esc(w.by)}，${w.canon}第 ${w.vol} 冊 No. ${w.no}，檔名 ${w.file}（${w.date.slice(0, 10)}）${w.rights ? `。${esc(w.rights)}` : ''}</li>`; }).join('')}</ul>
${used.some(k => !W[k].file) ? `<h3>CBETA 以外的來源</h3>
<ul>${used.filter(k => !W[k].file).map(k => `<li>《${esc(W[k].title)}》，${esc(W[k].by)}，不是 CBETA 的內容，只作短引，讀自<a href="${esc(W[k].url)}">${esc(W[k].site)}</a></li>`).join('')}</ul>` : ''}</details>
<details><summary>圖像<span>${art.length} 件</span></summary>
<p>都是公有領域或 CC0 的作品。為了版面裁過邊、縮過尺寸，標明「局部」的只取一部分，畫面本身沒有改動。</p>
<ul>${art.map(m => `<li><a href="${esc(m.url)}">${esc(m.title)}</a>，${esc(m.by)}，${esc(m.from)}</li>`).join('')}</ul></details></div></footer>`;
};

// 基本認識的一條：來源標示、說明、原文。標籤看引用的典籍（works.json 的 kind），經文和論疏都有時，上方並列，每段引文也各自標出
const basic = (i, n, W, base) => {
  const kinds = i.type === 'folk' ? ['folk'] : ['sutra', 'note'].filter(k => i.quotes.some(q => W[q.w].kind === k));
  const each = kinds.length > 1;
  return `<article class="item card${i.images ? ' art' : ''}"><div class="head"><span class="tags">${kinds.map(tag).join('')}</span><span class="num" aria-hidden="true">${NUM[n] || n + 1}</span></div><div><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p>${i.more ? `<a class="more" href="${esc(i.more.url)}">${esc(i.more.text)}</a>` : ''}</div>
<blockquote>${i.quotes.map(q => `${each ? `<div class="who">${tag(W[q.w].kind)}${q.label ? `<b>${esc(q.label)}</b>` : ''}</div>` : q.label ? `<b>${esc(q.label)}</b>` : ''}<p>${esc(q.q)}</p>${cite(q, W)}`).join('')}</blockquote>${i.images ? pics(i.images, base) : ''}</article>`;
};
// 深入解說的一條：先一句重點，再說明，每段原文標出誰說的並附白話
const source = (q, W) => `<blockquote><div class="who">${tag(W[q.w].kind)}<b>${esc(q.who)}</b></div><p>${esc(q.q)}</p>${q.say ? `<p class="say"><i>白話</i>${esc(q.say)}</p>` : ''}${cite(q, W)}</blockquote>`;
const deep = (i, n, W) => {
  const [first, ...rest] = i.quotes;
  return `<article class="deep card"><div class="head"><h3>${esc(i.title)}</h3><span class="num" aria-hidden="true">${NUM[n] || n + 1}</span></div><p class="lead">${esc(i.lead)}</p><p>${esc(i.text)}</p>
${source(first, W)}${rest.length ? `<details><summary>展開 ${rest.length} 段原文<span>${esc([...new Set(rest.map(q => q.who))].join('、'))}</span></summary>${rest.map(q => source(q, W)).join('')}</details>` : ''}</article>`;
};
const section = (s, W, base) => `<section id="${s.id}">${rule}<h2>${esc(s.title)}</h2><p class="full">${esc(s.note)}</p>${s.items.map((i, n) => s.part === 'deep' ? deep(i, n, W) : basic(i, n, W, base)).join('')}</section>`;

const render = (d, W, base = '') => {
  const of = p => d.sections.filter(s => s.part === p), to = p => of(p).map(s => [`#${s.id}`, s.nav || s.title]);
  const nav = [['基本認識', to('basic')], ['深入解說', to('deep')], ['延伸查考', [...to('more'), ['#texts', '相關經典'], ['#doubts', '尚待查證'], ...to('folk').map(a => [...a, 'folkway'])]]];
  const show = p => of(p).map(s => section(s, W, base)).join('');
  return `${masthead(nav, '../')}
<main class="in"><div class="hero frame"><i></i><p class="up">${esc(d.aliases)}</p><div class="name">${d.seal ? `<span class="seal" aria-hidden="true">${esc(d.seal)}</span>` : ''}<h1>${esc(d.name)}</h1></div>${rule}<p class="sum">${esc(d.summary)}</p></div>
<div class="open card">${picture(d, base)}<div><dl class="facts">${d.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div></div>
${legend(true)}
${show('basic')}
<div class="part frame"><i></i><h2>深入解說</h2><p>${esc(d.name)}的本願與誓力，依經論與歷代祖師大德的開示整理。各條先標示要義，再作說明；說明與白話為編者整理，方框內為原文，並註明說者。其餘原文可點開閱讀。</p></div>
${show('deep')}${show('more')}
<section id="texts">${rule}<h2>相關經典</h2><p class="full">研讀原文，可從以下經典入手</p><dl class="list card">${d.texts.map(([k, j, t]) => `<div><dt>${esc(W[k].title)}<small>${esc(W[k].by)}，${canon(W[k])} no.${W[k].no}，${esc(j)}</small></dt><dd>${esc(t)}</dd></div>`).join('')}</dl></section>
<section id="doubts">${rule}<h2>尚待查證之處</h2><p class="full">引用之前，請先留意</p><dl class="list card">${d.doubts.map(([k, t]) => `<div><dt>${esc(k)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl></section>
${show('folk')}</main>${footer(d, W)}`;
};

const profile = async () => {
  const el = document.getElementById('page');
  try { const [d, W, l] = await Promise.all([get('data.json'), get('../works.json'), get('../legend.json')]); useLegend(l); el.innerHTML = render(d, W); toTop('回目錄'); } catch { return fail(el); }
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
};
const card = (d, f) => `<article class="book card"><a class="scroll frame" href="${f}/" aria-label="打開${esc(d.name)}"><i></i><img src="${f}/${esc(d.image.src)}" width="${d.image.w}" height="${d.image.h}" alt="${esc(d.image.title)}，${esc(d.image.by)}"></a><div><h2><a href="${f}/">${esc(d.name)}</a></h2><p class="full">${esc(d.aliases)}</p><p class="sum">${esc(d.summary)}</p>
<ul class="parts" aria-label="${esc(d.name)}各段">${d.sections.map(s => `<li><a${s.part === 'folk' ? ' class="folkway"' : ''} href="${f}/#${s.id}">${esc(s.nav || s.title)}</a></li>`).join('')}</ul><a class="go" href="${f}/">詳閱</a></div></article>`;
// 首頁主視覺的經句，通說諸佛菩薩，不限一位；已和 CBETA 的 T10n0293 對過，標點省略
const VERSE = { w: 'T0293', q: ['一切眾生而為樹根', '諸佛菩薩而為華果'], juan: 40, from: '0846a17', to: '0846a18' };
const cover = (ds, fs, W) => `${masthead([['', ds.map((d, i) => [`${fs[i]}/`, d.name])]])}
<main class="in"><div class="hero frame"><i></i><div class="name"><p class="verse">${VERSE.q.map(t => `<span>${t}</span>`).join('')}</p><span class="seal" aria-hidden="true">慈悲</span></div>${rule}${cite(VERSE, W)}<p class="sum">依經論與祖師大德的開示，介紹諸佛菩薩的本願與行持，各條皆附原文與出處。</p></div>
${ds.map((d, i) => card(d, fs[i])).join('')}${legend()}</main>${homeFooter}`;
const home = async () => {
  const el = document.getElementById('page');
  try { const [fs, W, l] = await Promise.all([get('list.json'), get('works.json'), get('legend.json')]); useLegend(l); el.innerHTML = cover(await Promise.all(fs.map(f => get(`${f}/data.json`))), fs, W); toTop('回最上方'); } catch { fail(el); }
};
