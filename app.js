/* W.P 작업실 · 잠금 해제 + 화면 그리기
   - 이 파일에는 내용이 없습니다. 평문은 encrypted-data.js(AES-256-GCM)에만 있고,
     비밀번호가 맞을 때 브라우저 안에서만 풀립니다.
   - 암호문 생성: encrypt.py  (PBKDF2-HMAC-SHA256 + AES-256-GCM) */
(() => {
  'use strict';

  const SESSION_KEY = 'wp.studio.unlocked.v1';

  const lockEl   = document.getElementById('lock');
  const appEl    = document.getElementById('app');
  const form     = document.getElementById('lockForm');
  const pinEl    = document.getElementById('pin');
  const msgEl    = document.getElementById('lockMsg');
  const submitEl = document.getElementById('lockSubmit');
  const layoutEl = document.getElementById('layout');

  let booted = false;
  let busy   = false;

  /* ── 작은 도구들 ─────────────────────────────────────── */
  const esc = (s) => String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  /* [{t:'글'},{b:'굵게'}] 형태를 안전하게 그립니다 */
  const rich = (runs) => (runs || []).map(r => ('b' in r
    ? `<strong>${esc(r.b)}</strong>`
    : esc(r.t || ''))).join('');

  const won = (n) => new Intl.NumberFormat('ko-KR').format(Math.round(n));

  const b64 = (s) => {
    const bin = atob(String(s).replace(/\s+/g, ''));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };

  function setMsg(text, isError) {
    msgEl.textContent = text || '';
    msgEl.classList.toggle('is-error', !!isError);
  }

  /* ── 복호화 (Web Crypto) ─────────────────────────────── */
  async function decrypt(pin) {
    const payload = window.__WP_LOCK__;
    if (!payload || !payload.ct) throw new Error('NO_PAYLOAD');
    if (!(window.crypto && window.crypto.subtle)) throw new Error('NO_SUBTLE');

    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      'raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']
    );
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64(payload.salt), iterations: Number(payload.iter) || 600000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: b64(payload.iv) },
      key,
      b64(payload.ct)
    );
    return JSON.parse(new TextDecoder().decode(plain));
  }

  /* ── 화면 조각 ───────────────────────────────────────── */
  function heroHTML(d) {
    const h = d.hero || {};
    const art = h.art || {};
    const chips = (h.chips || []).map(c => `
          <li class="chip"><span aria-hidden="true">${esc(c.emoji)}</span>${esc(c.text)}</li>`).join('');

    return `
    <section class="hero" aria-labelledby="heroTitle">
      <div class="hero-head">
        <p class="hero-eyebrow">${esc(h.eyebrow)}</p>
        <h1 id="heroTitle">${esc(h.title).replace(/\n/g, '<br>')}</h1>
        <p class="hero-sub">${rich(h.sub)}</p>
        <ul class="chips">${chips}
        </ul>
      </div>

      <figure class="hero-art">
        <img src="${esc(art.src)}" width="${Number(art.width) || 1100}" height="${Number(art.height) || 1100}"
             loading="eager" decoding="async" alt="${esc(art.alt)}">
        <figcaption>${esc(art.caption)}</figcaption>
      </figure>
    </section>`;
  }

  function summariesHTML(d) {
    return (d.summaries || []).map(s => `
        <article class="summary">
          <span class="summary-ico ${esc((s.icon || {}).cls)}" aria-hidden="true">${esc((s.icon || {}).glyph)}</span>
          <p class="summary-label">${esc(s.label)}</p>
          <p class="summary-value">${rich(s.value)}</p>
          <p class="summary-memo">${esc(s.memo)}</p>
        </article>`).join('');
  }

  function boardHTML(d) {
    const order = d.order || [];
    const cats  = d.cats || {};
    const items = d.items || [];

    const tabs = [`<button class="tab" role="tab" data-cat="all" aria-selected="true">전체 <span class="count">${items.length}</span></button>`]
      .concat(order.map(k => {
        const n = items.filter(i => i.cat === k).length;
        return `<button class="tab" role="tab" data-cat="${esc(k)}" aria-selected="false">${esc(cats[k].label)} <span class="count">${n}</span></button>`;
      })).join('');

    return `
    <section class="board" aria-label="${esc(d.brand || 'W.P 작업실')} 대시보드">

      <section class="revenue" id="revenue" aria-label="누적 수익 합계"></section>

      <div class="summary-grid">${summariesHTML(d)}
      </div>

      <div class="controls">
        <div class="tabs" role="tablist" aria-label="카테고리 필터">${tabs}
        </div>

        <label class="search" for="q">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.6-3.6"></path></svg>
          <input id="q" type="search" placeholder="글·일정·메모 검색" autocomplete="off" aria-label="글·일정·메모 검색">
        </label>
      </div>

      <p class="result-line" id="resultLine"></p>

      <div id="list" class="list"></div>

      <p class="empty" id="empty" hidden>검색 결과가 없어요. 다른 낱말로 찾아볼까요?</p>

      <footer class="note">
        <span aria-hidden="true">🔒</span>
        <strong class="note-brand">${esc(d.meta.brand)}</strong> — ${esc(d.footer || '')}
        <span class="updated">${esc(d.meta.updated || '')}</span>
      </footer>
    </section>`;
  }

  /* ── 그리기 ──────────────────────────────────────────── */
  function renderRevenue(d, el) {
    const rev = d.revenue || {};
    const items = rev.items || [];
    const total = items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
    const earning = items.filter(it => Number(it.amount) > 0).length;

    const chips = items.map(it => {
      const amount = Number(it.amount) || 0;
      return `
        <li class="rev-chip${amount > 0 ? ' is-earning' : ''}">
          <span class="rev-ico" aria-hidden="true">${esc(it.emoji)}</span>
          <span class="rev-body">
            <span class="rev-row">
              <span class="rev-name">${esc(it.label)}</span>
              <span class="rev-amount">${won(amount)}<small>원</small></span>
            </span>
            <span class="rev-memo">${esc(it.memo)}</span>
          </span>
        </li>`;
    }).join('');

    el.innerHTML = `
    <div class="rev-top">
      <div class="rev-head">
        <p class="rev-eyebrow"><span aria-hidden="true">💰</span>누적 수익 합계</p>
        <p class="rev-total"><strong>${won(total)}</strong><span class="rev-unit">원</span></p>
        <p class="rev-sub">${esc(rev.asOf || '')} 기준 · 확정된 수익만 · 발표 대기 경품은 당첨되면 더해져요</p>
      </div>
      <p class="rev-badge">수익 나는 곳<b>${earning}<small>/${items.length}</small></b></p>
    </div>
    <ul class="rev-grid">${chips}
    </ul>`;
  }

  function boot(d) {
    if (booted || !d) return;
    booted = true;

    const meta = d.meta || {};
    document.getElementById('brandName').textContent = meta.brand || 'W.P 작업실';
    document.getElementById('brandTag').textContent  = meta.tagline || '';
    document.getElementById('metaLine').innerHTML    = `<span class="dot" aria-hidden="true"></span>${esc(meta.dateLine || '')}`;
    document.title = meta.brand || 'W.P 작업실';

    layoutEl.innerHTML = heroHTML(d) + boardHTML(d);

    const revEl   = document.getElementById('revenue');
    const listEl  = document.getElementById('list');
    const emptyEl = document.getElementById('empty');
    const resultEl= document.getElementById('resultLine');
    const inputEl = document.getElementById('q');
    const tabs    = Array.from(layoutEl.querySelectorAll('.tab'));

    const CATS   = d.cats   || {};
    const STATUS = d.status || {};
    const ORDER  = d.order  || [];
    const ITEMS  = d.items  || [];
    const state  = { cat: 'all', q: '' };

    renderRevenue(d, revEl);

    const matches = (item, q) => {
      if (!q) return true;
      const hay = [
        item.title, item.memo, item.date,
        (CATS[item.cat] || {}).label || '', (STATUS[item.status] || {}).label || ''
      ].join(' ').toLowerCase();
      return hay.includes(q.toLowerCase());
    };

    const cardHTML = (item) => {
      const cat = CATS[item.cat] || { label: item.cat, badge: '' };
      const st  = STATUS[item.status] || { label: item.status, cls: '' };
      const link = item.link
        ? `<a class="go" href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">${esc(item.linkLabel || '열어보기')}<svg class="arw" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M17 7H9M17 7v8"/></svg></a>`
        : '';

      return `
    <article class="item">
      <h3>${esc(item.title)}</h3>
      <p class="item-memo">${esc(item.memo)}</p>
      <p class="item-line">
        <span class="badge ${esc(cat.badge)}">${esc(cat.label)}</span>
        <span class="date">${esc(item.date)}</span>
        <span class="sep" aria-hidden="true">·</span>
        <span class="status ${esc(st.cls)}">${esc(st.label)}</span>
      </p>
      ${link}
    </article>`;
    };

    function render() {
      const q = state.q.trim();
      const visible = ITEMS.filter(i =>
        (state.cat === 'all' || i.cat === state.cat) && matches(i, q)
      );

      const cats = state.cat === 'all' ? ORDER : [state.cat];
      let html = '';

      cats.forEach(cat => {
        const group = visible.filter(i => i.cat === cat);
        if (!group.length) return;
        const c = CATS[cat] || { label: cat, emoji: '' };
        html += `
      <section class="group" aria-label="${esc(c.label)}">
        <h2 class="group-head">
          <span class="g-emoji" aria-hidden="true">${esc(c.emoji)}</span>${esc(c.label)}
          <span class="g-count">${group.length}</span>
        </h2>
        <div class="cards">${group.map(cardHTML).join('')}</div>
      </section>`;
      });

      listEl.innerHTML = html;
      emptyEl.hidden = visible.length > 0;

      const catLabel = state.cat === 'all' ? '전체' : (CATS[state.cat] || {}).label;
      const bits = [`${visible.length}건`, catLabel === '전체' ? `${meta.asOf || ''} 기준` : `${catLabel} · ${meta.asOf || ''} 기준`];
      if (q) bits.push(`“${q}” 검색`);
      resultEl.textContent = bits.join(' · ');
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        state.cat = tab.dataset.cat;
        tabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
        render();
      });
    });

    inputEl.addEventListener('input', e => {
      state.q = e.target.value;
      render();
    });

    render();

    lockEl.hidden = true;
    lockEl.setAttribute('aria-hidden', 'true');
    appEl.hidden = false;
  }

  /* ── 잠금 해제 ───────────────────────────────────────── */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;

    const pin = pinEl.value.trim();
    if (!pin) {
      setMsg('비밀번호를 넣어 주세요.', true);
      pinEl.focus();
      return;
    }
    if (!(window.crypto && window.crypto.subtle)) {
      setMsg('이 브라우저에서는 잠금을 풀 수 없어요. 주소가 https 인지 확인해 주세요.', true);
      return;
    }

    busy = true;
    submitEl.disabled = true;
    submitEl.textContent = '여는 중…';
    setMsg('잠금을 푸는 중이에요…', false);

    try {
      const data = await decrypt(pin);
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(data)); } catch (err) { /* 저장 못 해도 열림 */ }
      boot(data);
    } catch (err) {
      const noPayload = err && err.message === 'NO_PAYLOAD';
      setMsg(noPayload
        ? '데이터 파일을 불러오지 못했어요. 새로고침 해 주세요.'
        : '비밀번호가 맞지 않아요. 다시 넣어 주세요.', true);
      form.classList.remove('shake');
      void form.offsetWidth;
      form.classList.add('shake');
      pinEl.focus();
      pinEl.select();
    } finally {
      busy = false;
      submitEl.disabled = false;
      submitEl.textContent = '열기';
    }
  });

  /* ── 🔒 잠금 버튼 ─────────────────────────────────────── */
  document.getElementById('relock').addEventListener('click', () => {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (err) { /* 무시 */ }
    location.reload();
  });

  /* ── 같은 탭에서 새로고침하면 바로 열리게 ─────────────── */
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      if (data && data.items) boot(data);
    }
  } catch (err) { /* 무시하고 잠금 화면 유지 */ }

  if (!booted) pinEl.focus();
})();
