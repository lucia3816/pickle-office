/* 피클 비서실 · 세화 님 대시보드
   데이터 기준: 2026-11-30 12:45 KST
   - 공개 페이지이므로 개인 식별 정보(주소·전화·이메일·계정 ID)는 넣지 않습니다. */

const CATS = {
  youtube: { label: '유튜브',       emoji: '🎬', badge: 'b-youtube' },
  design:  { label: '디자인·스톡',  emoji: '🎨', badge: 'b-design'  },
  gift:    { label: '체험단·설문',  emoji: '🎁', badge: 'b-gift'    },
  life:    { label: '집·생활',      emoji: '🏡', badge: 'b-life'    }
};

const STATUS = {
  done:      { label: '공개완료', cls: 's-done'      },
  review:    { label: '심사대기', cls: 's-review'    },
  announce:  { label: '발표대기', cls: 's-announce'  },
  check:     { label: '확인필요', cls: 's-check'     },
  scheduled: { label: '예약중',   cls: 's-scheduled' }
};

/* ── 누적 수익 ─────────────────────────────────────────────
   숫자(amount)만 바꾸면 총액은 reduce 로 자동으로 다시 계산됩니다.
   amount 는 '확정된' 원화 금액(원). 발표 대기 경품은 0 으로 두고 memo 에 적습니다. */
const REVENUE = {
  asOf: '2026-11-30',
  items: [
    { label:'네이버페이 포인트', emoji:'💚', amount:448,
      memo:'클릭·리뷰 적립 · 11/21 +238 · 11/27 +210' },
    { label:'미리캔버스 디자인허브', emoji:'🎨', amount:0,
      memo:'승인 23건 · 사용·수익 0건' },
    { label:'툴디', emoji:'🧩', amount:0,
      memo:'0P · 심사 대기 30건' },
    { label:'어도비 스톡', emoji:'🖌️', amount:0,
      memo:'$0 · 메일 확인 필요' },
    { label:'유튜브', emoji:'▶️', amount:0,
      memo:'멘토로그 · W.P 2AM 수익화 전' },
    { label:'체험단·설문·이벤트', emoji:'🎁', amount:0,
      memo:'발표 대기 5건 · 당첨 시 경품 가액 합산' }
  ]
};

const ITEMS = [
  /* ── 유튜브 ── */
  { cat:'youtube', title:'W.P 2AM Vol.7 · 41분 21초 공개',
    memo:'《빌로우 허》 로프트·네온 바 무드, 여성 보컬 없이 리듬·베이스라인 위주 7트랙',
    date:'11/30', status:'done', link:'https://youtu.be/-KrCgWn4Vqo', linkLabel:'Vol.7 들어보기' },

  { cat:'youtube', title:'W.P 2AM Vol.3~6 맞춤 썸네일 적용',
    memo:'새벽·모닝·인센스 카페·와인과 책 — 네 편 썸네일 교체 완료',
    date:'11/30', status:'done', link:'https://www.youtube.com/@WP2AM', linkLabel:'W.P 2AM 채널' },

  { cat:'youtube', title:'멘토로그 · 알렉산더 테크닉 (4분 03초)',
    memo:'자동 자막 겹침을 피하려고 한국어 자막 파일을 직접 올렸어요',
    date:'11/29', status:'done', link:'https://youtu.be/JthZb4cqyLI', linkLabel:'영상 보기' },

  { cat:'youtube', title:'멘토로그 쇼츠 · “우리는 뇌로 봅니다”',
    memo:'18초 색채 착시 쇼츠 · 원본 이미지를 그대로 잘라 써서 착시가 살아 있어요',
    date:'11/29', status:'done', link:'https://youtube.com/shorts/fL706sFzzFo', linkLabel:'쇼츠 보기' },

  { cat:'youtube', title:'멘토로그 쇼츠 · 도전×지지 4분면',
    memo:'20초 · 인포그래픽 카드에 BGM만 얹은 형식',
    date:'11/29', status:'done', link:'https://youtube.com/shorts/7zDJqWvzn6k', linkLabel:'쇼츠 보기' },

  { cat:'youtube', title:'멘토로그 쇼츠 · 40대 똑똑한 행동 17가지',
    memo:'20초 · 17가지 카드가 0.5초 간격으로 하나씩 등장',
    date:'11/28', status:'done', link:'https://youtube.com/shorts/jBjk9iJl0kg', linkLabel:'쇼츠 보기' },

  { cat:'youtube', title:'멘토로그 채널 · 구독자 351명',
    memo:'수익화 1단계까지 149명 · 유효 시청 43/3,000시간 (쇼츠 조회는 시청 시간에 안 잡혀요)',
    date:'11/23 기준', status:'check', link:'https://youtu.be/JthZb4cqyLI', linkLabel:'최신 롱폼 보기' },

  { cat:'youtube', title:'네이버 클립 크리에이터 지원',
    memo:'📚 지식 카테고리로 지원 완료 · 12/15 이후 결과 확인',
    date:'12/15 발표', status:'announce' },

  { cat:'youtube', title:'멘토로그 수익화 방향 정하기',
    memo:'인문 4편 합본 · 수면용 롱폼 · 뇌과학 쇼츠 중 무엇을 먼저 할지 고르면 돼요',
    date:'확인 대기', status:'check' },

  /* ── 디자인·스톡 ── */
  { cat:'design', title:'미리캔버스 디자인허브 20/20 심사 대기',
    memo:'승인 23건 · 수익 0건. 반려된 연말 일러스트 13건 자리는 콘 시리즈 18종으로 채웠어요',
    date:'11/30', status:'review' },

  { cat:'design', title:'툴디 30/30 심사 대기',
    memo:'승인·반려 변동 없음 · 12/01부터 유사 콘텐츠 기준이 강해져요',
    date:'11/30', status:'review' },

  { cat:'design', title:'어도비 스톡 0건 · 원인 확인 필요',
    memo:'어제 심사 50·반려 16이던 목록이 오늘 전부 비었어요. 가입 메일함을 열어 봐야 원인을 알 수 있어요',
    date:'11/30', status:'check' },

  { cat:'design', title:'콘 시리즈 손그림 재제작',
    memo:'AI 생성 표기를 피하려고 아이패드로 26종을 직접 다시 그리는 중 · 파일이 오면 규격 맞춤 뒤 업로드',
    date:'진행 중', status:'check' },

  /* ── 체험단·설문 ── */
  { cat:'gift', title:'SSG 체험단 3건 발표',
    memo:'룸스프레이 · 앰플 미스트 · 저당현미 — 당첨되면 2주 안에 후기를 남겨야 해요',
    date:'11/30 15:00 ~ 12/02', status:'announce' },

  { cat:'gift', title:'부산시보 11월호 다른그림 찾기',
    memo:'모바일 문화상품권 1만원 30명 · 발표는 부산시보 누리집에서',
    date:'12/01 13:00', status:'announce' },

  { cat:'gift', title:'주간 설문 4건 제출 완료',
    memo:'응급의료센터 · 착한가격업소 · 기장군 · 희망북구 — 12/03~12/16 차례로 발표',
    date:'11/30', status:'announce' },

  { cat:'gift', title:'공공기관 이벤트 3건 응모',
    memo:'올톡 챗봇 · 국립해양박물관 · 쌀력고사(100점) — 12/15~12/17 발표',
    date:'발표 대기', status:'announce' },

  { cat:'gift', title:'11/29 설문·이벤트 4건 응모',
    memo:'환경보건포털 12/03 발표 · 북구 AI · 시민도서관 · 복권위원회(12/04 마감)',
    date:'11/29', status:'announce' },

  { cat:'gift', title:'매주 월요일 10시 새 설문 모으기',
    memo:'공공기관 블로그·유튜브 위주로 찾아 오고, 신청 전에 먼저 여쭤봐요',
    date:'매주 월 10:00', status:'scheduled' },

  /* ── 집·생활 ── */
  { cat:'life', title:'부산 정원 있는 집 · 후보 4건',
    memo:'1.3~1.5억 + 대출 4,000만 원 비교까지 마쳤어요. 어느 매물로 중개사에 물어볼지 고르면 돼요',
    date:'선택 대기', status:'check' },

  { cat:'life', title:'월세 세액공제',
    memo:'임대차계약서와 이체 내역만 오면 현금영수증 발급부터 공제 신청까지 처리할게요',
    date:'서류 대기', status:'check' },

  { cat:'life', title:'EBS AI이솦 역량진단',
    memo:'아직 응시 전이에요 · 12/16 마감',
    date:'12/16 마감', status:'check' },

  { cat:'life', title:'평일 아침 7시 영어 모닝콜',
    memo:'연결이 안 될 때는 그날의 문장을 채팅으로 남겨 둬요',
    date:'평일 07:00', status:'scheduled' },

  { cat:'life', title:'매일 아침 브리핑',
    memo:'부산 날씨와 전시, 플랫폼 심사·발표 일정을 07:58에 정리해 드려요',
    date:'매일 07:58', status:'scheduled' }
];

const ORDER = ['youtube', 'design', 'gift', 'life'];

const state = { cat: 'all', q: '' };

const won = (n) => new Intl.NumberFormat('ko-KR').format(Math.round(n));

const listEl   = document.getElementById('list');
const emptyEl  = document.getElementById('empty');
const resultEl = document.getElementById('resultLine');
const inputEl  = document.getElementById('q');
const tabs     = Array.from(document.querySelectorAll('.tab'));

/* ── 누적 수익 합계 카드 ── */
function renderRevenue() {
  const el = document.getElementById('revenue');
  if (!el) return;

  const total   = REVENUE.items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
  const earning = REVENUE.items.filter(it => Number(it.amount) > 0).length;

  const chips = REVENUE.items.map(it => {
    const amount = Number(it.amount) || 0;
    return `
        <li class="rev-chip${amount > 0 ? ' is-earning' : ''}">
          <span class="rev-ico" aria-hidden="true">${it.emoji}</span>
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
        <p class="rev-sub">${esc(REVENUE.asOf)} 기준 · 확정된 수익만 · 발표 대기 경품은 당첨되면 더해져요</p>
      </div>
      <p class="rev-badge">수익 나는 곳<b>${earning}<small>/${REVENUE.items.length}</small></b></p>
    </div>
    <ul class="rev-grid">${chips}
    </ul>`;
}

/* 탭 숫자는 실제 데이터에서 계산 */
tabs.forEach(tab => {
  const cat = tab.dataset.cat;
  const n = cat === 'all' ? ITEMS.length : ITEMS.filter(i => i.cat === cat).length;
  const countEl = tab.querySelector('.count');
  if (countEl) countEl.textContent = String(n);
});

const esc = (s) => String(s).replace(/[&<>"']/g, c => (
  { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]
));

function matches(item, q) {
  if (!q) return true;
  const hay = [
    item.title, item.memo, item.date,
    CATS[item.cat].label, STATUS[item.status].label
  ].join(' ').toLowerCase();
  return hay.includes(q.toLowerCase());
}

function cardHTML(item) {
  const cat = CATS[item.cat];
  const st  = STATUS[item.status];
  const link = item.link
    ? `<a class="go" href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">${esc(item.linkLabel || '열어보기')}<svg class="arw" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M17 7H9M17 7v8"/></svg></a>`
    : '';

  return `
    <article class="item">
      <h3>${esc(item.title)}</h3>
      <p class="item-memo">${esc(item.memo)}</p>
      <p class="item-line">
        <span class="badge ${cat.badge}">${cat.label}</span>
        <span class="date">${esc(item.date)}</span>
        <span class="sep" aria-hidden="true">·</span>
        <span class="status ${st.cls}">${st.label}</span>
      </p>
      ${link}
    </article>`;
}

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
    const c = CATS[cat];
    html += `
      <section class="group" aria-label="${c.label}">
        <h2 class="group-head">
          <span class="g-emoji" aria-hidden="true">${c.emoji}</span>${c.label}
          <span class="g-count">${group.length}</span>
        </h2>
        <div class="cards">${group.map(cardHTML).join('')}</div>
      </section>`;
  });

  listEl.innerHTML = html;
  emptyEl.hidden = visible.length > 0;

  const catLabel = state.cat === 'all' ? '전체' : CATS[state.cat].label;
  const bits = [`${visible.length}건`, catLabel === '전체' ? '2026-11-30 기준' : `${catLabel} · 2026-11-30 기준`];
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

renderRevenue();
render();
