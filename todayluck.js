const stage = document.getElementById('cabinetStage');
const dialog = document.getElementById('dialog');
const dialogBody = document.getElementById('dialogBody');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  stage: 'closed',
  baseline: 'ENFP',
  selected: new Set(),
  transitioning: false,
  lastSaved: null,
  openDrawer: null
};

const types = ['ENFP', 'ENFJ', 'ENTP', 'ENTJ', 'ESFP', 'ESFJ', 'ESTP', 'ESTJ', 'INFP', 'INFJ', 'INTP', 'INTJ', 'ISFP', 'ISFJ', 'ISTP', 'ISTJ', '모르겠어요'];
const lenses = {
  animal: { label: '띠별 운세', example: '토끼띠', theme: '작은 정리', message: '띠의 렌즈 — 오늘 할 일의 우선순위를 가볍게 정리해 보세요.' },
  zodiac: { label: '별자리', example: '천칭자리', theme: '나의 균형', message: '별자리의 렌즈 — 내게 편안한 속도와 균형을 생각해 보세요.' },
  tarot: { label: '오늘의 타로', example: '별 (XVII)', theme: '새로운 여유', message: '타로의 렌즈 — 나를 회복시킬 작은 시간을 떠올려 보세요.' }
};

const domains = {
  today: { label: '오늘의 운세', title: '오늘의 운세 서랍', description: '띠, 별자리, 타로의 세 가지 문화적 테마를 한곳에서 확인합니다.', action: '오늘의 서랍 열기' },
  saju: { label: '사주', title: '나의 사주', description: '태어난 날짜와 시간을 바탕으로 원국과 전통 명리의 흐름을 살펴보는 서랍입니다.', action: '생년월일 입력 화면' },
  compatibility: { label: '궁합', title: '서로의 궁합', description: '두 사람의 동의된 정보를 연결해 관계의 공통점과 서로 다른 관점을 비교합니다.', action: '내 정보 확인하기' },
  dream: { label: '해몽', title: '어젯밤의 꿈', description: '기억에 남은 꿈의 상징과 감정을 전통 문화 및 자기성찰 질문으로 연결합니다.', action: '꿈 기록 화면' },
  mbti: { label: 'MBTI', title: '내피셜과 오늘의 나', description: '내가 직접 선택한 기본 유형과 오늘의 운세 모드를 비교합니다.', action: '기본 유형 설정' },
  palm: { label: '손금', title: '내 손바닥 도감', description: '손금의 관찰 가능한 형태와 전통 상징을 선택하여 살펴보는 기능입니다.', action: '손금 도감 화면' },
  face: { label: '관상', title: '전통 관상 도감', description: '전통 도감에서 관심 있는 얼굴 영역과 문화적 해석을 고르는 기능입니다.', action: '관상 도감 화면' },
  tojeong: { label: '토정비결', title: '나의 열두 달', description: '대상 연도의 괘와 월별 전통 운세를 연결해 보여주는 곳입니다.', action: '연간 운세 화면' },
  animal: { label: '띠별 운세', title: '오늘의 띠 렌즈', description: '전통 십이지에서 가져온 오늘의 문화적 테마입니다. 예시 주제는 작은 정리입니다.', action: '렌즈 체험하기' },
  zodiac: { label: '별자리', title: '오늘의 별자리 렌즈', description: '별자리의 상징으로 살펴보는 오늘의 테마입니다. 예시 주제는 나의 균형입니다.', action: '렌즈 체험하기' },
  tarot: { label: '타로', title: '오늘의 카드', description: '예시 카드는 별(XVII)입니다. 오늘의 테마는 새로운 가능성과 여유입니다.', action: '렌즈 체험하기' }
};

function renderStage() {
  stage.dataset.state = state.stage;
  const api = window.todayluckCabinet;
  if (api) {
    api.setState(state.stage);
    api.setSelected([...state.selected]);
  }
  document.getElementById('sceneNote').textContent = state.stage === 'closed' ? '서랍을 직접 눌러 열어보세요.' : state.stage === 'open' ? '세 가지 렌즈를 직접 골라보세요.' : '렌즈가 겹쳐 완성된 오늘의 모드';
}

function renderControls() {
  const selecting = state.stage === 'open';
  const isRevealed = state.stage === 'revealed';
  document.querySelectorAll('.baseline-value').forEach(element => { element.textContent = state.baseline; });
  document.getElementById('lensConsole').hidden = !selecting;
  document.getElementById('resultSummary').hidden = !isRevealed;
  document.querySelector('.step-indicator').hidden = !selecting;
  document.querySelector('.mobile-result-line').style.display = isRevealed ? '' : 'none';
  document.getElementById('stepCount').textContent = `${state.selected.size} / 3`;
  document.getElementById('lensProgress').textContent = `${state.selected.size} / 3`;
  document.getElementById('stepCaption').textContent = state.selected.size === 3 ? '세 렌즈를 겹쳐보세요.' : '오늘의 운세를 차례로 열어보세요.';
  document.getElementById('lensInstruction').textContent = state.selected.size === 3 ? '세 렌즈가 모두 준비됐어요. 렌즈 겹치기를 눌러보세요.' : '각 렌즈를 한 번씩 열어 오늘의 세 가지 테마를 확인하세요.';
  document.querySelectorAll('.lens-option').forEach(button => {
    const selected = state.selected.has(button.dataset.lens);
    button.setAttribute('aria-pressed', String(selected));
    button.querySelector('.lens-check').textContent = selected ? '✓' : '＋';
  });
  let actionText = '오늘의 서랍 열기';
  if (selecting) actionText = '렌즈 겹치기';
  if (isRevealed) actionText = '오늘의 결과 보기';
  for (const id of ['desktopPrimary', 'mobilePrimary']) {
    const button = document.getElementById(id);
    button.firstChild.nodeValue = `${actionText} `;
    button.disabled = state.transitioning || (selecting && state.selected.size !== 3);
  }
}

function transitionToOpen() {
  state.transitioning = true;
  state.selected.clear();
  state.stage = 'open';
  state.openDrawer = null;
  document.getElementById('drawerStatus').hidden = true;
  document.getElementById('lensMessage').textContent = '';
  renderStage();
  renderControls();
  window.setTimeout(() => {
    state.transitioning = false;
    renderControls();
  }, reducedMotion.matches ? 20 : 720);
}

function chooseLens(id) {
  if (state.stage !== 'open' || state.transitioning || !lenses[id]) return;
  const message = document.getElementById('lensMessage');
  if (state.selected.has(id)) {
    state.selected.delete(id);
    message.textContent = `${lenses[id].label} 렌즈를 내려놓았어요.`;
  } else {
    state.selected.add(id);
    message.textContent = lenses[id].message;
  }
  window.todayluckCabinet?.setSelected([...state.selected]);
  renderControls();
}

function reveal() {
  if (state.stage !== 'open' || state.selected.size !== 3 || state.transitioning) return;
  state.transitioning = true;
  state.stage = 'revealed';
  renderStage();
  renderControls();
  if (window.innerWidth < 760 && stage.getBoundingClientRect().top < 54) {
    stage.scrollIntoView({block:'start',behavior:reducedMotion.matches?'auto':'smooth'});
  }
  window.setTimeout(() => {
    state.transitioning = false;
    renderControls();
    showToast('세 가지 운세가 겹쳐 오늘의 모드가 나타났어요.');
  }, reducedMotion.matches ? 20 : 950);
}

function showToast(text) {
  const toast = document.getElementById('toast');
  toast.hidden = false;
  toast.textContent = text;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => { toast.hidden = true; }, 2800);
}

let videoTimer = null;
function stopVideo() { if (videoTimer !== null) window.clearTimeout(videoTimer); videoTimer = null; }
function showDialog(content) {
  stopVideo();
  dialogBody.innerHTML = content;
  if (!dialog.open) dialog.showModal();
}
function closeDialog() { stopVideo(); if (dialog.open) dialog.close(); }

function showProfile() {
  showDialog(`<h2 id="dialogTitle">오늘의 서랍 열기</h2><p>내 기본 유형과 생일을 고르면 세 가지 렌즈 체험이 시작돼요. 현재 운세 내용은 디자인 검토용 예시입니다.</p><form id="profileForm"><label>기본 MBTI<select name="mbti">${types.map(type => `<option${type === state.baseline ? ' selected' : ''}>${type}</option>`).join('')}</select></label><label>생년월일 (예시 입력)<input type="date" name="birthdate" value="1996-12-18"></label><button type="submit" class="primary-action">오늘의 서랍 열기 <span>›</span></button><p class="fine-print">입력값을 서버에 보내지 않습니다. 이 화면에서는 실제 만세력을 계산하지 않아요.</p></form>`);
}

function showServices() {
  showDialog(`<h2 id="dialogTitle">오늘의 행운 보관함</h2><p>관심 있는 서랍을 열어 내용을 살펴보세요.</p><div class="sheet-list">${Object.entries(domains).map(([key, item]) => `<button data-domain="${key}">${item.label}　›</button>`).join('')}</div>`);
}

function showDomain(domain) {
  const item = domains[domain];
  if (!item) return;
  if (domain === 'today') { showProfile(); return; }
  let content = `<h2 id="dialogTitle">${item.title}</h2><p>${item.description}</p>`;
  if (domain === 'dream') content += '<label>오늘 기억에 남은 꿈<textarea rows="3" style="width:100%;margin-top:6px;padding:10px;border:1px solid #cdb9a2;border-radius:9px;background:#fff8eb;resize:vertical" placeholder="꿈에 나온 장면을 적는 공간"></textarea></label>';
  if (domain === 'saju' || domain === 'compatibility' || domain === 'tojeong' || domain === 'mbti') content += '<ul class="benefit-list"><li>내 프로필을 연결하면 해당 서비스에 필요한 정보를 다시 사용할 수 있어요.</li><li>시안에서는 화면 이동과 입력 단계만 체험할 수 있습니다.</li></ul>';
  content += `<button class="primary-action" data-action="start">오늘의 세 렌즈 체험 <span>›</span></button>`;
  showDialog(content);
}

function showResult() {
  showDialog(`<h2 id="dialogTitle">오늘의 나, INFJ 모드</h2><p>평소 ${state.baseline}에서 오늘의 차분한 계획형 모드로. 이 결과는 오락형 UX 예시입니다.</p><div class="mini-lenses"><i>卯</i><i>♎&#xfe0e;</i><i>✧</i></div><ul class="benefit-list"><li>띠 · 작은 정리</li><li>별자리 · 나의 균형</li><li>타로 · 새로운 여유</li></ul><button class="primary-action" data-action="save">오늘의 기록 저장 <span>›</span></button><button class="primary-action" data-action="video">결과 영상 미리보기 <span>›</span></button>`);
}

function showPeers() {
  showDialog(`<h2 id="dialogTitle">내피셜 vs 니피셜</h2><p>내가 보는 나와 친구의 실제 응답을 연결하는 기능입니다.</p><ul class="benefit-list"><li>내가 입력한 기본 유형 · <b>${state.baseline}</b></li><li>친구가 보는 나 · 답변을 기다리는 중</li><li>오늘 운세 모드 · INFJ (예시)</li></ul><button class="primary-action" data-action="peer-demo">친구 초대 화면 미리보기 <span>›</span></button>`);
}

function loadRecord() {
  try { return JSON.parse(localStorage.getItem('todayluck-demo-record') || 'null'); } catch { return null; }
}

function saveRecord() {
  const record = { baseline: state.baseline, mode: 'INFJ', savedAt: new Date().toISOString() };
  try { localStorage.setItem('todayluck-demo-record', JSON.stringify(record)); state.lastSaved = record; }
  catch { state.lastSaved = record; }
  showDialog(`<h2 id="dialogTitle">오늘의 기록을 저장했어요</h2><p>이 브라우저에 디자인 체험 결과를 보관했습니다.</p><ul class="benefit-list"><li>오늘의 모드 · INFJ (예시)</li><li>기준 유형 · ${state.baseline}</li></ul><button class="primary-action" data-action="records">나의 기록 보기 <span>›</span></button><p class="fine-print">실제 회원 계정이나 외부 데이터베이스를 생성하지 않습니다.</p>`);
}

function showRecords() {
  const record = state.lastSaved || loadRecord();
  let content = '<h2 id="dialogTitle">나의 행운 기록</h2>';
  if (record && types.includes(record.baseline)) {
    const date = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' }).format(new Date(record.savedAt));
    content += `<p>이 브라우저에 저장한 디자인 체험 결과입니다.</p><ul class="benefit-list"><li>${date} · ${record.baseline} → INFJ (예시)</li><li>작은 정리, 균형, 여유</li></ul>`;
  } else {
    content += '<p>오늘 결과를 저장해 일일 기록을 모아볼 수 있어요.</p><ul class="benefit-list"><li>✓ 생일을 재입력하지 않는 개인 프로필</li><li>✓ 날짜별 오늘 모드와 타로 기록</li><li>✓ 친구의 실제 답변과 비교</li></ul>';
  }
  content += '<button class="primary-action" data-action="start">오늘의 서랍 열기 <span>›</span></button><p class="fine-print">현재는 로컬 체험용 기록입니다. 회원 서비스는 연결 전입니다.</p>';
  showDialog(content);
}

function showVideo() {
  showDialog('<h2 id="dialogTitle">나의 결과 숏폼</h2><p>서랍과 렌즈의 결과를 이어 9:16으로 공유하는 화면의 애니메이션 미리보기입니다.</p><div class="short-preview"><small>TODAYLUCK · LUCK LENS</small><div id="shortStage" class="short-stage"></div><div class="cue">너는 오늘 어떤 모드야?</div></div><button class="primary-action" data-action="video">다시 재생 <span>›</span></button><p class="fine-print">실제 동영상 파일 내보내기와 SNS 게시는 구현 전입니다.</p>');
  const frames = [
    `<p>평소의 나</p><strong>${state.baseline}</strong><p>오늘의 서랍을 열어봐요</p>`,
    '<div class="mini-lenses"><i>卯</i><i>♎&#xfe0e;</i><i>✧</i></div><p>띠 · 별자리 · 타로</p>',
    '<p>세 겹으로 찾아보는</p><strong>INFJ</strong><p>오늘의 모드 · 예시</p><p>여유를 잊지 마세요.</p>'
  ];
  let index = 0;
  function play() {
    const content = document.getElementById('shortStage');
    if (!content || !dialog.open) return;
    content.innerHTML = frames[index];
    content.classList.remove('short-stage');
    void content.offsetWidth;
    content.classList.add('short-stage');
    index++;
    if (index < frames.length) videoTimer = window.setTimeout(play, 1900);
  }
  play();
}

function primaryAction() {
  if (state.transitioning) return;
  if (state.stage === 'open') reveal();
  else if (state.stage === 'revealed') showResult();
  else transitionToOpen();
}

function setDrawer(domain) {
  const api = window.todayluckCabinet;
  if (!api || !domains[domain]) { showDomain(domain); return; }
  if (state.stage !== 'closed') {
    state.stage = 'closed';
    state.selected.clear();
    renderStage();
    renderControls();
  }
  const opened = api.toggleDrawer(domain);
  state.openDrawer = opened ? domain : null;
  const status = document.getElementById('drawerStatus');
  status.hidden = !opened;
  if (opened) document.getElementById('drawerStatusTitle').textContent = `${domains[domain].label} 서랍이 열렸어요.`;
}

window.addEventListener('cabinetready', renderStage);
window.addEventListener('cabinetinteraction', event => {
  const { action, value } = event.detail;
  if (action === 'daily') {
    if (state.stage === 'closed') primaryAction();
    else if (!state.transitioning) {
      state.stage = 'closed';
      state.selected.clear();
      renderStage();
      renderControls();
    }
  } else if (action === 'drawer') setDrawer(value);
  else if (action === 'domain') showDomain(value);
  else if (action === 'lens') {
    if (state.stage === 'revealed') showResult();
    else chooseLens(value);
  } else if (action === 'result') showResult();
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { action, domain, lens } = button.dataset;
  if (lens) { chooseLens(lens); return; }
  if (domain) {
    if (button.closest('.mobile-drawer-grid') && window.todayluckCabinet) {
      setDrawer(domain);
      stage.scrollIntoView({block:'start',behavior:reducedMotion.matches?'auto':'smooth'});
    }
    else showDomain(domain);
    return;
  }
  if (!action) return;
  switch (action) {
    case 'primary': primaryAction(); break;
    case 'start': showProfile(); break;
    case 'services': showServices(); break;
    case 'peer': showPeers(); break;
    case 'peer-demo': showDialog('<h2 id="dialogTitle">친구에게 물어보기</h2><p>친구가 직접 질문에 응답하면 나의 결과와 나란히 확인할 수 있습니다.</p><ul class="benefit-list"><li>나와 함께 있을 때 에너지를 얻는 편인가요?</li><li>새로운 가능성을 즐겨 이야기하는 편인가요?</li></ul><p>초대 링크 발송은 실제 회원 기능이 연결되면 제공됩니다.</p><button class="primary-action" data-action="close">오늘의 서랍으로 돌아가기 <span>›</span></button>'); break;
    case 'save': saveRecord(); break;
    case 'records': showRecords(); break;
    case 'video': showVideo(); break;
    case 'drawer-detail': if (state.openDrawer) showDomain(state.openDrawer); break;
    case 'close': closeDialog(); break;
    case 'home': closeDialog(); window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' }); break;
  }
});

document.addEventListener('submit', event => {
  if (event.target.id !== 'profileForm') return;
  event.preventDefault();
  const form = new FormData(event.target);
  const selected = form.get('mbti');
  if (types.includes(selected)) state.baseline = selected;
  document.getElementById('lensMessage').textContent = '';
  closeDialog();
  transitionToOpen();
});

dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
dialog.addEventListener('close', stopVideo);
renderStage();
renderControls();
