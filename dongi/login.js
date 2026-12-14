/* 설계동기 메일 로그인 1단계 (2-8, 2026-12-06, 12-07 딱지판: 학과, 신분, 나이대. 12-07 부장 판정 2: 아무 메일로나 로그인, .ac.kr 만 '건축학도' 딱지)
   API 가 비어 있으면 시안 모드: 메일 대신 화면에서 링크를 열고, 저장은 이 브라우저에만 한다. */
(function () {
  const API = 'https://script.google.com/macros/s/AKfycbyO54NIQGexElWYxlfmSbg2rzomH1EfwnnE5U3KXG-8UqOT9i8vOFQ1Gwn7inC4nD2oCA/exec'; // Apps Script 웹 앱(설계동기 로그인 1단계, 12-07 4-7 배포)
  const MOCK = !API;
  const okMail = v => /^[^\s@]+@([a-z0-9-]+\.)+[a-z]{2,}$/i.test(v) && v.length <= 120;
  const isAb = m => /\.ac\.kr$/i.test(String(m || '')); // 학교 메일이면 '건축학도' 딱지 (허용 도메인을 바꿀 때 이 줄만)
  const KEY = 'sgd_s';
  const WKEY = 'sgd_w'; // 메일 링크로 돌아올 때까지 신청하려던 모임을 기억(4-7 점검 7)
  const TAGS = ['답사 동행', '전시와 행사', '졸전 투어', '동네산책', '모각작', '선배 만남']; // 모임 말머리 (12-07 디지트: 모임 열기와 신고도 사이트 안에서)
  const STATUS = ['1학년', '2학년', '3학년', '4학년', '5학년', '휴학', '대학원', '졸업', '실무']; // 4-7 19_딱지안, 폼과 같게
  const AGES = ['20대', '30대', '40대', '50대', '60대 이상'];
  /* 신청 마감(모임 나흘 전, 12-07 부장 판정 E, 글의 data-close)과 결과 발표(마감 이틀 뒤 오전). 마감 다음 날 0시(한국 시각)에 닫는다. 4-7 22_신청_확정_규칙 */
  const DAY = 86400000;
  const kst = c => Date.parse(c + 'T00:00:00+09:00');
  const isClosed = c => !!c && !isNaN(kst(c)) && Date.now() >= kst(c) + DAY;
  const fmt = ms => { const d = new Date(ms + 9 * 3600000); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${'일월화수목금토'[d.getUTCDay()]})`; };
  const due = c => c && !isNaN(kst(c)) ? { close: fmt(kst(c)), result: fmt(kst(c) + 2 * DAY) + ' 오전' } : null;
  const $ = (q, el) => (el || document).querySelector(q);
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
  };

  /* ---------- 캐릭터 20종 (4-7 23_프로필_캐릭터_닉네임/01_캐릭터시안.html 그대로, 12-07 추가 11) n01~n12 중성, p01~p08 사람 ---------- */
  const AV = (function () {
    const INK='#1a1a1a';
    const face=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-9" cy="0" r="3.4" fill="${INK}"/><circle cx="9" cy="0" r="3.4" fill="${INK}"/><path d="M-6 8 Q0 13 6 8" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="-15" cy="7" r="3.2" fill="#ff8a8a" opacity=".55"/><circle cx="15" cy="7" r="3.2" fill="#ff8a8a" opacity=".55"/></g>`;
    const bg=c=>`<circle cx="60" cy="60" r="58" fill="${c}"/>`;
    let K=0;const S=(inner,c)=>{const k='sgav'+(++K);return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="${k}"><circle cx="60" cy="60" r="58"/></clipPath></defs>${bg(c)}<g clip-path="url(#${k})">${inner}</g></svg>`;};
    const st=`stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
    const N=[
     ['아치','반원 아치', '#9ad1ff', `<path d="M28 104 V62 A32 32 0 0 1 92 62 V104 H76 V64 A16 16 0 0 0 44 64 V104 Z" fill="#f4efe6" ${st}/>${face(60,46,.8)}`],
     ['기둥','도리스 기둥', '#ffd59a', `<rect x="36" y="24" width="48" height="10" rx="2" fill="#f4efe6" ${st}/><rect x="42" y="34" width="36" height="66" fill="#f4efe6" ${st}/><path d="M50 40V96M60 40V96M70 40V96" stroke="#c9bfae" stroke-width="2"/><rect x="34" y="100" width="52" height="10" rx="2" fill="#f4efe6" ${st}/>${face(60,62,.8)}`],
     ['벽돌','붉은 벽돌', '#c8f0c8', `<rect x="22" y="40" width="76" height="40" rx="6" fill="#d9774f" ${st}/><path d="M22 60H98M48 40V60M74 60V80" stroke="#a9512f" stroke-width="2"/>${face(60,60)}`],
     ['계단','계단', '#ffc4d6', `<path d="M22 100 V84 H42 V68 H62 V52 H82 V36 H98 V100 Z" fill="#f4efe6" ${st}/>${face(70,78,.85)}`],
     ['의자','모듈러 의자', '#d4c8ff', `<rect x="38" y="30" width="44" height="40" rx="8" fill="#FFE14A" ${st}/><rect x="32" y="70" width="56" height="12" rx="5" fill="#FFE14A" ${st}/><path d="M38 82V104M82 82V104" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${face(60,50,.85)}`],
     ['트레이싱지','트레이싱지 롤', '#fff1a8', `<rect x="26" y="40" width="68" height="40" rx="20" fill="#fbfbf6" ${st}/><ellipse cx="88" cy="60" rx="8" ry="20" fill="#e9e9df" ${st}/><ellipse cx="88" cy="60" rx="3" ry="7" fill="#bdbdb3"/>${face(54,58,.9)}`],
     ['삼각자','투명 삼각자', '#a8e6e0', `<path d="M24 100 L60 26 L96 100 Z" fill="rgba(255,255,255,.65)" ${st}/><path d="M44 88 L60 56 L76 88 Z" fill="#a8e6e0" stroke="${INK}" stroke-width="2"/>${face(60,74,.65)}`],
     ['폼보드 큐브','폼보드 모형', '#ffb38a', `<path d="M60 26 L94 44 V82 L60 100 L26 82 V44 Z" fill="#fafafa" ${st}/><path d="M26 44 L60 62 L94 44 M60 62 V100" stroke="${INK}" stroke-width="3" fill="none"/>${face(43,74,.72)}`],
     ['집','박공지붕 집', '#bfe3a8', `<path d="M26 58 L60 28 L94 58" fill="#5a6ad6" ${st}/><rect x="34" y="56" width="52" height="44" fill="#f4efe6" ${st}/><rect x="54" y="78" width="12" height="22" fill="#c98b5a" stroke="${INK}" stroke-width="2"/>${face(60,66,.7)}`],
     ['커피','야작 커피', '#e6c9a8', `<path d="M36 40 H80 L76 100 H40 Z" fill="#fbfbf6" ${st}/><rect x="32" y="32" width="52" height="10" rx="4" fill="#5b3a29" ${st}/><path d="M80 56 Q96 58 90 74 Q86 82 78 80" fill="none" stroke="${INK}" stroke-width="3"/><path d="M50 14 Q46 22 52 26M62 12 Q58 20 64 24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>${face(58,68,.85)}`],
     ['도면','A3 도면', '#b9c8ff', `<rect x="28" y="26" width="64" height="76" rx="4" fill="#fbfbf6" ${st}/><path d="M36 38H84M36 90H84M40 46V84M80 46V84M40 66H80" stroke="#8aa0e6" stroke-width="2"/>${face(60,58,.8)}`],
     ['스케일 피규어','스케일 피규어', '#f0f0f0', `<circle cx="60" cy="38" r="14" fill="#cfcfcf" ${st}/><path d="M42 104 V72 Q42 56 60 56 Q78 56 78 72 V104" fill="#cfcfcf" ${st}/>${face(60,38,.6)}`],
    ];
    const skin='#f6d3b3';
    const P=[
     ['안전모','남 느낌', '#9ad1ff', `<path d="M32 66 Q32 92 60 94 Q88 92 88 66 Q88 44 60 44 Q32 44 32 66Z" fill="${skin}" ${st}/><path d="M30 54 Q32 28 60 28 Q88 28 90 54 Z" fill="#FFE14A" ${st}/><rect x="24" y="52" width="72" height="8" rx="4" fill="#FFE14A" ${st}/>${face(60,72,.85)}`],
     ['동그란 안경','남 느낌', '#c8f0c8', `<path d="M32 64 Q32 94 60 96 Q88 94 88 64 Q88 40 60 40 Q32 40 32 64Z" fill="${skin}" ${st}/><path d="M30 60 Q30 30 60 30 Q90 30 90 60 Q80 46 60 48 Q44 44 30 60Z" fill="#3a2a22" ${st}/><circle cx="50" cy="68" r="9" fill="none" stroke="${INK}" stroke-width="2.6"/><circle cx="70" cy="68" r="9" fill="none" stroke="${INK}" stroke-width="2.6"/><path d="M59 68H61" stroke="${INK}" stroke-width="2.6"/>${face(60,68,.9)}`],
     ['귀에 연필','남 느낌', '#ffd59a', `<path d="M32 64 Q32 94 60 96 Q88 94 88 64 Q88 40 60 40 Q32 40 32 64Z" fill="${skin}" ${st}/><path d="M32 58 Q34 34 60 34 Q86 34 88 58 Q76 50 60 50 Q44 50 32 58Z" fill="#1f1f1f" ${st}/><rect x="84" y="44" width="6" height="34" rx="2" fill="#FFE14A" stroke="${INK}" stroke-width="2" transform="rotate(20 87 61)"/>${face(60,66,.9)}<path d="M53 89 Q60 95 67 89" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>`],
     ['비니와 헤드폰','남 느낌', '#d4c8ff', `<path d="M32 66 Q32 94 60 96 Q88 94 88 66 Q88 44 60 44 Q32 44 32 66Z" fill="${skin}" ${st}/><path d="M32 58 Q32 26 60 26 Q88 26 88 58 Z" fill="#e2574c" ${st}/><rect x="30" y="52" width="60" height="9" rx="4" fill="#c4433a" ${st}/><rect x="24" y="62" width="10" height="20" rx="5" fill="#333" ${st}/><rect x="86" y="62" width="10" height="20" rx="5" fill="#333" ${st}/>${face(60,74,.85)}`],
     ['베레모','여 느낌', '#ffc4d6', `<path d="M26 62 Q24 108 40 112 L80 112 Q96 108 94 62 Q92 36 60 36 Q28 36 26 62Z" fill="#4a2f25" ${st}/><path d="M36 66 Q36 94 60 96 Q84 94 84 66 Q84 46 60 46 Q36 46 36 66Z" fill="${skin}" ${st}/><ellipse cx="56" cy="38" rx="30" ry="12" fill="#2c2c3a" ${st}/><circle cx="58" cy="26" r="3" fill="#2c2c3a"/>${face(60,72,.85)}`],
     ['단발과 안경','여 느낌', '#a8e6e0', `<path d="M28 62 Q28 32 60 32 Q92 32 92 62 V92 H28Z" fill="#1f1f1f" ${st}/><path d="M36 64 Q36 94 60 96 Q84 94 84 64 Q84 46 60 46 Q36 46 36 64Z" fill="${skin}" ${st}/><path d="M36 58 Q50 44 70 46 Q80 48 84 58 Q70 50 36 58Z" fill="#1f1f1f"/><circle cx="51" cy="70" r="9" fill="none" stroke="#c0392b" stroke-width="2.6"/><circle cx="69" cy="70" r="9" fill="none" stroke="#c0392b" stroke-width="2.6"/>${face(60,70,.85)}`],
     ['포니테일 안전모','여 느낌', '#fff1a8', `<path d="M84 58 Q104 64 98 96 Q92 80 82 74Z" fill="#7a4a2a" ${st}/><path d="M34 66 Q34 94 60 96 Q86 94 86 66 Q86 44 60 44 Q34 44 34 66Z" fill="${skin}" ${st}/><path d="M32 54 Q34 28 60 28 Q86 28 88 54 Z" fill="#ff8a3d" ${st}/><rect x="26" y="52" width="68" height="8" rx="4" fill="#ff8a3d" ${st}/>${face(60,72,.85)}`],
     ['연필 꽂은 똥머리','여 느낌', '#ffb38a', `<circle cx="60" cy="26" r="14" fill="#3a2a22" ${st}/><rect x="66" y="6" width="5" height="30" rx="2" fill="#FFE14A" stroke="${INK}" stroke-width="2" transform="rotate(30 68 21)"/><path d="M32 66 Q32 96 60 98 Q88 96 88 66 Q88 40 60 40 Q32 40 32 66Z" fill="${skin}" ${st}/><path d="M32 60 Q34 36 60 36 Q86 36 88 60 Q74 46 60 48 Q46 46 32 60Z" fill="#3a2a22" ${st}/>${face(60,72,.9)}`],
    ];
    const all = {}; N.forEach((x, i) => { all['n' + String(i + 1).padStart(2, '0')] = x; }); P.forEach((x, i) => { all['p' + String(i + 1).padStart(2, '0')] = x; });
    return { ids: Object.keys(all), name: id => (all[id] || all.n01)[0], svg: id => { const a = all[id] || all.n01; return S(a[3], a[2]); } };
  })();

  /* ---------- 시안 모드 가짜 서버 ---------- */
  const fake = {
    db() { try { return JSON.parse(store.get('sgd_mock') || '{}'); } catch (e) { return {}; } },
    save(d) { store.set('sgd_mock', JSON.stringify(d)); },
    call(o) {
      const d = this.db(); d.mem = d.mem || {}; d.app = d.app || []; d.ses = d.ses || {}; d.lnk = d.lnk || {};
      const mail = d.ses[o.s]; let r;
      if (o.act === 'report') { d.rep = (d.rep || []).concat([{ 모임: o.meet, 내용: o.what, 메일: o.reply || mail || '' }]); this.save(d); return Promise.resolve(o.what ? { ok: true } : { ok: false, err: 'r_empty' }); }
      if (o.act === 'open' && mail) { if (!d.mem[mail]) r = { ok: false, err: 'profile' }; else { d.meet = (d.meet || []).concat([Object.assign({ 메일: mail }, o)]); r = { ok: true, id: 'M' + Date.now() }; } this.save(d); return Promise.resolve(r); }
      if (o.act === 'send') {
        if (!okMail(o.email || '')) r = { ok: false, err: 'bad_mail' };
        else { const t = 'm' + Math.random().toString(36).slice(2); d.lnk[t] = o.email.toLowerCase(); d.cod = d.cod || {}; d.cod['123456'] = t; r = { ok: true, mockLink: location.pathname + '#login=' + t, mockCode: '123456' }; }
      } else if (o.act === 'verify' || o.act === 'code') {
        const tk = o.act === 'code' ? (d.cod || {})[o.code] : o.t; const m = d.lnk[tk]; delete d.lnk[tk];
        if (!m) r = { ok: false, err: 'link' };
        else { const s = 's' + Math.random().toString(36).slice(2); d.ses[s] = m; r = { ok: true, s, email: m, profile: d.mem[m] || null }; }
        if (!m && o.act === 'code') r = { ok: false, err: 'code_old' };
      } else if (!mail && o.act !== 'logout' && o.act !== 'counts') r = { ok: false, err: 'login' };
      else if (o.act === 'me') r = { ok: true, email: mail, profile: d.mem[mail] || null, mine: d.app.filter(a => a.메일 === mail && a.상태 === '신청').map(a => ({ id: a.id, 모임: a.모임 })) };
      else if (o.act === 'suggest') r = { ok: true, nick: ['아치형 인간', '용적률 영끌', '모형 접착제 향기'][Math.floor(Math.random() * 3)], av: 'n0' + (1 + Math.floor(Math.random() * 9)) };
      else if (o.act === 'profile') { if (o.agree !== true) r = { ok: false, err: 'agree' }; else if (!o.nick) r = { ok: false, err: 'nick_empty' }; else { d.mem[mail] = { 이름: V8 ? '' : (o.name || ''), 학교: o.school, 학과: o.major, 신분: o.status, 나이대: o.ageAgree === true ? (o.age || '') : '', 닉네임: o.nick, 캐릭터: o.av, 홍보: o.promo ? '동의' : '거부', 광고: o.ad ? '동의' : '거부' }; r = { ok: true, profile: d.mem[mail] }; } }
      else if (o.act === 'apply') {
        if (o.provide !== true) r = { ok: false, err: 'provide' };
        else if (o.promise !== true) r = { ok: false, err: 'promise' };
        else if (d.app.some(a => a.모임 === o.meet && a.메일 === mail && a.상태 === '신청')) r = { ok: false, err: 'dup' };
        else { const id = 'A' + Date.now(); d.app.push({ id, 모임: o.meet, 메일: mail, 상태: '신청' }); r = { ok: true, id }; }
      } else if (o.act === 'cancel') { const a = d.app.find(a => a.id === o.id && a.메일 === mail); if (a) a.상태 = '취소'; r = { ok: !!a }; }
      else if (o.act === 'logout') { delete d.ses[o.s]; r = { ok: true }; }
      else if (o.act === 'counts') { const c = {}; d.app.forEach(a => { if (a.상태 === '신청') c[a.모임] = (c[a.모임] || 0) + 1; }); r = { ok: true, counts: c }; }
      this.save(d); return Promise.resolve(r);
    },
  };

  function call(o) {
    if (MOCK) return fake.call(o);
    if (o.act === 'counts') return fetch(API).then(r => r.json()).catch(() => ({ ok: false }));
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) })
      .then(r => r.json()).catch(() => ({ ok: false, err: 'net' }));
  }

  const ERR = {
    bad_mail: '메일 주소를 다시 확인해 주세요.', too_many: '오늘은 이 메일로 링크를 더 보낼 수 없습니다. 내일 다시 해 주세요.',
    link: '링크가 맞지 않습니다. 다시 로그인해 주세요.', link_old: '링크가 지났거나 이미 썼습니다. 다시 로그인해 주세요.',
    login: '로그인이 풀렸습니다. 다시 로그인해 주세요.', agree: '만 14세 이상인지 확인해 주세요.', empty: '학교, 학과를 적고 신분을 하나 이상 골라 주세요.',
    promise: '취소 약속에 체크해 주세요.', provide: '모임장 제공 동의에 체크해 주세요.', dup: '이미 신청한 모임입니다.', net: '연결이 잠시 끊겼습니다. 다시 눌러 주세요.', server: '잠시 뒤 다시 해 주세요.',
    o_empty: '빈 칸을 모두 채워 주세요.', o_tag: '말머리를 하나 골라 주세요.', o_date: '모임 날짜는 오늘부터 닷새 뒤 이후로 골라 주세요.', o_end: '끝나는 시각을 모이는 시각 뒤로 골라 주세요.', o_close: '신청 마감일은 모임 나흘 전까지로 정해 주세요.',
    o_long: '글이 너무 깁니다. 제목은 40자, 모이는 곳, 가는 곳, 비용은 60자, 하고 싶은 것은 300자까지 적을 수 있습니다.',
    o_map: '카카오맵, 네이버 지도, 구글 지도 공유 주소만 넣을 수 있습니다.', o_max: '최대 인원은 2명에서 20명 사이로 적어 주세요.', o_chat: "오픈채팅 링크는 'https://open.kakao.com/' 으로 시작하는 주소를 넣어 주세요.", o_check: '확인 5개에 모두 체크해 주세요.',
    code_bad: '코드가 맞지 않습니다. 메일 속 6자리를 다시 확인해 주세요.', code_lock: '코드를 5번 틀려 이 코드는 더 쓸 수 없습니다. 메일 속 버튼을 누르거나 코드를 다시 받아 주세요.', code_old: '코드가 지났거나 이미 썼습니다. 코드를 다시 받아 주세요.',
    nick_empty: '닉네임을 적어 주세요.', nick_len: '닉네임은 띄어쓰기를 빼고 2자에서 14자까지입니다.', nick_bad: '쓸 수 없는 닉네임입니다. 욕설, 연락처, 주소, 운영자로 보이는 이름은 쓸 수 없습니다.', nick_dup: '이미 누가 쓰는 닉네임입니다. 다른 닉네임을 적거나 추천을 눌러 주세요.',
    r_empty: '무슨 일이 있었는지 적어 주세요.', r_long: '내용은 2,000자까지 적을 수 있습니다.', r_long_m: '모임 제목 또는 번호는 100자까지 적을 수 있습니다.', slow: '잠시 뒤 다시 보내 주세요.', too_many_r: '오늘은 신고를 더 받을 수 없습니다. dbxkrvk2@naver.com 으로 보내 주세요.',
  };
  const err = r => r && r.err === 'code_bad' && r.left ? `코드가 맞지 않습니다. ${r.left}번 더 넣을 수 있습니다.` : ERR[r && r.err] || ERR.server;

  /* ---------- 상태 ---------- */
  let me = null; // {email, profile, mine}
  let want = null; // 로그인 뒤 이어서 신청할 모임

  /* ---------- 창 ---------- */
  const css = `.sgl-bg{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:2000;display:flex;align-items:center;justify-content:center;padding:16px}
.sgl{background:#131418;color:#fff;width:100%;max-width:460px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;padding:30px 28px;border:1px solid #2a2c31;position:relative}
.sgl h3{font-size:22px;font-weight:800;margin:0 0 8px}.sgl p{font-size:15px;line-height:1.6;color:#c9cacc;margin:0 0 16px;word-break:keep-all}
.sgl label{display:block;font-size:14px;color:#c9cacc;margin:14px 0 6px}.sgl input[type=text],.sgl input[type=email],.sgl input[type=date],.sgl input[type=time],.sgl input[type=number],.sgl input[type=url],.sgl textarea{color-scheme:dark;min-height:46px;width:100%;box-sizing:border-box;background:#0b0c0e;border:1px solid #33363c;color:#fff;font:16px Pretendard,sans-serif;padding:12px}
.sgl textarea{height:84px;resize:vertical}.sgl .ck{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#e6e7e8;margin:16px 0 0;line-height:1.5;word-break:keep-all}.sgl .ck input{margin-top:3px;width:18px;height:18px;flex:none}
.sgl .sgb{display:block;width:100%;margin-top:20px;padding:14px;background:var(--accent,#FFE14A);color:#111;font:800 16px Pretendard,sans-serif;border:0;cursor:pointer}.sgl .sgb[disabled]{opacity:.5}
.sgl .sub{display:block;width:100%;margin-top:10px;padding:12px;background:none;border:1px solid #3a3d43;color:#fff;font:600 15px Pretendard,sans-serif;cursor:pointer}
.sgl .er{color:#ff8a7a;font-size:14px;margin-top:10px;min-height:1em}.sgl .x{position:absolute;top:12px;right:14px;background:none;border:0;color:#aaa;font-size:26px;cursor:pointer;line-height:1}
.sgl .sum{background:#0b0c0e;border:1px solid #2a2c31;padding:14px 16px;font-size:15px;line-height:1.6}.sgl .sum b{display:block;font-size:17px;margin-bottom:4px}.sgl .sum .dd{display:block;margin-top:8px;padding-top:8px;border-top:1px solid #2a2c31;color:var(--accent,#FFE14A);font-weight:700}
.t.closed .go,.jo li.closed .go{background:#3a3d43!important;color:#c9cacc!important}
.sgl .mi{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #2a2c31;font-size:15px}.sgl .mi button{background:none;border:1px solid #3a3d43;color:#fff;padding:6px 12px;cursor:pointer;font:600 14px Pretendard,sans-serif;flex:none}
.sgl .mock{font-size:13px;color:#8a8d93;border:1px dashed #3a3d43;padding:10px;margin-top:14px;word-break:break-all}.sgl .mock a{color:var(--accent,#FFE14A)}
.lgbar{display:flex;align-items:center;justify-content:flex-end;gap:14px;flex-wrap:wrap;font-size:15px;color:#c9cacc;padding:0 0 12px}
.lgbar .tags{display:flex;gap:6px;flex-wrap:wrap}.lgbar .tgl{font-size:13px;font-weight:700;color:#fff;border:1px solid rgba(255,255,255,.5);padding:2px 8px}
.sgl .chs{display:flex;flex-wrap:wrap;gap:6px}.sgl .ch{background:#0b0c0e;border:1px solid #3a3d43;color:#fff;font:600 14px Pretendard,sans-serif;padding:8px 12px;cursor:pointer}.sgl .ch.on{background:var(--accent,#FFE14A);border-color:var(--accent,#FFE14A);color:#111}
.lgbar b{color:#fff}.lgbar .vf{font-size:13px;font-weight:700;color:#111;background:var(--accent,#FFE14A);padding:3px 8px}.lgbar a{color:#fff;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.sgl .x{width:44px;height:44px;top:4px;right:4px}.sgl .ch,.sgl .mi button{min-height:44px}
.lgbar a,.ev .ea a{display:inline-block;padding:12px 0}
.sgl .two{display:flex;gap:10px;margin-top:20px}.sgl .two>*{flex:1;margin-top:0!important;text-align:center;text-decoration:none;box-sizing:border-box}
body.zero .bar{display:none}
.sgl .hf{display:flex;gap:10px}.sgl .hf>div{flex:1;min-width:0}.sgl .hn{font-size:13px;color:#9a9da3;margin:6px 0 0;line-height:1.5}.ev .ea .nf{display:inline-block;padding:12px 0;font-size:14px;color:#8a8d93}.sgl .w112{color:#fff;font-weight:700;border-left:3px solid #ff8a7a;padding:8px 12px;background:#1d1416}
.sgl input.kd{font:800 28px Pretendard,sans-serif;letter-spacing:10px;text-align:center}
.sgl .avp{display:flex;gap:14px;align-items:center;margin:4px 0 2px}.sgl .avp svg{width:64px;height:64px;flex:none}.sgl .avp .nk{flex:1;min-width:0}.sgl .avp .nk input{margin:0}
.sgl .avs{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.sgl .avs button{background:none;border:2px solid transparent;padding:3px;cursor:pointer;min-height:44px;line-height:0}.sgl .avs button svg{width:100%;height:auto}.sgl .avs button.on{border-color:var(--accent,#FFE14A)}
.sgl .lnk{background:none;border:0;color:#fff;text-decoration:underline;text-underline-offset:4px;font:600 14px Pretendard,sans-serif;padding:10px 0;cursor:pointer;min-height:44px}
.sgl .cons{border:1px solid #2a2c31;padding:4px 14px 14px;margin-top:18px}.sgl .cons .all{font-weight:800;border-bottom:1px solid #2a2c31;padding-bottom:12px}.sgl .cons .ck small{display:block;color:#9a9da3;font-size:13px;margin-top:2px}
.lgbar .me{display:inline-flex;align-items:center;gap:8px}.lgbar .me svg{width:30px;height:30px;flex:none}
@media(max-width:760px){.chips a{padding:12px 16px}.sgl{padding:24px 18px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let bg = null;
  function open(html) {
    close();
    bg = document.createElement('div'); bg.className = 'sgl-bg';
    bg.innerHTML = `<div class="sgl" role="dialog" aria-modal="true"><button class="x" aria-label="닫기">×</button>${html}</div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.classList.contains('x')) close(); });
    document.body.appendChild(bg);
    const f = bg.querySelector('input,textarea,.sgb'); if (f) f.focus();
    return bg.querySelector('.sgl');
  }
  function close() { if (bg) { bg.remove(); bg = null; } }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  function busy(b, on) { b.disabled = on; }

  /* 처리방침 8판 스위치(서버 Code.gs 의 V8 과 같이 바꾼다). false = 7판: 링크 로그인만.
     시행일(2026-12-14)에 true: 6자리 코드 창, 1년 유지 안내 */
  const V8 = true; // 12-14 처리방침 8판 시행
  /* 6자리 코드 로그인 스위치(12-07 4-7 14 요청: 8판과 떼어 먼저 연다. 서버 합친 스크립트의 CODE 와 같이) */
  const CODE = true; // 12-07 16 요청: 디지트 "지금 해도 된다", 처리방침에 로그인 코드 지금 시행으로 반영
  /* 1) 메일 입력 */
  function askMail() {
    const box = open(`<h3>메일로 로그인</h3><p>적은 메일로 ${CODE ? '로그인 코드와 버튼을' : '로그인 링크를'} 보내 드립니다. 비밀번호는 없습니다. 학교 메일(.ac.kr)로 로그인하면 '건축학도' 딱지가 붙습니다.</p>
<label for="lgm">메일</label><input id="lgm" type="email" placeholder="example@school.ac.kr" autocomplete="email">
${V8 ? '<p class="hn">한 번 로그인하면 1년 동안 유지됩니다. 공용 컴퓨터에서는 쓴 뒤 꼭 로그아웃해 주세요.</p>' : ''}<div class="er"></div><button class="sgb">${CODE ? '로그인 코드 받기' : '로그인 링크 받기'}</button>`);
    const b = $('.sgb', box), m = $('#lgm', box), er = $('.er', box);
    const go = () => {
      const v = m.value.trim();
      if (!okMail(v)) { er.textContent = ERR.bad_mail; return; }
      busy(b, true); er.textContent = '';
      call({ act: 'send', email: v }).then(r => {
        busy(b, false);
        if (!r.ok) { er.textContent = err(r); return; }
        store.set(WKEY, want ? JSON.stringify(want) : null);
        CODE ? askCode(v, r) : sentLink(v, r);
      });
    };
    b.onclick = go; m.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }

  /* 1-0) 7판: 링크만 보낸 뒤 */
  function sentLink(v, r) {
    const bx = open(`<h3>메일을 확인해 주세요</h3><p><b style="color:#fff">${esc(v)}</b> 로 보낸 링크를 눌러 주세요. 링크는 20분 동안 한 번만 쓸 수 있습니다.</p>
<p class="hn">링크는 지금 이 기기에서 열어 주세요. 다른 기기에서 열면 그 기기에서 로그인됩니다.</p>
<p class="hn">메일이 안 오면 스팸함을 확인해 주세요. 그래도 없으면 <a href="/contact.html" style="color:#fff">문의하기</a>로 알려 주세요.</p><button class="sub">다른 메일로 다시</button>
${r.mockLink ? `<div class="mock">시안이라 메일 대신 여기서 엽니다: <a href="${esc(r.mockLink)}">로그인 링크 열기</a></div>` : ''}`);
    $('.sub', bx).onclick = askMail;
  }
  /* 1-1) 6자리 코드 (12-07 디지트 '넣어'. 인스타 안 화면, PC에서 보다가 폰으로 메일을 연 경우) */
  function askCode(v, r) {
    const bx = open(`<h3>메일을 확인해 주세요</h3><p><b style="color:#fff">${esc(v)}</b> 로 코드와 버튼을 보냈습니다. 메일로 받은 6자리 숫자를 넣거나, 메일 속 버튼을 눌러 주세요.</p>
<label for="lgk">로그인 코드 6자리</label><input id="lgk" class="kd" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*">
<div class="er"></div><button class="sgb">로그인</button>
<p class="hn">코드와 버튼은 20분 동안 한 번만 쓸 수 있습니다. 메일 속 버튼을 다른 기기에서 누르면 그 기기에서 로그인됩니다.</p>
<p class="hn">메일이 안 오면 스팸함을 확인해 주세요. 그래도 없으면 <a href="/contact.html" style="color:#fff">문의하기</a>로 알려 주세요.</p><button class="sub">다른 메일로 다시</button>
${r.mockLink ? `<div class="mock">시안이라 메일 대신 여기서 엽니다: 코드 ${esc(r.mockCode)} 또는 <a href="${esc(r.mockLink)}">로그인 링크 열기</a></div>` : ''}`);
    const k = $('#lgk', bx), b = $('.sgb', bx), er = $('.er', bx);
    $('.sub', bx).onclick = askMail;
    const go = () => {
      const c = k.value.replace(/\D/g, '');
      if (c.length !== 6) { er.textContent = '메일 속 6자리 숫자를 넣어 주세요.'; return; }
      if (b.disabled) return;
      busy(b, true); er.textContent = '';
      call({ act: 'code', email: v, code: c }).then(x => {
        busy(b, false);
        if (!x.ok) { er.textContent = err(x); k.select(); return; }
        loggedIn(x);
      });
    };
    k.addEventListener('input', () => { k.value = k.value.replace(/\D/g, '').slice(0, 6); er.textContent = ''; if (k.value.length === 6) go(); });
    k.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    b.onclick = go;
  }
  /* 링크든 코드든 로그인되면 같은 길로 */
  function loggedIn(r) {
    store.set(KEY, r.s); me = { email: r.email, profile: r.profile, mine: [], ask: !!r.ask };
    try { const w = JSON.parse(store.get(WKEY) || 'null'); if (w && (w.kind === 'open' || (w.title && !isClosed(w.close)))) want = w; } catch (e) {}
    store.set(WKEY, null);
    call({ act: 'me', s: r.s }).then(x => { if (x.ok) { me.mine = x.mine; me.ask = !!x.ask; } bar(); });
    bar(); next();
  }

  /* 2) 첫 로그인 프로필 (12-07 추가 11: 닉네임, 캐릭터, 선택 동의 두 개) */
  const nk = v => String(v || '').replace(/\s+/g, '');
  const OPT_TXT = {
    promo: '<b>[선택] 홍보 목적 개인정보 이용</b><small>로그인 메일과 ' + (V8 ? '닉네임' : '이름 또는 닉네임') + '으로 강의, 전자책 같은 운영자 상품 소식을 알려 드립니다. 동의를 철회하거나 탈퇴할 때까지 보관합니다.</small>',
    ad: '<b>[선택] 광고성 정보(이메일) 수신</b><small>로그인 메일로 광고성 정보를 보냅니다. 메일 아래 수신거부로 언제든 끊을 수 있습니다.</small>',
  };
  function askProfile() {
    const pf = (me && me.profile) || null, first = !pf;
    let av = (pf && pf.캐릭터) || '';
    const seen = [];
    const box = open(`<h3>${first ? '처음 오셨네요' : '프로필 수정'}</h3><p>닉네임과 캐릭터는 이 사이트에서 나를 나타냅니다. 메일은 모임장에게 주지 않습니다.</p>
<label for="lgnk">닉네임</label><div class="avp"><span id="lgv"></span><div class="nk"><input id="lgnk" type="text" maxlength="20"></div></div>
<button type="button" class="lnk" id="lgsg">다른 닉네임 추천</button>
<p class="hn">마음대로 바꿔도 됩니다. 띄어쓰기를 빼고 2자에서 14자까지, 다른 사람과 같은 닉네임은 쓸 수 없습니다.</p>
<label>캐릭터</label><div class="avs" id="lgav">${AV.ids.map(id => `<button type="button" data-av="${id}" aria-label="${esc(AV.name(id))}">${AV.svg(id)}</button>`).join('')}</div>
${V8 ? '' : `<label for="lgn">이름</label><input id="lgn" type="text" maxlength="30">
<p class="hn">신청한 모임의 모임장에게만 전달합니다. 실명 대신 닉네임을 적어도 됩니다.</p>
`}<label for="lgs">학교</label><input id="lgs" type="text" maxlength="40" placeholder="예: OO대학교">
<label for="lgd">학과</label><input id="lgd" type="text" maxlength="30" placeholder="예: 건축학과, 건축공학과, 실내건축학과">
<label>신분 (해당하는 것 모두)</label><div class="chs" id="lgg">${STATUS.map(x => `<button type="button" class="ch">${x}</button>`).join('')}</div>
<label>나이대 (적고 싶을 때만)</label><div class="chs one" id="lgy">${AGES.map(x => `<button type="button" class="ch">${x}</button>`).join('')}</div>
<label class="ck"><input id="lgya" type="checkbox"><span><b>나이대 수집과 모임장 제공 동의(선택)</b><br>고른 나이대를 저장하고, 신청한 모임의 모임장이 신청자를 확인할 때 참고하도록 함께 전달합니다. 모임이 끝나고 30일 안에 지웁니다. 체크하지 않으면 나이대를 저장하지 않으며, 신청에는 아무 제한이 없습니다.</span></label>
<div class="cons">
<label class="ck all"><input id="lgall" type="checkbox"><span>전체 동의</span></label>
<label class="ck"><input id="lga" type="checkbox"><span><b>[필수]</b> 만 14세 이상입니다. <a href="/privacy.html" target="_blank" style="color:#fff">개인정보처리방침</a>을 읽었습니다.</span></label>
<label class="ck"><input id="lgpr" type="checkbox"><span>${OPT_TXT.promo}</span></label>
<label class="ck"><input id="lgad" type="checkbox"><span>${OPT_TXT.ad}</span></label>
<label class="ck"><input id="lgno" type="checkbox"><span>받지 않음</span></label>
</div>
<p class="hn">선택 항목은 동의하지 않아도 이용에 제한이 없습니다. 동의한 항목은 언제든 체크를 풀어 철회할 수 있습니다.</p>
<div class="er"></div><button class="sgb">저장</button>`);
    const b = $('.sgb', box), er = $('.er', box), ya = $('#lgya', box), N = $('#lgnk', box);
    const dummy = () => ({ checked: false, addEventListener() {} });
    const X = { all: $('#lgall', box) || dummy(), req: $('#lga', box), promo: $('#lgpr', box) || dummy(), ad: $('#lgad', box) || dummy(), no: $('#lgno', box) || dummy() };
    const setAv = id => { av = id; $('#lgv', box).innerHTML = AV.svg(id); box.querySelectorAll('#lgav button').forEach(x => x.classList.toggle('on', x.dataset.av === id)); };
    const suggest = keepAv => call({ act: 'suggest', s: store.get(KEY), skip: seen }).then(r => {
      if (!r || !r.ok) return;
      if (r.nick) { N.value = r.nick; seen.push(r.nick); }
      if (!keepAv || !av) setAv(r.av);
    });
    if (pf) {
      if (!V8) $('#lgn', box).value = pf.이름 || ''; $('#lgs', box).value = pf.학교 || ''; $('#lgd', box).value = pf.학과 || '';
      const sel = (id, arr) => box.querySelectorAll('#' + id + ' .ch').forEach(x => { if (arr.indexOf(x.textContent) >= 0) x.classList.add('on'); });
      sel('lgg', String(pf.신분 || '').split(', ')); if (pf.나이대) { sel('lgy', [pf.나이대]); ya.checked = true; }
      X.req.checked = true; X.promo.checked = pf.홍보 === '동의'; X.ad.checked = pf.광고 === '동의'; X.no.checked = pf.홍보 === '거부' && pf.광고 === '거부';
      N.value = pf.닉네임 || '';
    }
    setAv(av || 'n01');
    if (!N.value) suggest(!!(pf && pf.캐릭터)); // 가입 때 닉네임과 캐릭터를 하나씩 붙여 둔다(바꿔도 된다)
    const syncAll = () => { X.all.checked = X.req.checked && X.promo.checked && X.ad.checked; };
    syncAll();
    X.all.addEventListener('change', () => { const v = X.all.checked; X.req.checked = X.promo.checked = X.ad.checked = v; if (v) X.no.checked = false; });
    X.no.addEventListener('change', () => { if (X.no.checked) { X.promo.checked = X.ad.checked = false; } syncAll(); });
    [X.req, X.promo, X.ad].forEach(x => x.addEventListener('change', () => { if (x !== X.req && x.checked) X.no.checked = false; syncAll(); }));
    $('#lgsg', box).onclick = () => suggest(true);
    $('#lgav', box).addEventListener('click', e => { const c = e.target.closest('[data-av]'); if (c) setAv(c.dataset.av); });
    box.addEventListener('change', () => { er.textContent = ''; });
    box.addEventListener('input', () => { er.textContent = ''; });
    box.querySelectorAll('.chs').forEach(g => g.addEventListener('click', e => {
      const c = e.target.closest('.ch'); if (!c) return;
      if (g.classList.contains('one')) g.querySelectorAll('.ch').forEach(x => { if (x !== c) x.classList.remove('on'); });
      c.classList.toggle('on');
      if (g.id === 'lgy') { ya.checked = !!$('#lgy .ch.on', box); er.textContent = ''; } // 나이대를 고르면 동의 칸도 체크, 다 풀면 해제(4-7 점검 8)
    }));
    ya.addEventListener('change', () => { if (!ya.checked) box.querySelectorAll('#lgy .ch').forEach(x => x.classList.remove('on')); });
    const picked = id => [...box.querySelectorAll('#' + id + ' .ch.on')].map(x => x.textContent);
    b.onclick = () => {
      const o = { act: 'profile', s: store.get(KEY), nick: N.value.trim(), av, school: $('#lgs', box).value.trim(), major: $('#lgd', box).value.trim(), status: picked('lgg').join(', '), ageAgree: ya.checked, agree: X.req.checked, promo: X.promo.checked, ad: X.ad.checked }; if (!V8) o.name = $('#lgn', box).value.trim(); o.age = o.ageAgree ? (picked('lgy')[0] || '') : '';
      if (!o.nick) { er.textContent = ERR.nick_empty; return; }
      if (nk(o.nick).length < 2 || nk(o.nick).length > 14) { er.textContent = ERR.nick_len; return; }
      if ((!V8 && !o.name) || !o.school || !o.major || !o.status) { er.textContent = V8 ? ERR.empty : '이름, ' + ERR.empty; return; }
      if (o.ageAgree && !o.age) { er.textContent = '나이대를 골라 주세요.'; return; }
      if (!o.agree) { er.textContent = ERR.agree; return; }
      busy(b, true);
      call(o).then(r => {
        busy(b, false);
        if (!r.ok) { er.textContent = err(r); if (/^nick_/.test(r.err)) N.focus(); return; }
        me.profile = r.profile; me.ask = false; bar();
        if (want) return next();
        const bx = open(`<h3>저장했습니다</h3><p>마음에 드는 모임에서 '신청하기'를 누르면 바로 신청됩니다. 아직 모임이 없으면 직접 열어 보세요.</p><div class="two"><button class="sgb">모임 열기</button><button class="sub">닫기</button></div>`);
        $('.sub', bx).onclick = close; $('.sgb', bx).onclick = () => askOpen(null);
      });
    };
  }
  /* 선택 동의를 받지 않은 채 3개월이 지난 사람에게만 신청, 모임 열기 화면에 미체크 한 줄씩(팝업 없음) */
  const askLines = () => !(me && me.ask && me.profile) ? '' : ['promo', 'ad'].filter(k => me.profile[k === 'promo' ? '홍보' : '광고'] !== '동의')
    .map(k => `<label class="ck"><input class="qo" data-k="${k}" type="checkbox"><span>${OPT_TXT[k]}</span></label>`).join('');
  const askOut = box => { const opt = {}; box.querySelectorAll('.qo').forEach(x => { opt[x.dataset.k] = x.checked; }); return box.querySelector('.qo') ? { ask: true, opt } : {}; };
  const askDone = (o, box) => { if (!o.ask) return; box.querySelectorAll('.qo').forEach(x => { me.profile[x.dataset.k === 'promo' ? '홍보' : '광고'] = x.checked ? '동의' : '거부'; }); me.ask = false; };

  /* 3) 신청 */
  function askApply(t) {
    const box = open(`<h3>모임 신청</h3><div class="sum"><b>${esc(t.title)}</b>${esc(t.info)}${due(t.close) ? `<span class="dd">신청 마감 ${due(t.close).close} 밤 11시 59분까지<br>결과 발표 ${due(t.close).result}, 메일로 알려 드립니다</span>` : ''}</div>
<label for="lgt">모임장에게 한마디 (선택)</label><textarea id="lgt" maxlength="200"></textarea>
<label class="ck"><input id="lgc" type="checkbox"><span><b>모임장 제공 동의(필수)</b><br>제공받는 자: 이 모임의 모임장(모임 글에 학교, 학과, 신분 표시)<br>쓰는 곳: 모임 확정과 이 모임 연락<br>제공 항목: ${V8 ? '닉네임' : '이름 또는 닉네임'}, 학교, 학과, 신분, 한마디(적은 경우), 나이대(선택 동의한 경우). 메일은 주지 않습니다.<br>보유 기간: 모임이 끝나고 30일<br>동의하지 않을 수 있으나, 그러면 모임장이 신청자를 확인할 수 없어 신청할 수 없습니다.</span></label>
<label class="ck"><input id="lgp" type="checkbox"><span>못 오게 되면 모임 전날까지 '내 신청'에서 취소하거나, 받은 메일에 '취소'라고 답장하겠습니다. 노쇼가 3번이면 신청이 제한됩니다.</span></label>
${askLines()}<div class="er"></div><button class="sgb">신청하기</button>`);
    const b = $('.sgb', box), er = $('.er', box);
    box.addEventListener('change', () => { er.textContent = ''; });
    b.onclick = () => {
      if (isClosed(t.close)) { er.textContent = '신청이 마감된 모임입니다.'; return; }
      if (!$('#lgc', box).checked) { er.textContent = ERR.provide; return; }
      if (!$('#lgp', box).checked) { er.textContent = ERR.promise; return; }
      busy(b, true);
      const q = askOut(box);
      call(Object.assign({ act: 'apply', s: store.get(KEY), meet: t.title, note: $('#lgt', box).value.trim(), provide: true, promise: true }, q)).then(r => {
        busy(b, false);
        if (!r.ok) { er.textContent = err(r); if (r.err === 'login') logoutLocal(); return; }
        askDone(q, box);
        me.mine = (me.mine || []).concat([{ id: r.id, 모임: t.title }]); counts();
        const bx = open(`<h3>신청 완료</h3><p>모임장이 신청자 중에서 고릅니다. 결과는 ${due(t.close) ? due(t.close).result.replace(' 오전', '') + ' 오전' : '신청 마감 이틀 뒤 오전'}에 로그인한 메일로 보내 드리고, 확정되면 그 메일에 오픈채팅 링크가 들어 있습니다.</p><p style="font-size:14px">못 오게 되면 모임 전날까지 '내 신청'에서 취소하거나, 받은 메일에 '취소'라고 답장해 주세요.</p><button class="sgb">확인</button><button class="sub">내 신청 보기</button>`);
        $('.sgb', bx).onclick = close; $('.sub', bx).onclick = mine;
      });
    };
  }

  /* 5) 모임 열기 (로그인 필요, 12-07 디지트: 구글 폼 말고 사이트 안에서) */
  const ymd = ms => new Date(ms + 9 * 3600000).toISOString().slice(0, 10);
  const today = () => ymd(Date.now());
  const addD = (s, n) => ymd(kst(s) + n * DAY);
  /* 지도 링크로 받는 주소(서버 Code.gs mapOk_ 와 같게). 카카오맵, 네이버 지도, 구글 지도 공유 주소만 */
  function mapOk(u) {
    const x = /^https?:\/\/([a-z0-9.-]+)(?::\d+)?([\/?#]\S*)?$/i.exec(u); if (!x) return false;
    const h = x[1].toLowerCase(), p = (x[2] || '').toLowerCase(), is = d => h === d || h.endsWith('.' + d);
    if (is('kakao.com') || is('kko.to') || is('naver.me') || is('map.naver.com') || h === 'maps.google.com' || h === 'maps.app.goo.gl') return true;
    if ((h === 'google.com' || h === 'www.google.com' || /^(www\.)?google\.co\.kr$/.test(h)) && /^\/maps(\/|\?|$)/.test(p)) return true;
    return h === 'goo.gl' && /^\/maps(\/|\?|$)/.test(p);
  }
  function askOpen(ev) {
    const pf = me.profile, e = ev || {};
    const box = open(`<h3>모임 열기</h3><p>적어 주신 내용은 설계동기가 확인한 뒤 게시판에 올립니다.</p>
<div class="sum"><b>모임장</b>${esc(pf.닉네임 || pf.이름)}, ${esc(pf.학교)} ${esc(pf.학과)}, ${esc(pf.신분)}<br>연락 메일: ${esc(me.email)}<br><span style="font-size:14px;color:#c9cacc">${V8 ? '게시판에는 닉네임, 캐릭터, 학교, 학과, 신분이 보입니다. 메일은 보이지 않습니다.' : '게시판에는 학교, 학과, 신분만 보입니다.'} 바꾸려면 위 줄의 '프로필 수정'에서 고쳐 주세요.</span></div>
<label>말머리</label><div class="chs one" id="opk">${TAGS.map(x => `<button type="button" class="ch${x === e.tag ? ' on' : ''}">${x}</button>`).join('')}</div>
<label for="opt">모임 제목</label><input id="opt" type="text" maxlength="40" placeholder="예: 원주 뮤지엄 산 같이 가요">
<label for="opd">날짜</label><input id="opd" type="date">
<div class="hf"><div><label for="oph">모이는 시각</label><input id="oph" type="time"></div><div><label for="ope">끝나는 시각(예상)</label><input id="ope" type="time"></div></div>
<p class="hn">끝나는 시각은 대략 적어 주세요. 신청하는 분이 일정을 잡는 데 씁니다.</p>
<label for="opl">모이는 곳</label><input id="opl" type="text" maxlength="60" placeholder="예: 시청역 4번 출구">
<p class="hn">역 출구, 건물 입구처럼 누구나 찾기 쉬운 공공장소로 정해 주세요.</p>
<label for="opg">가는 곳 (선택)</label><input id="opg" type="text" maxlength="60" placeholder="예: 뮤지엄 산(원주). 모이는 곳에서 바로 시작하면 비워 두세요.">
${V8 ? `<label for="opmp">지도 링크 (선택)</label><input id="opmp" type="url" maxlength="300" placeholder="카카오맵이나 네이버 지도에서 '공유'를 눌러 복사한 주소">
<p class="hn">신청한 분이 눌러서 정확한 위치를 봅니다.</p>
` : ''}<div class="hf"><div><label for="opn">최대 인원</label><input id="opn" type="number" min="2" max="20" inputmode="numeric" placeholder="2~20"></div><div><label for="opc">신청 마감일</label><input id="opc" type="date"></div></div>
<p class="hn">신청 마감일은 모임 나흘 전까지입니다. 날짜를 고르면 나흘 전으로 맞춰 둡니다.</p>
<label for="opm">비용</label><input id="opm" type="text" maxlength="60" placeholder="예: 입장료 각자, 없으면 없음">
<p class="hn">입장료처럼 각자 내는 비용은 괜찮지만, 모임장이 돈을 걷는 모임은 열 수 없습니다.</p>
<label for="opw">하고 싶은 것</label><textarea id="opw" maxlength="300" placeholder="두세 줄로 적어 주세요"></textarea>
<label for="opo">오픈채팅 링크</label><input id="opo" type="url" maxlength="120" placeholder="https://open.kakao.com/o/...">
<p class="hn">확정된 분께만 메일로 보냅니다. 게시판에는 올리지 않습니다.</p>
<label class="ck"><input class="opx" type="checkbox"><span>첫 만남은 공공장소에서 합니다.</span></label>
<label class="ck"><input class="opx" type="checkbox"><span>연애, 영업, 광고 목적의 모임이 아닙니다.</span></label>
<label class="ck"><input class="opx" type="checkbox"><span>${V8 ? '게시판에는 제 닉네임, 캐릭터, 학교, 학과, 신분이 보이는 것을 압니다.' : '게시판에는 제 학교, 학과, 신분만 보이는 것을 압니다.'}</span></label>
<label class="ck"><input class="opx" type="checkbox"><span>설계동기가 확인한 뒤 게시하는 것을 압니다.</span></label>
<label class="ck"><input class="opx" type="checkbox"><span>신청자 정보는 이 모임 연락에만 쓰고, 모임이 끝나고 30일 안에 지웁니다.</span></label>
${askLines()}<div class="er"></div><button class="sgb">보내기</button>`);
    const b = $('.sgb', box), er = $('.er', box), D = $('#opd', box), C = $('#opc', box);
    /* 화면은 오늘+5일부터(4-7 12-07: +4면 마감이 오늘이라 게시 뒤 바로 마감). 서버는 +4 그대로 */
    const min = addD(today(), 5); D.min = min; C.min = today();
    $('#opt', box).value = e.title || ''; $('#opl', box).value = e.place || '';
    const syncC = () => { if (!D.value) return; const c = addD(D.value, -4); C.max = c; if (!C.value || C.value > c) C.value = c < today() ? '' : c; };
    if (e.date && e.date >= min) { D.value = e.date; syncC(); }
    D.addEventListener('change', syncC);
    box.addEventListener('input', () => { er.textContent = ''; });
    $('#opk', box).addEventListener('click', x => { const c = x.target.closest('.ch'); if (!c) return; box.querySelectorAll('#opk .ch').forEach(y => y.classList.toggle('on', y === c)); er.textContent = ''; });
    b.onclick = () => {
      const v = id => $('#' + id, box).value.trim();
      const o = { act: 'open', s: store.get(KEY), tag: ($('#opk .ch.on', box) || {}).textContent || '', title: v('opt'), date: v('opd'), time: v('oph'), end: v('ope'), place: v('opl'), dest: v('opg'), map: V8 ? v('opmp') : '', max: v('opn'), cost: v('opm'), what: v('opw'), close: v('opc'), chat: v('opo') };
      const bad = !o.tag ? 'o_tag' : ['title', 'date', 'time', 'place', 'max', 'cost', 'what', 'close', 'chat'].some(k => !o[k]) ? 'o_empty'
        : o.date < min ? 'o_date' : (!o.end || o.end <= o.time) ? 'o_end' : (o.map && (o.map.length > 300 || !mapOk(o.map))) ? 'o_map' : (o.close < today() || o.close > addD(o.date, -4)) ? 'o_close'
        : !(+o.max >= 2 && +o.max <= 20 && /^\d+$/.test(o.max)) ? 'o_max' : !/^https:\/\/open\.kakao\.com\/\S+$/.test(o.chat) ? 'o_chat'
        : [...box.querySelectorAll('.opx')].some(x => !x.checked) ? 'o_check' : '';
      if (bad) { er.textContent = ERR[bad]; return; }
      o.agree = true; busy(b, true);
      const q = askOut(box); Object.assign(o, q);
      call(o).then(r => {
        busy(b, false);
        if (!r.ok) { er.textContent = err(r); if (r.err === 'login') logoutLocal(); return; }
        askDone(q, box);
        open(`<h3>보냈습니다</h3><p>설계동기가 확인한 뒤 보통 하루 안에 게시판에 올립니다. 올라가면 로그인한 메일로 알려 드립니다.</p><button class="sgb">확인</button>`).querySelector('.sgb').onclick = close;
      });
    };
  }

  /* 6) 신고 (로그인 없이도) */
  function askReport(meet) {
    const box = open(`<h3>신고하기</h3><p class="w112">지금 위험하다면 112에 먼저 신고해 주세요.</p>
<label for="rpm">모임 제목 또는 번호</label><input id="rpm" type="text" maxlength="100">
<label for="rpw">무슨 일이 있었나요</label><textarea id="rpw" maxlength="2000"></textarea>
<label for="rpe">답을 받을 메일 (선택)</label><input id="rpe" type="email" maxlength="100" placeholder="적지 않으면 답을 드릴 수 없습니다" autocomplete="email">
<p class="hn">운영자만 봅니다. 모임장이나 다른 사람에게 보이지 않습니다.</p>
<div class="er"></div><button class="sgb">보내기</button>`);
    const b = $('.sgb', box), er = $('.er', box);
    $('#rpm', box).value = meet || ''; if (me) $('#rpe', box).value = me.email;
    box.addEventListener('input', () => { er.textContent = ''; });
    b.onclick = () => {
      let dev = store.get('sgd_dev'); if (!dev) { dev = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('sgd_dev', dev); }
      const o = { act: 'report', s: store.get(KEY) || '', dev, meet: $('#rpm', box).value.trim(), what: $('#rpw', box).value.trim(), reply: $('#rpe', box).value.trim() };
      if (!o.what) { er.textContent = ERR.r_empty; return; }
      if (o.what.length > 2000) { er.textContent = ERR.r_long; return; }
      if (o.meet.length > 100) { er.textContent = ERR.r_long_m; return; }
      if (o.reply && !okMail(o.reply)) { er.textContent = ERR.bad_mail; return; }
      busy(b, true);
      call(o).then(r => {
        busy(b, false);
        if (!r.ok) { er.textContent = err(r); return; }
        open(`<h3>받았습니다</h3><p>운영자만 보고 7일 안에 답합니다.${o.reply ? '' : ' 답을 받을 메일을 적지 않으셔서 따로 답장은 가지 않습니다.'}</p><button class="sgb">확인</button>`).querySelector('.sgb').onclick = close;
      });
    };
  }

  /* 4) 내 신청 */
  function mine() {
    const L = (me && me.mine) || [];
    const box = open(`<h3>내 신청</h3>${L.length ? L.map(a => `<div class="mi"><span>${esc(a.모임)}</span><button data-id="${esc(a.id)}">취소</button></div>`).join('') : '<p>아직 신청한 모임이 없습니다.</p>'}<div class="er"></div>`);
    box.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
      if (!confirm('이 모임 신청을 취소할까요? 되돌릴 수 없습니다.')) return;
      busy(b, true);
      call({ act: 'cancel', s: store.get(KEY), id: b.dataset.id }).then(r => {
        if (!r.ok) { busy(b, false); $('.er', box).textContent = err(r); return; }
        me.mine = me.mine.filter(a => a.id !== b.dataset.id); counts(); mine();
      });
    });
  }

  function next() {
    if (!me) return askMail();
    if (!me.profile || (V8 && !me.profile.닉네임)) return askProfile();
    if (want) { const t = want; want = null; return t.kind === 'open' ? askOpen(t.ev) : askApply(t); }
    close();
  }

  /* ---------- 로그인 상태 표시줄 ---------- */
  let chk = false, lost = false; // 12-07 4-7 12 요청: 'me' 답 기다리는 중, 서버 일시 실패
  function bar() {
    let b = $('.lgbar');
    if (!b) { b = document.createElement('div'); b.className = 'lgbar'; const at = $('.bar'); at.parentNode.insertBefore(b, at); }
    if (me && me.profile) b.innerHTML = `<span class="me">${AV.svg(me.profile.캐릭터)}<span>${me.profile.닉네임 ? `<b>${esc(me.profile.닉네임)}</b>` : '<a href="#" data-k="pf"><b>닉네임 정하기</b></a>'} ${esc(me.profile.학교)} ${esc(me.profile.학과)}</span></span><span class="tags">${isAb(me.email) ? '<span class="vf">건축학도</span>' : ''}${String(me.profile.신분 || '').split(', ').concat(me.profile.나이대 ? [me.profile.나이대] : []).filter(Boolean).map(x => `<span class="tgl">${esc(x)}</span>`).join('')}</span><a href="#" data-k="pf">프로필 수정</a><a href="#" data-k="mine">내 신청</a><a href="#" data-k="out">로그아웃</a>`;
    else if (me) b.innerHTML = `<span><b>${esc(me.email)}</b> 로그인됨</span><a href="#" data-k="pf">프로필 적기</a><a href="#" data-k="out">로그아웃</a>`;
    else if (chk) b.innerHTML = '<span>로그인 확인 중</span>';
    else if (lost) b.innerHTML = '<span>연결이 잠시 끊겼습니다. 새로고침해 주세요.</span>';
    else b.innerHTML = document.body.classList.contains('zero') ? '' : `<a href="#" data-k="in">메일로 로그인</a>`; // 0개일 때는 맨 위 '메일로 로그인해 두기'가 같은 일(4-7 4차 제안)
    b.querySelectorAll('a').forEach(a => a.onclick = e => { e.preventDefault(); ({ mine, pf: askProfile, in: () => { want = null; next(); }, out: logout })[a.dataset.k](); });
    const z = $('.hero .cta .two [data-z]'); // 12-07 14 요청: 숨기지 않고 같은 자리에서 글자만 바꾼다('모임 열기'가 옮겨 다니지 않게)
    if (z) {
      const k = me ? (me.profile ? 'mine' : 'pf') : chk ? 'chk' : lost ? 'lost' : 'in';
      z.hidden = false; z.dataset.z = k;
      if (!z.style.minWidth) { const t = z.textContent; z.textContent = '메일로 로그인해 두기'; const w = z.getBoundingClientRect().width; if (w) { z.style.minWidth = Math.ceil(w) + 'px'; z.style.textAlign = 'center'; } z.textContent = t; } // 글자가 바뀌어도 폭이 같아 '모임 열기'가 밀리지 않게
      z.textContent = { mine: '내 신청 보기', pf: '프로필 적기', chk: '로그인 확인 중', lost: '새로고침해 주세요', in: '메일로 로그인해 두기' }[k];
      const off = k === 'chk' || k === 'lost'; z.style.opacity = off ? '.55' : ''; z.style.pointerEvents = off ? 'none' : ''; z.style.cursor = off ? 'default' : ''; if (off) z.setAttribute('aria-disabled', 'true'); else z.removeAttribute('aria-disabled');
    }
  }
  function logoutLocal() { store.set(KEY, null); me = null; chk = lost = false; bar(); }
  function logout() { call({ act: 'logout', s: store.get(KEY) }); logoutLocal(); }

  /* ---------- 신청 인원 자동 ---------- */
  const tiles = () => [...document.querySelectorAll('.t:not(.g)')].map(el => ({ el, title: ($('h3', el) || {}).textContent || '' }))
    .concat([...document.querySelectorAll('.t.g li[data-jo]')].map(el => ({ el, title: $('h3', el.closest('.t')).textContent.trim() + ' ' + el.dataset.jo })));
  function counts() {
    call({ act: 'counts' }).then(r => {
      if (!r || !r.ok) return;
      tiles().forEach(({ el, title }) => {
        const p = $('.p', el); if (!p) return;
        const node = p.firstChild; const m = node && node.nodeType === 3 && node.textContent.match(/(\d+)\s*\/\s*(\d+)/); if (!m) return;
        const n = r.counts[title] || 0, max = +m[2];
        if (!p.dataset.base) p.dataset.base = m[1];
        const shown = MOCK ? (+p.dataset.base) + n : n; // 시안: 예시 숫자 + 이 브라우저 신청
        node.textContent = node.textContent.replace(/\d+\s*\/\s*\d+/, shown + ' / ' + max);
        const em = $('em', p); if (em) em.style.width = Math.min(100, Math.round(shown / max * 100)) + '%';
      });
    });
  }

  /* ---------- 신청 버튼 가로채기 ---------- */
  function meetOf(a) {
    const jo = a.closest('li[data-jo]');
    if (jo) { const t = jo.closest('.t'); return { title: $('h3', t).textContent.trim() + ' ' + jo.dataset.jo, info: $('.w', jo).textContent.split('신청')[0].replace(/,\s*$/, ''), close: jo.dataset.close }; }
    const t = a.closest('.t');
    if (t) { const dl = [...t.querySelectorAll('.h dd')].slice(0, 2).map(x => x.textContent).join(', '); return { title: $('h3', t).textContent.trim(), info: dl, close: t.dataset.close }; }
    const pop = a.closest('.leaflet-popup-content');
    if (pop) { const b = $('b', pop), ti = b ? b.textContent.trim() : ''; const tl = [...document.querySelectorAll('.t[data-close]')].find(x => ($('h3', x) || {}).textContent === ti); return { title: ti, info: '', close: tl ? tl.dataset.close : '' }; }
    return null;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#form-apply"]'); if (!a) return;
    e.preventDefault();
    const t = meetOf(a);
    if (!t || !t.title) { const g = $('.grid'); if (g) g.scrollIntoView({ behavior: 'smooth' }); return; } // 위 '모임 신청하기'는 모임 고르기로
    if (isClosed(t.close)) { const d = due(t.close); open(`<h3>신청이 마감된 모임입니다</h3><p>신청 마감은 ${d.close}이었습니다. 신청하신 분께는 ${d.result}에 결과 메일을 보냅니다.</p><button class="sgb">확인</button>`).querySelector('.sgb').onclick = close; return; }
    want = t; next();
  }, true);

  /* 모임 열기, 신고 링크 가로채기 */
  function evOf(a) {
    const li = a.closest('.ev li'); if (!li) return null;
    const ti = ($('b', li) || {}).textContent || '', w = (($('.ew', li) || {}).textContent || '').match(/(\d{1,2})\/(\d{1,2})/);
    let date = '';
    if (w) { const n = new Date(Date.now() + 9 * 3600000); let y = n.getUTCFullYear(); if (+w[1] < n.getUTCMonth() + 1) y++; date = `${y}-${String(w[1]).padStart(2, '0')}-${String(w[2]).padStart(2, '0')}`; }
    return { title: ti.length > 34 ? ti.slice(0, 40) : ti + ' 같이 가요', date, place: (($('.ep', li) || {}).textContent || '').slice(0, 60), tag: '전시와 행사' };
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#sg-open"],a[href="#sg-report"]'); if (!a) return;
    e.preventDefault();
    if (a.getAttribute('href') === '#sg-report') {
      const pop = a.closest('.leaflet-popup-content'), t = a.closest('.t');
      return askReport(pop ? (($('b', pop) || {}).textContent || '') : t ? (($('h3', t) || {}).textContent || '').trim() : '');
    }
    want = { kind: 'open', ev: evOf(a) }; next();
  }, true);

  /* ---------- 시작: 링크로 돌아왔는지 ---------- */
  function fromLink() {
    const m = location.hash.match(/login=([A-Za-z0-9]+)/);
    if (!m) return false;
    {
      history.replaceState(null, '', location.pathname + location.search);
      /* 12-07 15 요청: 메일 미리 열기가 한 번 쓰는 링크를 써 버리지 않게, 버튼을 누를 때만 verify 한다 */
      const t = m[1];
      const bx = open(`<h3>설계동기에 로그인합니다</h3><p>아래 버튼을 누르면 이 브라우저에 로그인됩니다.</p><button class="sgb">로그인 계속</button>`);
      $('.sgb', bx).onclick = () => {
        chk = true; lost = false; bar(); // 14 요청: verify 답 기다리는 동안 '로그인 확인 중'
        busy($('.sgb', bx), true);
        call({ act: 'verify', t }).then(r => {
          chk = false;
          if (!r.ok) { bar(); open(`<h3>로그인하지 못했습니다</h3><p>${esc(err(r))}</p><button class="sgb">다시 로그인</button>`).querySelector('.sgb').onclick = askMail; return; }
          loggedIn(r);
        });
      };
    }
    return true;
  }
  window.addEventListener('hashchange', fromLink);
  function markClosed() {
    document.querySelectorAll('[data-close]').forEach(el => {
      if (!isClosed(el.dataset.close)) return;
      el.classList.add('closed');
      el.querySelectorAll('.go').forEach(g => { g.textContent = '신청 마감'; g.setAttribute('aria-disabled', 'true'); });
    });
  }
  /* 행사 마지막 날이 모임을 열 수 있는 첫날(오늘+5일)보다 이르면 '이 행사로 모임 열기'를 숨긴다(4-7 5차 점검 4번) */
  function nearEv() {
    const t = today(), min = addD(t, 5), y0 = +t.slice(0, 4);
    document.querySelectorAll('.ev li').forEach(li => {
      const a = li.querySelector('.ea a[href="#sg-open"]'), w = [...(($('.ew', li) || {}).textContent || '').matchAll(/(\d{1,2})\/(\d{1,2})/g)];
      if (!a || !w.length) return;
      const m = w[w.length - 1], p = x => String(x).padStart(2, '0');
      let last = `${y0}-${p(m[1])}-${p(m[2])}`; if (last < addD(t, -60)) last = `${y0 + 1}-${p(m[1])}-${p(m[2])}`;
      if (last < min) { const s = document.createElement('span'); s.className = 'nf'; s.textContent = '모임을 열기엔 날짜가 가깝습니다'; a.replaceWith(s); }
    });
  }
  function zero() {
    if (document.querySelector('.t')) return; // 모임이 생기면 지금 순서 그대로
    document.body.classList.add('zero');
    const two = $('.hero .cta .two'); if (!two) return;
    two.innerHTML = `<a href="#sg-open">모임 열기</a><a class="sec" href="#" data-z="in">메일로 로그인해 두기</a>`;
    $('[data-z]', two).onclick = e => { e.preventDefault(); const k = e.currentTarget.dataset.z; if (k === 'chk' || k === 'lost') return; if (k === 'mine') return mine(); want = null; next(); };
  }
  /* 12-07 4-7 결정 4: 8판 전에 가입해 닉네임이 빈 회원은 8판 뒤 처음 들어올 때 추천을 채운 프로필 창을 한 번 띄운다 */
  function nickOnce() { if (V8 && me && me.profile && !me.profile.닉네임 && !store.get('sgd_nk1')) { store.set('sgd_nk1', '1'); askProfile(); } }
  function start() {
    const s = store.get(KEY);
    chk = !!s && !/login=/.test(location.hash);
    zero(); nearEv(); markClosed(); bar(); counts();
    if (fromLink()) return;
    if (s) call({ act: 'me', s }).then(r => {
      chk = false;
      if (r.ok) { me = { email: r.email, profile: r.profile, mine: r.mine, ask: !!r.ask }; lost = false; bar(); nickOnce(); }
      else if (r.err === 'login') logoutLocal(); // 로그인이 정말 끝난 때만 지운다
      else { lost = true; bar(); } // net, server 같은 일시 실패는 로그인을 남긴다
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const z = $('.hero .cta .two [data-z]'); if (z) { z.style.minWidth = ''; bar(); } }); // 글꼴이 늦게 오면 폭을 다시 잰다
})();
