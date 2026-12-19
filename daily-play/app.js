import { createRitualScene } from './ritual-scenes.js';
import { createLiveScene, LIVE_KINDS } from './live-scenes.js';

const app=document.getElementById('app');
const dialog=document.getElementById('dialog');
const dialogBody=document.getElementById('dialogBody');
if('scrollRestoration' in history)history.scrollRestoration='manual';
const ASSETS='daily-play/assets/';
const types=['ENFP','ENFJ','ENTP','ENTJ','ESFP','ESFJ','ESTP','ESTJ','INFP','INFJ','INTP','INTJ','ISFP','ISFJ','ISTP','ISTJ'];
const storageKey='todayluck-daily-play-v7';
const defaultState={profile:{mbti:'ENFP',birth:'',time:'',name:''},records:{},completed:{},reports:{},peer:''};
function loadState(){try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');return saved?{...defaultState,...saved,profile:{...defaultState.profile,...saved.profile},records:saved.records||{},completed:saved.completed||{},reports:saved.reports||{}}:structuredClone(defaultState);}catch{return structuredClone(defaultState);}}
let state=loadState();
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}}
function todayDate(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(key=>parts.find(p=>p.type===key).value).join('-');}
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function zodiac(date){if(!date)return '천칭자리';const [,month,day]=date.split('-').map(Number),cut=[20,19,21,20,21,22,23,23,23,24,23,22],names=['염소자리','물병자리','물고기자리','양자리','황소자리','쌍둥이자리','게자리','사자자리','처녀자리','천칭자리','전갈자리','사수자리','염소자리'];return names[month-1+(day>=cut[month-1]?1:0)]||'천칭자리';}
function animal(date){if(!date)return '토끼띠';const year=Number(date.slice(0,4)),signs=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];return `${signs[((year-4)%12+12)%12]}띠`;}
function daily(){
  const date=todayDate(),baseline=state.profile.mbti||'ENFP';const seed=hash(`${date}/${baseline}/${state.profile.birth}`);const nums=new Set();let x=seed;while(nums.size<6){x=(Math.imul(x,1664525)+1013904223)>>>0;nums.add(x%45+1);}
  const messages=['작은 용기가 좋은 하루를 열어요.','천천히 가도 오늘은 충분히 빛나요.','마음이 향하는 쪽에 작은 기회가 있어요.','한 번의 다정한 말이 하루를 바꿔요.'];
  const mode=baseline==='ENFP'&&date==='2026-12-18'?'INFJ':types[(seed+9)%types.length];
  return {date,displayDate:date.replaceAll('-','.'),baseline,mode,animal:animal(state.profile.birth),zodiac:zodiac(state.profile.birth),tarotName:'별 (XVII)',cookie:date==='2026-12-18'?messages[0]:messages[seed%messages.length],numbers:[...nums].sort((a,b)=>a-b),tarot:'오늘, 다시 기대해도 좋아.',theme:'작은 가능성을 발견하는 하루'};
}
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
const image=(name,alt,extra='')=>`<img src="${ASSETS}${name}.webp" alt="${alt}" ${extra}>`;
const rituals={
  draw:{title:'오늘의 나를 뽑아봐.',short:'데일리 MBTI',eyebrow:'TODAYLUCK · DAILY MBTI',desc:'손잡이를 당겨 오늘의 나를 뽑아보세요.',button:'오늘의 나 뽑기',running:'운세가 나오는 중…',caption:'손잡이를 아래로 끝까지 당겨보세요.',asset:'printer'},
  frequency:{title:'오늘의 주파수를 맞춰봐.',short:'오늘의 주파수',eyebrow:'TODAYLUCK · DAILY FREQUENCY',desc:'띠와 별자리, 타로 세 가지 신호를 선택하고 다이얼을 돌려보세요.',button:'주파수 맞추기',running:'오늘의 주파수를 찾는 중…',caption:'기기의 세 버튼과 초록 다이얼을 직접 눌러보세요.',asset:'radio'},
  cookie:{title:'오늘의 포춘쿠키',short:'포춘쿠키',eyebrow:'TODAYLUCK · FORTUNE COOKIE',desc:'바삭한 쿠키 속에서 오늘의 한마디를 발견해 보세요.',button:'쿠키 깨기',running:'오늘의 한마디가 열리고 있어요…',caption:'쿠키를 잡고 옆으로 당겨 쪼개보세요.',asset:'cookie'},
  tarot:{title:'오늘의 타로',short:'오늘의 타로',eyebrow:'TODAYLUCK · DAILY TAROT',desc:'끌리는 카드 한 장을 골라 오늘의 메시지를 확인해 보세요.',button:'카드 한 장 뽑기',running:'카드를 뒤집는 중…',caption:'끌리는 카드를 누르거나 끌어내 보세요.',asset:'tarot'},
  numbers:{title:'오늘의 행운번호',short:'오늘의 행운번호',eyebrow:'TODAYLUCK · LUCKY NUMBERS',desc:'공을 돌려서 1~45 중 서로 다른 숫자 여섯 개를 무작위로 뽑아보세요.',button:'번호 뽑기',running:'번호를 추첨하고 있어요…',caption:'손잡이를 눌러 추첨을 시작하세요.',asset:'numbers'}
};
const reports={
  saju:{label:'사주',title:'나의 사주',description:'출생 정보와 전통 명리의 상징을 연결해 나의 성향을 살펴보는 운세 도감.',hint:'태어난 날짜와 시간',result:'오늘의 기질 노트',body:'계절과 삶의 리듬을 떠올리며, 나에게 집중할 시간을 정해 보세요.'},
  palm:{label:'손금',title:'내 손바닥 도감',description:'손바닥에서 관찰한 선과 전통 상징을 기록해 보는 도감입니다.',hint:'관심 있는 손금',result:'내가 고른 손금 기록',body:'선의 길이와 형태를 살피고, 내가 중요하게 생각하는 선택이나 관계를 적어 보세요.'},
  face:{label:'관상',title:'전통 관상 도감',description:'전통 도감의 얼굴 영역과 문화적 상징을 살펴보는 콘텐츠입니다.',hint:'관심 있는 얼굴 영역',result:'내가 고른 전통 상징',body:'도감의 문화적 표현을 참고하며 어떤 이미지로 기억되고 싶은지 생각해 보세요.'},
  compatibility:{label:'궁합',title:'우리 사이의 궁합',description:'서로의 기본 MBTI와 직접 입력한 정보를 바탕으로 대화 주제를 찾아보세요.',hint:'친구의 기본 유형',result:'함께 나누는 대화 노트',body:'서로가 좋아하는 것을 세 가지 이야기하고, 기대하는 방식이 다른 부분을 질문해 보세요.'},
  dream:{label:'해몽',title:'어젯밤의 꿈',description:'기억에 남은 꿈의 장면을 기록하고 전통적인 상징을 살펴보세요.',hint:'기억에 남은 꿈',result:'오늘의 꿈 기록',body:'꿈에서 느낀 감정이 어떤 하루의 기억과 이어지는지 가볍게 생각해 보세요.'},
  tojeong:{label:'토정비결',title:'나의 열두 달',description:'연간의 전통적인 운세 테마를 한 번에 살펴보는 도감입니다.',hint:'대상 연도',result:'열두 달의 테마',body:'매달 한 가지 작은 목표를 고르고, 연말에 어떤 변화가 있었는지 기록해 보세요.'}
};
let controller=null,currentRoute='',active=null,recordFilter='all',exporting=false;

function go(route){if(location.hash===`#${route}`)renderRoute();else location.hash=route;}
function navFor(route){if(route==='profile'||route.startsWith('report/'))return 'profile';if(route==='friends')return 'friends';if(route==='records')return 'records';return 'home';}
function renderNav(){const activeNav=navFor(currentRoute);document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===activeNav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
function completion(kind){return state.completed[`${todayDate()}/${kind}`];}
function completeKey(kind){return `${todayDate()}/${kind}`;}
function mainButton(text,action='primary',className=''){return `<button type="button" class="primary-button ${className}" data-action="${action}">${text} <span aria-hidden="true">→</span></button>`;}
function home(){
  const data=daily(),drawn=completion('draw');
  const activities=['frequency','cookie','tarot','numbers'];
  return `<section class="home" aria-label="오늘의 운세">
    <div class="home-hero">
      <h1 class="hero-heading"><span>오늘의</span><span>나를</span><span>뽑아봐.</span></h1>
      <div class="machine-wrap"><button type="button" class="machine-visual" data-route="draw" aria-label="오늘의 나 뽑기 기계 열기">${image('printer','코랄색 오늘의 나 출력 기계')}</button><span class="machine-brand" aria-hidden="true">TODAYLUCK</span><button class="print-action" type="button" data-route="draw">${drawn?'오늘의 나 다시 보기':'오늘의 나 뽑기'}</button></div>
      <div class="identity-preview" aria-label="나의 세 가지 성향">
        <button class="identity-column" type="button" data-route="profile"><h2>내피셜</h2><strong>${data.baseline}</strong>${image('portrait-me','내가 생각하는 나')}</button>
        <button class="identity-column" type="button" data-route="friends"><h2>니피셜</h2><strong>${escapeHtml(state.peer||'?')}</strong>${image('portrait-friend','친구가 생각하는 나')}</button>
        <button class="identity-column" type="button" data-route="${drawn?'records':'draw'}"><h2>오늘의 나</h2><strong>${drawn?data.mode:'?'}</strong>${drawn?image('portrait-today','오늘의 나'):image('envelope','아직 열리지 않은 오늘의 표지','class="envelope"')}</button>
      </div>
    </div>
    <section class="daily-strip" aria-label="오늘의 터치 컬렉션">
      <div class="strip-intro"><h2 class="section-underline">오늘의 <br>터치 컬렉션</h2><p>지금, 오늘의 기분으로 <br>골라 즐기는 네 가지 일상 리추얼.</p></div>
      ${activities.map(id=>`<button class="daily-item" data-route="${id}" type="button">${image(rituals[id].asset,rituals[id].short)}<strong>${rituals[id].short}</strong>${completion(id)?'<span class="done-dot">오늘 확인 ✓</span>':''}</button>`).join('')}
    </section>
    <section class="reference-strip" aria-label="나의 운세 도감"><h2><a href="#profile">내 운세 도감 <span>›</span></a></h2><div class="reference-links">${Object.entries(reports).map(([id,r])=>`<a href="#report/${id}">${r.label}</a>`).join('')}</div></section>
  </section>`;
}

function ritualPage(kind){const r=rituals[kind],data=daily();const baseline=kind==='draw'?`<div class="ritual-baseline"><span>평소</span><strong>${data.baseline}</strong><button class="text-link" data-action="profile-edit">수정</button></div>`:'';
  const controls=kind==='frequency'?`<div class="band-buttons" aria-label="세 가지 주파수"><button data-band="animal" aria-pressed="false">띠<span>${escapeHtml(data.animal)}</span></button><button data-band="zodiac" aria-pressed="false">별자리<span>${escapeHtml(data.zodiac)}</span></button><button data-band="tarot" aria-pressed="false">타로<span>${data.tarotName}</span></button></div>`:kind==='numbers'?`<div class="progress-numbers" id="numberProgress" aria-label="추첨 진행">${Array.from({length:6},()=>'<span>?</span>').join('')}</div>`:'';
  return `<article class="ritual-page"><nav class="breadcrumb"><a href="#home">오늘</a><span>›</span><span>${r.short}</span></nav>
  <div class="ritual-layout"><div class="ritual-info"><p class="eyebrow">${r.eyebrow}</p><h1>${r.title}</h1><p class="ritual-description">${r.desc}</p>${baseline}</div>
    <section class="ritual-stage-wrap" data-kind="${kind}" aria-label="${r.short} 3D 체험"><div class="scene-title"><span>TODAYLUCK</span><span>${data.displayDate}</span></div><div class="scene-mount" id="sceneMount"></div><div class="scene-caption" id="sceneCaption">${r.caption}</div></section>
    <div class="ritual-controls" id="ritualControls">${controls}<button class="primary-button" id="ritualPrimary" type="button" data-action="primary" ${kind==='frequency'?'disabled':''}>${r.button} <span aria-hidden="true">→</span></button><p class="ritual-status" id="ritualStatus" aria-live="polite">${kind==='frequency'?'0 / 3 신호 선택':kind==='numbers'?'1–45 중 무작위 추첨':'오브젝트를 직접 눌러 체험할 수 있어요.'}</p></div>
    <section class="result-panel" id="ritualResult" aria-live="polite" hidden></section>
  </div><section class="ritual-next"><h2>오늘의 다른 체험</h2><div class="button-row">${Object.entries(rituals).filter(([id])=>id!==kind).map(([id,item])=>`<a href="#${id}">${item.short} ›</a>`).join('')}</div></section></article>`;
}
function initRitual(kind){
  active={kind,data:daily(),selected:new Set(),finished:false,running:false,index:2,started:false};
  const mount=document.getElementById('sceneMount');
  const task=active,classic=()=>createRitualScene(mount,kind,active.data,{onAction:sceneAction,onProgress:updateNumbers,onComplete:finishRitual});
  const recover=()=>{if(active!==task)return;controller=classic();if(task.running&&!controller?.run({index:task.index}))finishRitual();};
  controller=LIVE_KINDS.includes(kind)?createLiveScene(mount,kind,active.data,{onBegin:index=>beginRitual(index),onComplete:finishRitual,onFail:recover}):classic();
  mount.closest('.ritual-stage-wrap').classList.toggle('live',!!controller&&LIVE_KINDS.includes(kind));
  if(!controller){mount.innerHTML=image(rituals[kind].asset,rituals[kind].short,'class="scene-fallback"');document.getElementById('sceneCaption').textContent='버튼으로 오늘의 결과를 확인하세요.';}
}
function updateNumbers(count){const row=document.getElementById('numberProgress');if(!row||!active)return;row.innerHTML=active.data.numbers.map((number,i)=>`<span ${i<count?'class="revealed"':''}>${i<count?String(number).padStart(2,'0'):'?'}</span>`).join('');row.setAttribute('aria-label',`${count} / 6 추첨 완료`);if(active.running){const s=document.getElementById('ritualStatus');if(s)s.textContent=`${count} / 6 · 숫자를 추첨 중이에요.`;}}
function selectBand(id){if(active?.kind!=='frequency'||active.running||active.finished)return;active.selected.add(id);controller?.select(id);const btn=document.querySelector(`[data-band="${id}"]`);if(btn)btn.setAttribute('aria-pressed','true');const count=active.selected.size;document.getElementById('ritualPrimary').disabled=count!==3;document.getElementById('ritualStatus').textContent=count===3?'3 / 3 · 다이얼을 돌려보세요.':`${count} / 3 신호 선택`;}
function sceneAction(action){if(!active||active.running||exporting)return;if(action.startsWith('band:')){selectBand(action.slice(5));return;}if(action.startsWith('card:')){startRitual(Number(action.slice(5)));return;}startRitual();}
function startRitual(index=2){if(!active||active.running||exporting)return;if(active.finished){document.getElementById('ritualResult')?.scrollIntoView({behavior:'smooth',block:'start'});return;}if(active.kind==='frequency'&&active.selected.size!==3){toast('띠, 별자리, 타로 신호를 먼저 골라보세요.');return;}
  beginRitual(index);
  const runningScene=controller;if(!runningScene?.run({index})){const task=active;window.setTimeout(()=>{if(active===task)finishRitual();},900);}}
function beginRitual(index=active?.index??2){if(!active||active.running||active.finished)return;active.index=index;active.running=true;active.started=true;const r=rituals[active.kind],button=document.getElementById('ritualPrimary');button.disabled=true;button.textContent=r.running;document.getElementById('ritualStatus').textContent=r.running;document.getElementById('sceneCaption').textContent=r.running;}
function finishRitual(){if(!active||active.finished)return;active.running=false;active.finished=true;state.completed[completeKey(active.kind)]=true;persist();const result=document.getElementById('ritualResult');if(!result)return;result.innerHTML=resultContent(active.kind,active.data);result.hidden=false;const primary=document.getElementById('ritualPrimary');primary.disabled=false;primary.innerHTML='오늘의 결과 보기 <span aria-hidden="true">↓</span>';document.getElementById('ritualStatus').innerHTML='<strong>오늘의 결과가 나왔어요.</strong>';document.getElementById('sceneCaption').hidden=true;if(active.kind==='numbers')updateNumbers(6);}
function resultContent(kind,d){const common=`<div class="button-row">${mainButton('결과 저장','save','small-button')}<button class="secondary-button small-button" data-action="share">친구에게 공유 ↗</button></div><div class="button-row"><button class="secondary-button small-button" data-action="video">9:16 영상 저장</button><a class="secondary-button small-button" href="#${kind==='draw'?'friends':'records'}">${kind==='draw'?'친구와 비교':'나의 기록'} ›</a></div><p class="export-status" id="exportStatus" role="status"></p><button class="text-link" data-action="replay">다시 체험하기 ↻</button>`;
  let main='';
  if(kind==='draw')main=`<div class="result-kicker">${d.displayDate} · 오늘의 나</div><p class="type-display">${d.mode}</p><h2>${escapeHtml(d.theme)}</h2><p class="result-desc">평소 ${d.baseline}인 내가 오늘 선택한 세 가지 운세의 테마를 모아봤어요.</p><div class="result-data"><div><small>띠</small><strong>${d.animal}</strong></div><div><small>별자리</small><strong>${d.zodiac}</strong></div><div><small>타로</small><strong>${d.tarotName}</strong></div></div>`;
  if(kind==='frequency')main=`<div class="result-kicker">신호 3 / 3</div><h2>오늘의 주파수</h2><p class="type-display">${d.mode}</p><div class="result-data"><div><small>띠</small><strong>${d.animal}</strong></div><div><small>별자리</small><strong>${d.zodiac}</strong></div><div><small>타로</small><strong>${d.tarotName}</strong></div></div><p class="result-desc">${d.theme}. 가볍게 시작하고, 새로운 가능성을 찾아보세요.</p>`;
  if(kind==='cookie')main=`<div class="result-kicker">오늘의 한마디</div><h2>${escapeHtml(d.cookie)}</h2><p class="result-desc">마음에 드는 문장을 오늘의 기록에 모아두세요.</p>`;
  if(kind==='tarot')main=`<div class="result-kicker">XVII · THE STAR</div><h2>${escapeHtml(d.tarot)}</h2><p class="result-desc">별 카드는 희망, 회복, 자기 신뢰를 떠올리게 하는 상징입니다.</p>`;
  if(kind==='numbers')main=`<div class="result-kicker">오늘의 행운번호</div><div class="number-row">${d.numbers.map(n=>`<span class="number-ball">${String(n).padStart(2,'0')}</span>`).join('')}</div><p class="result-desc">재미로 즐기는 1~45 범위의 중복 없는 무작위 숫자예요.</p>`;
  return main+common;
}
function replay(){if(!active||exporting)return;active.finished=false;active.running=false;active.selected.clear();controller?.reset();const status=document.getElementById('ritualStatus'),button=document.getElementById('ritualPrimary'),caption=document.getElementById('sceneCaption');document.getElementById('ritualResult').hidden=true;caption.hidden=false;caption.textContent=rituals[active.kind].caption;button.disabled=active.kind==='frequency';button.innerHTML=`${rituals[active.kind].button} <span aria-hidden="true">→</span>`;status.textContent=active.kind==='frequency'?'0 / 3 신호 선택':'다시 체험할 준비가 됐어요.';document.querySelectorAll('[data-band]').forEach(b=>b.setAttribute('aria-pressed','false'));if(active.kind==='numbers')updateNumbers(0);window.scrollTo({top:0,behavior:'instant'});}

function profilePage(){const d=daily();return `<section class="subpage"><h1 class="subpage-title">나의 성향</h1><div class="profile-hero"><div class="profile-triptych">
  <button class="profile-panel" data-action="profile-edit">${image('portrait-me','내피셜')}<div><h3>내피셜</h3><strong>${d.baseline}</strong></div></button><button class="profile-panel" data-route="friends">${image('portrait-friend','니피셜')}<div><h3>니피셜</h3><strong>${escapeHtml(state.peer||'?')}</strong></div></button><button class="profile-panel" data-route="draw">${image('portrait-today','오늘의 나')}<div><h3>오늘의 나</h3><strong>${completion('draw')?d.mode:'?'}</strong></div></button>
  </div><div class="profile-actions"><h2>나는 하나의 MBTI로 설명될까?</h2><p>내가 생각하는 나, 친구가 보는 나, 그리고 날마다 달라지는 오늘의 나.</p>${mainButton('친구에게 물어보기','invite')}<button class="secondary-button" data-action="profile-edit">내 기본 정보 설정</button></div></div>
  <section class="report-section"><h2>나의 운세 도감</h2><div class="report-grid">${Object.entries(reports).map(([key,r])=>`<a class="report-link" href="#report/${key}"><h3>${r.label}</h3>${image(['saju','palm','face','tojeong'].includes(key)?`report-${key}`:key==='compatibility'?'friends':'envelope',r.label+' 도감 미리보기','class="report-thumb"')}<span>${state.reports[key]?'기록 보기':'도감 열기'}</span><strong>›</strong></a>`).join('')}</div></section></section>`;}
function friendsPage(){return `<section class="subpage"><h1 class="subpage-title">친구가 생각하는 나는?</h1><div class="friends-layout"><div><div class="friends-question"><div class="question-mark">${escapeHtml(state.peer||'?')}</div><p>${state.peer?'친구가 본 나':'니피셜을 받아보세요'}</p></div>${mainButton('친구에게 물어보기','invite')}</div><div class="friends-copy">${image('friends','서로 함께 웃는 두 친구','class="friend-photo"')}<h2>친구들은 나를 이렇게 봐요!</h2><p>직접 답한 질문으로 서로의 관점을 비교하고, 우리 관계에 대한 대화도 이어가 보세요.</p><div class="button-row"><button class="secondary-button" data-action="peer-quiz">니피셜 설문 체험</button><a class="secondary-button" href="#report/compatibility">궁합 보기 ›</a></div></div></div></section>`;}
function recordLabel(kind){return rituals[kind]?.short||kind;}
function recordSummary(record){if(record.kind==='draw'||record.kind==='frequency')return record.data.mode;if(record.kind==='cookie')return record.data.cookie;if(record.kind==='tarot')return record.data.tarotName;if(record.kind==='numbers')return record.data.numbers.map(x=>String(x).padStart(2,'0')).join(' · ');return '';}
function recordsPage(){const d=daily(),records=Object.values(state.records).filter(r=>recordFilter==='all'||r.kind===recordFilter).sort((a,b)=>b.data.date.localeCompare(a.data.date));return `<section class="subpage"><h1 class="subpage-title">나의 기록</h1><div class="records-hero"><div class="cover-card">${image('envelope','오늘의 파란 봉투 표지')}<div><span>${d.date.slice(5).replace('-','.')} /</span><h2>오늘의 나</h2><strong>${completion('draw')?d.mode:'?'}</strong></div></div><div class="record-copy"><h2>오늘의 표지 컬렉션</h2><p>매일의 나를 한 장씩 모아보세요. 오늘의 MBTI, 포춘쿠키, 타로, 행운번호가 한곳에 쌓여요.</p>${mainButton(completion('draw')?'오늘의 표지 저장':'오늘의 나 뽑기',completion('draw')?'save-cover':'open-draw')}</div></div><div class="filter-row" aria-label="종류별 기록">${[['all','전체'],['draw','MBTI'],['cookie','포춘쿠키'],['tarot','타로'],['frequency','주파수'],['numbers','행운번호']].map(([id,label])=>`<button data-filter="${id}" class="${recordFilter===id?'active':''}" aria-pressed="${recordFilter===id}">${label}</button>`).join('')}</div>${records.length?`<div class="record-grid">${records.map(r=>`<a href="#${r.kind}" class="record-entry"><small>${r.data.displayDate} · ${recordLabel(r.kind)}</small><strong>${escapeHtml(recordSummary(r))}</strong><p>다시 보기 ›</p></a>`).join('')}</div>`:'<p class="empty-records">아직 저장한 기록이 없어요. 오늘의 체험을 열고 결과를 저장해 보세요.</p>'}</section>`;}
function reportPage(id){const report=reports[id];if(!report)return home();const saved=state.reports[id];let fields='';
  if(id==='saju')fields=`<div class="form-grid"><label>생년월일<input name="birth" type="date" value="${escapeHtml(state.profile.birth)}" required></label><label>태어난 시간<input name="time" type="time" value="${escapeHtml(state.profile.time)}"></label></div>`;
  if(id==='palm')fields=`<label class="field">관심 있는 손금<select name="observation"><option>생명선</option><option>감정선</option><option>두뇌선</option><option>운명선</option></select></label>`;
  if(id==='face')fields=`<label class="field">관심 있는 얼굴 영역<select name="observation"><option>이마</option><option>눈</option><option>코</option><option>입</option></select></label>`;
  if(id==='compatibility')fields=`<div class="form-grid"><label>나의 유형<select name="mine">${types.map(t=>`<option ${t===state.profile.mbti?'selected':''}>${t}</option>`).join('')}</select></label><label>친구의 유형<select name="other">${types.map(t=>`<option>${t}</option>`).join('')}</select></label></div>`;
  if(id==='dream')fields='<label class="field">꿈 기록<textarea name="dream" maxlength="400" placeholder="어떤 장면과 감정이 기억나나요?" required></textarea></label>';
  if(id==='tojeong')fields=`<label class="field">대상 연도<select name="year"><option>2026</option><option>2027</option></select></label>`;
  return `<article class="report-page"><nav class="breadcrumb"><a href="#profile">나의 성향</a><span>›</span><span>${report.label}</span></nav><h1 class="subpage-title">${report.title}</h1><p class="subpage-lead">${report.description}</p><div class="report-content"><h2>${report.hint}</h2><form id="reportForm" data-report="${id}">${fields}<button type="submit" class="primary-button" style="margin-top:18px;width:100%">도감 열기 →</button></form><p class="fine-print">전통 문화와 자기성찰에 기반한 체험용 예시입니다.</p><div class="report-result" id="reportResult" ${saved?'':'hidden'}>${saved?`<strong>${report.result}</strong><p>${escapeHtml(saved.value)}</p><p>${report.body}</p>`:''}</div></div></article>`;}

function renderRoute(){
  if(controller){controller.dispose();controller=null;}active=null;exporting=false;const raw=decodeURIComponent(location.hash.slice(1)||'home');currentRoute=rituals[raw]||['home','profile','friends','records'].includes(raw)||raw.startsWith('report/')?raw:'home';
  if(dialog.open)dialog.close();renderNav();
  if(rituals[currentRoute]){app.innerHTML=ritualPage(currentRoute);initRitual(currentRoute);}
  else if(currentRoute==='profile')app.innerHTML=profilePage();else if(currentRoute==='friends')app.innerHTML=friendsPage();else if(currentRoute==='records')app.innerHTML=recordsPage();else if(currentRoute.startsWith('report/'))app.innerHTML=reportPage(currentRoute.split('/')[1]);else app.innerHTML=home();
  window.scrollTo({top:0,behavior:'instant'});document.title=`TODAYLUCK — ${rituals[currentRoute]?.short||({home:'오늘의 나를 뽑아봐.',profile:'나의 성향',friends:'친구',records:'나의 기록'}[currentRoute])||'나의 운세 도감'}`;
}

function toast(message){const n=document.getElementById('toast');n.hidden=false;n.textContent=message;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{n.hidden=true;},2800);}
function showDialog(html){dialogBody.innerHTML=html;if(!dialog.open)dialog.showModal();}
function editProfile(){showDialog(`<h2 id="dialogTitle">나의 기본 정보</h2><p>기본 MBTI와 생년월일을 선택하면 오늘의 테마에 활용할 수 있어요.</p><form id="profileForm"><div class="form-grid"><label>기본 MBTI<select name="mbti">${types.map(t=>`<option ${state.profile.mbti===t?'selected':''}>${t}</option>`).join('')}</select></label><label>생년월일<input type="date" name="birth" value="${escapeHtml(state.profile.birth)}"></label><label>태어난 시간<input type="time" name="time" value="${escapeHtml(state.profile.time)}"></label><label>별명<input name="name" value="${escapeHtml(state.profile.name)}" maxlength="20" placeholder="선택 사항"></label></div><button class="primary-button" type="submit">내 정보 저장 →</button></form><p class="fine-print">현재 체험 정보는 이 브라우저에만 저장됩니다.</p>`);}
function showMenu(){showDialog(`<h2 id="dialogTitle">오늘의 운세</h2><div class="menu-grid">${Object.entries(rituals).map(([id,r])=>`<a href="#${id}">${r.short} ›</a>`).join('')}${Object.entries(reports).map(([id,r])=>`<a href="#report/${id}">${r.label} ›</a>`).join('')}<a href="#profile">나의 성향 ›</a><a href="#friends">친구 ›</a><a href="#records">기록 ›</a></div>`);}
function inviteDialog(){showDialog(`<h2 id="dialogTitle">친구에게 물어보기</h2><p>친구가 직접 답한 질문으로 니피셜을 만들어봐요.</p><button type="button" class="primary-button" data-action="invite-copy">공유 링크 복사 ↗</button><button type="button" class="secondary-button" style="width:100%;margin-top:10px" data-action="peer-quiz">이 기기에서 설문 체험하기</button><p class="fine-print">공유 링크는 체험 페이지로 연결됩니다. 여러 기기 간 응답 저장은 현재 연결되어 있지 않습니다.</p>`);}
function peerQuiz(){const questions=[['친구가 함께 있을 때 에너지를 얻는 편인가요?','E','I'],['친구는 새로운 가능성을 먼저 상상하나요?','N','S'],['친구는 결정을 내릴 때 사람들의 마음을 살피나요?','F','T'],['친구는 계획을 미리 세우는 편인가요?','J','P']];showDialog(`<h2 id="dialogTitle">친구가 본 나</h2><p>친구의 관점에서 답해보세요. 가벼운 성향 비교용 질문이에요.</p><form id="peerForm">${questions.map(([q,y,n],i)=>`<label class="field" style="margin:14px 0">${q}<select name="q${i}"><option value="${y}">그런 편이에요</option><option value="${n}">다른 편이에요</option></select></label>`).join('')}<button class="primary-button" type="submit">니피셜 결과 보기 →</button></form>`);}
function save(kind,data){state.records[`${data.date}/${kind}`]={kind,data:{...data}};persist();toast('나의 기록에 저장했어요.');}
function shareText(kind,data){return kind==='draw'||kind==='frequency'?`TODAYLUCK ${data.displayDate} · 평소 ${data.baseline} → 오늘 ${data.mode}`:kind==='cookie'?`오늘의 포춘쿠키 · ${data.cookie}`:kind==='tarot'?`오늘의 타로 · ${data.tarotName} / ${data.tarot}`:`오늘의 행운번호 · ${data.numbers.join(', ')}`;}
async function copyText(text){try{await navigator.clipboard.writeText(text);toast('복사했어요.');}catch{showDialog(`<h2 id="dialogTitle">공유할 문구</h2><label class="field">링크 또는 결과<textarea readonly>${escapeHtml(text)}</textarea></label><p>문구를 선택해서 복사할 수 있어요.</p>`);}}
async function share(kind,data){const text=shareText(kind,data);const url=new URL(location.href);url.hash=kind;try{if(navigator.share){await navigator.share({title:'TODAYLUCK',text,url:url.href});return;}}catch(error){if(error.name==='AbortError')return;}await copyText(`${text}\n${url.href}`);}

async function exportVideo(){
  if(!active?.finished||exporting)return;const source=controller,task=active,status=document.getElementById('exportStatus');if(!source?.canvas||!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast('이 브라우저에서는 영상 저장을 사용할 수 없어요.');return;}
  exporting=true;status.textContent='세로 영상 제작 중…';const button=document.querySelector('[data-action="video"]');button.disabled=true;
  const out=document.createElement('canvas');out.width=720;out.height=1280;const ctx=out.getContext('2d');const stream=out.captureStream(25);const types=['video/mp4;codecs=avc1.42001f','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];const mime=types.find(type=>MediaRecorder.isTypeSupported(type));
  let recorder;try{recorder=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:3500000}:undefined);}catch{stream.getTracks().forEach(t=>t.stop());exporting=false;button.disabled=false;status.textContent='동영상 인코더를 사용할 수 없어요.';return;}
  const chunks=[];recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};const stopped=new Promise(resolve=>recorder.onstop=resolve);
  const backgrounds={draw:'#f8eeeb',frequency:'#eee6f7',cookie:'#ffdf64',tarot:'#141953',numbers:'#eef1fa'};const title=rituals[task.kind].short,videoDuration=Math.max(5.5,source.duration+1.8)*1000;
  source.reset();if(task.kind==='frequency')for(const id of ['animal','zodiac','tarot'])source.select(id);source.run({index:task.index},false);recorder.start(200);const begin=performance.now();
  await new Promise(resolve=>{function paint(now){const elapsed=now-begin;if(active!==task||elapsed>videoDuration){resolve();return;}ctx.fillStyle=backgrounds[task.kind];ctx.fillRect(0,0,720,1280);const light=task.kind==='tarot';ctx.fillStyle=light?'#fff':'#111';ctx.textAlign='center';ctx.font='900 62px Impact, Arial, sans-serif';ctx.fillText('TODAYLUCK',360,105);ctx.font='900 56px Malgun Gothic, sans-serif';ctx.fillText(title,360,198);ctx.fillStyle='#c8f832';ctx.fillRect(245,221,230,7);const canvas=source.canvas;const ratio=Math.min(680/canvas.width,720/canvas.height);const w=canvas.width*ratio,h=canvas.height*ratio;try{ctx.drawImage(canvas,(720-w)/2,260+(720-h)/2,w,h);}catch{}ctx.fillStyle=light?'#fff':'#111';ctx.font='900 35px Malgun Gothic, sans-serif';const result=elapsed>source.duration*1000?shareText(task.kind,task.data):'오늘의 결과가 나오는 중…';
      const lines=[];let line='';for(const char of result){if(ctx.measureText(line+char).width>650){lines.push(line);line=char;}else line+=char;}if(line)lines.push(line);lines.forEach((l,i)=>ctx.fillText(l,360,1065+i*43));ctx.font='700 24px Arial, sans-serif';ctx.fillText(task.data.displayDate,360,1232);requestAnimationFrame(paint);}requestAnimationFrame(paint);});
  recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());if(active!==task){exporting=false;return;}const blob=new Blob(chunks,{type:recorder.mimeType||'video/webm'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`TODAYLUCK_${task.kind}_${task.data.date}.${blob.type.includes('mp4')?'mp4':'webm'}`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);exporting=false;button.disabled=false;status.textContent='영상 다운로드가 준비됐어요.';toast('9:16 영상 저장 완료');
}

document.addEventListener('click',event=>{const button=event.target.closest('button[data-action],button[data-route],button[data-band],button[data-filter]');if(!button)return;
  if(button.dataset.route){go(button.dataset.route);return;}if(button.dataset.band){selectBand(button.dataset.band);return;}if(button.dataset.filter){recordFilter=button.dataset.filter;app.innerHTML=recordsPage();return;}
  switch(button.dataset.action){case 'primary':startRitual();break;case 'replay':replay();break;case 'save':if(active?.finished)save(active.kind,active.data);break;case 'share':if(active?.finished)share(active.kind,active.data);break;case 'video':exportVideo();break;case 'profile-edit':editProfile();break;case 'menu':showMenu();break;case 'close':dialog.close();break;case 'invite':inviteDialog();break;case 'invite-copy':{const url=new URL(location.href);url.hash='friends';copyText(`친구가 생각하는 나는? TODAYLUCK에서 니피셜을 알아봐요!\n${url.href}`);break;}case 'peer-quiz':peerQuiz();break;case 'save-cover':save('draw',daily());app.innerHTML=recordsPage();break;case 'open-draw':go('draw');break;}
});
document.addEventListener('submit',event=>{const form=event.target;if(form.id==='profileForm'){event.preventDefault();const data=new FormData(form);state.profile={mbti:types.includes(data.get('mbti'))?data.get('mbti'):'ENFP',birth:data.get('birth')||'',time:data.get('time')||'',name:data.get('name')||''};persist();dialog.close();toast('기본 정보를 저장했어요.');renderRoute();}else if(form.id==='peerForm'){event.preventDefault();const f=new FormData(form);state.peer=[0,1,2,3].map(i=>f.get(`q${i}`)).join('');persist();dialog.close();go('friends');toast('친구의 성향 응답을 기록했어요.');}else if(form.id==='reportForm'){event.preventDefault();const id=form.dataset.report,data=new FormData(form);if(id==='saju'){state.profile.birth=data.get('birth');state.profile.time=data.get('time');}const value=Array.from(data.values()).filter(Boolean).join(' · ');state.reports[id]={value,date:todayDate()};persist();const result=document.getElementById('reportResult');result.hidden=false;result.innerHTML=`<strong>${reports[id].result}</strong><p>${escapeHtml(value)}</p><p>${reports[id].body}</p>`;toast('도감에 기록했어요.');}});
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
window.addEventListener('hashchange',renderRoute);renderRoute();
