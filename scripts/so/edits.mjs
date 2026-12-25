// 시안 코드에서 진짜 자료를 잇는 자리만 바꿔요. [찾을 글자, 바꿀 글자, 이유]
// 찾을 글자는 시안에 정확히 한 번만 있어야 해요. 이름이 _로 끝나는 새 함수는 live.js에 있어요.

// 시안에서 이미 있는 것으로 치는 이름들
const TAKEN = /window\.TAK=v=>\[[^\]]*\]\.includes\([^;]*;/;

const LOADER_FROM =
  "const o={},C=N||{B:{},K:{}};for(const k of['top','rg','mk0','mk5','cl','stk','ast','stm','lf','moon','star','b'])o[k]=await al(P[k]);o.base=await al(B.map(b=>b.base));o.surf=await al(B.map(b=>b.surf));o.path=B.map(b=>new Path2D(b.path));o.top=o.top.slice(0,8);await Promise.all(Object.entries(C.B).map(async([i,b])=>{[o.base[i],o.surf[i],o.top[i]]=await Promise.all([im(b.base),im(b.surf),im(b.top)]);o.path[i]=new Path2D(b.path)}));o.k={};for(const c in C.K)o.k[c]={rg:await al(C.K[c].rg),moon:await im(C.K[c].moon)};o.k0={rg:o.rg.map(a=>a.map(b=>b[0])),moon:o.moon[0]};I=o};";
// 행성 그림은 그 행성을 처음 그릴 때만 불러와요(시안은 34개를 한꺼번에 불러요).
const LOADER_TO =
  "const o={base:[],surf:[],top:[],path:[],k:{},_:{}},C=N||{B:{},K:{}},PT_={0:['mk0'],3:['star'],4:['cl'],5:['stk','ast','mk5'],6:['stm','lf'],7:['b']},part=k=>o._[k]||=al(P[k]).then(v=>o[k]=v),old=()=>o._.old||=Promise.all([part('rg'),part('moon')]).then(()=>o.k0={rg:o.rg.map(a=>a.map(b=>b[0])),moon:o.moon[0]}),tone=c=>o._['k'+c]||=Promise.all([al(C.K[c]?.rg||[]),im(C.K[c]?.moon)]).then(([rg,moon])=>o.k[c]={rg,moon});" +
  "PLX.need=i=>o._['p'+i]||=(async()=>{const b=i<8?B[i]:C.B[i];if(!b)return;const m=i<8?i:(i-8)%8,[base,surf,top]=await Promise.all([im(b.base),im(b.surf),i<8?al(P.top[i]):im(b.top),i<8?old():tone(i-8>>3),...(PT_[m]||[]).map(part)]);o.surf[i]=surf;o.top[i]=top;o.path[i]=new Path2D(b.path);o.base[i]=base})().catch(()=>{delete o._['p'+i]});I=o};";

// ── 홈과 그 안의 화면들
export const APP = [
  ["FE[n].srcdoc=fill(window.FRS[n])", "FE[n].src='/so/'+n+'.html?v='+parent.SO.v", "끼운 화면은 파일로"],
  [
    "if(w=='c'&&HL?.[se]){const b=atob(HL[se].split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return HC[K]=URL.createObjectURL(new Blob([a],{type:'image/webp'}))}",
    "if(w=='c'&&HL?.[se])return HC[K]=HL[se];",
    "계절 언덕 그림은 파일로",
  ],
  [LOADER_FROM, LOADER_TO, "행성 그림을 필요할 때만"],
  ["if(!I||!I.base[I_])return;", "if(!I)return;if(!I.base[I_]){PLX.need(I_);return}", "행성 그림을 필요할 때만"],
  // 시안이 이 함수를 나중에 감싸도(스타 받기처럼) 그대로 살아 있게, 맨 안쪽만 진짜 자료로 바꿔요
  ["mature=function(){const q=seedQ();if(!q)return;", "mature=function(){return MATURE_();const q=seedQ();", "행성이 태어난 뒤의 자료"],
  ["const copyL=()=>sb()?shareS():toast('링크를 복사했어요','','친구에게 붙여 넣어 주세요');", "let copyL=()=>{};", "보낸 초대장 다시 보내기"],
  ["Q('#isend',r).onclick=()=>sb()?shareS(()=>sent(1)):sent(2)", "Q('#isend',r).onclick=()=>sent(sb()&&parent.navigator.share?1:2)", "초대장 보내기"],
  // 씨앗에 모이는 별의 수 = 그 주에 모인 사진 수(여덟 개까지)
  [
    ":BPH.map(p=>A['ph'+p]),bd=(U.solo?BL.length?2.1+.28*(BL.length-1):1.5:3.3)",
    ":bornPh_(),bd=bornT_(BL.length)",
    "태어나는 장면의 사진",
  ],
  ["N=U.solo?(U.solo==1?Math.min(3,U.ph.length):0):8,ax=", "N=bornN_(),ax=", "모이는 별 수 1"],
  ["SN=()=>U.solo?(U.solo==1?Math.min(3,U.ph.length):0):8,SS=", "SN=()=>bornN_(),SS=", "모이는 별 수 2"],
  [
    "base=U.solo?U.solo==1&&U.ph.length?2.1+.28*(Math.min(3,U.ph.length)-1):1.5:3.3,",
    "base=bornT_(N),",
    "모이는 별의 시간",
  ],
  // 친구 사진은 주제 이름이 아니라 그 주에서 찾아요
  [
    "pvF=t=>{const L=(PV[t]||[]).filter(f=>FL.some(q=>q[0]==f[1]));return L.length||!FL.length?L:(PV[t]||[]).slice(0,1).map(f=>[f[0],FL[0][0],f[2]])}",
    "pvF=c=>(c.fr||[]).filter(f=>FL.some(q=>q[0]==f[1]))",
    "친구 사진 찾기",
  ],
  ["const L=pvF(c.t);U.re[q]=", "const L=pvF(c);U.re[q]=", "친구 사진 찾기 2"],
  ["frP=c=>c.solo?[]:pvF(c.t)", "frP=c=>c.solo?[]:pvF(c)", "친구 사진 찾기 3"],
  [":pvF(c.t),past=q!=U.last", ":pvF(c),past=q!=U.last", "친구 사진 찾기 4"],
  ["c.my=(U.mo[+q.split('_')[0]].c[+q.split('_')[1]].my||=(PM[c.t]||[]).map(([p,t,r])=>({src:A[p],t,r:mkR(r)})))", "c.my=(U.mo[+q.split('_')[0]].c[+q.split('_')[1]].my||=[])", "내 사진 찾기"],
  // 저장하는 곳
  ["o.onclick=()=>{U.nick=cut(i.value.trim());U.nl=nlDay();closeSheet();const b=Q('#s_me b');b.textContent=U.nick;bump(b);nmDraw();toast('닉네임을 바꿨어요')}", "o.onclick=()=>nick_(i.value.trim(),o)", "닉네임 저장"],
  [TAKEN, "", "이미 있는 닉네임은 서버가 답해요"],
  ["const N=8,len=s=>[...s].length,cut=s=>[...s].slice(0,N).join('');", "const N=8,len=len_,cut=s=>cut_(s,N);", "닉네임 글자 세기"],
  ["const N=4,len=s=>[...s].length,cut=s=>[...s].slice(0,N).join('');", "const N=4,len=len_,cut=s=>cut_(s,N);", "아는 이름 글자 세기"],
  [/let KN_=\{[^}]*\};/, "let KN_={};", "친구들이 아는 이름은 받은 자료로"],
  ["q('#s_al').onclick=()=>{ST_.al^=1;swSet(q('#s_al'),!!ST_.al);ex(q('#x_al'),ST_.al)}", "q('#s_al').onclick=()=>alarm_(()=>{ST_.al^=1;swSet(q('#s_al'),!!ST_.al);ex(q('#x_al'),ST_.al)})", "알림 켜고 끄기"],
  ["q('#s_rm').onclick=()=>{ST_.rm^=1;", "q('#s_rm').onclick=()=>{ST_.rm^=1;remind_();", "잊지 않게 알림"],
  ["e.onclick=()=>{ST_.d=+e.dataset.d;", "e.onclick=()=>{ST_.d=+e.dataset.d;remind_();", "알림 요일"],
  ["e.onclick=()=>{ST_.t=+e.dataset.t;", "e.onclick=()=>{ST_.t=+e.dataset.t;remind_();", "알림 시각"],
  ["Q('#hok',r).onclick=()=>{closeSheet();ST_.den=0;alOn()}", "Q('#hok',r).onclick=()=>{closeSheet();alarmBack_()}", "막아 둔 알림을 켜고 왔을 때"],
  ["if(hw)hw.onclick=()=>askPm(alOn)", "if(hw)hw.onclick=()=>alarmAsk_()", "꺼져 있는 알림의 켜기"],
  ["Q('#ay1',r).onclick=()=>{closeSheet();on(.3,()=>askPm(alOn,()=>{ST_.al=0;ST_.no=1}))}", "Q('#ay1',r).onclick=()=>{closeSheet();alarmFirst_()}", "처음 묻는 알림"],
  [/const DOCS=\{[\s\S]*?\}\};let DCF=null;/, "const DOCS={};let DCF=null;", "약관 글은 앱의 것 하나만"],
  ["function docOpen(k){", "function docOpen(k){return parent.PRE_.doc(k);", "약관 열기"],
  ["Q('#vy',r).onclick=()=>{closeSheet();away('login','탈퇴했어요')}", "Q('#vy',r).onclick=()=>{closeSheet();leaveAll_()}", "탈퇴"],
  ["Object.assign(U.wear,W0);closeSheet();", "Object.assign(U.wear,W0);wear_();closeSheet();", "프로필 저장"],
  ["n=='rv'&&w.eval(parent.RVF),n!='up'&&w.eval(parent.LPF),r()", "n=='rv'&&w.eval(parent.RVF),n!='up'&&w.eval(parent.LPF),frame_(n,w),r()", "행성 보기와 내 사진 저장"],
  ["FL.find(f=>f[0]=='보리')||FL[0];$('ev')", "FL.find(f=>f[0]==IVN_)||FL[0];$('ev')", "이미 친구인 사람의 얼굴"],
  // 카카오톡 안에서 열었을 때
  // 새 소식: 보기 자료 대신 받은 자료로(live.js의 news)
  ["const seedL=()=>{const last=U.last,", "const seedL=()=>{return news_();const last=U.last,", "새 소식"],
  ["function seen(){for(const q of NW.L)q.z=0;", "function seen(){newsSeen_();for(const q of NW.L)q.z=0;", "새 소식을 봤을 때"],
  // 튜토리얼을 마친 선물은 다음 주제가 아직 없는 때(wait)에도 줘요
  ["if(view!='home'||FR.cur||busy||U.phase!='up'){if(view=='yard')tgEnd()", "if(view!='home'||FR.cur||busy||U.phase=='ready'){if(view=='yard')tgEnd()", "튜토리얼을 마친 선물"],
  ["Q('#kgo',r).onclick=()=>{closeSheet();U.os='i27';on(.3,()=>nav('inst'))}", "Q('#kgo',r).onclick=()=>{closeSheet();out_()}", "바깥 브라우저로 열기"],
  // 선이 흔들리는 움직임: 필터로 다시 그리지 않고 미리 그려 둔 네 장을 바꿔 끼워요(boil.js)
  [
    "e.style.filter=`url(#${z}${(n+j)%N_})`});for(const e of NOF)if(!now.has(e))e.style.filter='';NOF.clear();now.forEach(e=>NOF.add(e))}};",
    "const B=BOIL,k=z[2],m=n+j;B.n=n;if(BO!=5)return;if(q=='#kp'||q=='#sdi')for(const i of e.querySelectorAll('img'))B.img(i,k,m);else if(e.localName=='img')B.img(e,k,m);else if(e.localName!='canvas')B.bg(e,k,m)});if(PI<0||E.pl.o<.004)BOIL.free()}};",
    "선 흔들림",
  ],
  ["PLX.draw(PX,PI,RD?0:T,{z:w/300});", "BOIL.on=!RD&&BO==5;PLX.draw(PX,PI,RD?0:T,{z:w/300});BOIL.on=false;", "행성의 선 흔들림"],
  ["const im=(i,w,h)=>{const m=z*w,q=m>i.width*.7?0:m>i.width*.34?2:4;", "const im=(i,w,h)=>{const v=BOIL.part(i,w);if(v)return v;const m=z*w,q=m>i.width*.7?0:m>i.width*.34?2:4;", "행성 부품의 선"],
  ["const im=(i,w)=>{const m=z*w,q=m>i.width*.7?0:m>i.width*.34?2:m>i.width*.17?4:8;", "const im=(i,w)=>{const v=BOIL.part(i,w);if(v)return v;const m=z*w,q=m>i.width*.7?0:m>i.width*.34?2:m>i.width*.17?4:8;", "크리스마스 행성 부품의 선"],
];

// ── 사진 올리기
export const UP = [
  [/window\.PHS=\[[^\]]*\];/, "window.PHS=[];", "보기 사진 빼기"],
  ["window.FKB=1;", "", "그린 자판 빼기"],
  ['<div id="root"><div id="hd" class="a">', '<style>#pk,#dm{display:none!important}</style><div id="root"><div id="hd" class="a">', "그린 사진 고르기 창 빼기"],
  [
    "set('pk',{x:R.pk.x,y:R.pk.y+(ph?H*.8:30),o:ph?1:0});go('pk',{y:R.pk.y,o:1},.36,'o');go('dm',{o:1},.24);hot()}",
    "hot();S.pick(P=>{if(view!='pick')return;view=back;set('pk',{o:0});hot();if(!P)return;if(P.bad){if(view=='home')S.up('bad');else say('열 수 없는 사진이에요');return}const p=PHS.push(P.src)-1;at(.02,()=>swp?swap(p):add([p]))})}",
    "진짜 사진 고르기",
  ],
  [
    "at(1.25,()=>{sending=0;if(failNext){failNext=0;fail=1;",
    "S.save({k:'add',src:cut(dr[0].f),t:dr[0].c.trim()},ok=>{sending=0;if(!ok){fail=1;",
    "올리기",
  ],
  [
    "at(.85,()=>{sending=0;q.c=q.c.trim();",
    "S.save({k:'edit',src:pch(q)?cut(q.f):'',t:q.c.trim()},ok=>{sending=0;if(!ok){upd();hot();say('고치지 못했어요');return}q.c=q.c.trim();",
    "고치기",
  ],
  [
    "function askYes(){const w=ask;if(w=='out'){askOff();save(leave);return}const q=dr[cu],id='f'+q.f;busy=1;",
    "function askYes(){const w=ask;if(w=='out'){askOff();save(leave);return}if(busy)return;busy=1;S.save({k:'del'},ok=>{busy=0;ok?askDel():(askOff(),say('지우지 못했어요'))})}function askDel(){const q=dr[cu],id='f'+q.f;busy=1;",
    "사진 지우기",
  ],
  ["const chars=s=>[...s].length;", "const chars=S.len;", "글자 세기"],
  ["if(chars(v)>CAP){v=[...v].slice(0,CAP).join('');ctT=T}", "if(chars(v)>CAP){v=S.cut(v,CAP);ctT=T}", "글자 자르기"],
];

// ── 행성 보기: 친구 사진을 서른 장까지
const N = "window.CN_";
export const RV = [
  [
    `const PH=[{"n": "", "t": ""}, {"n": "", "t": ""}, {"n": "", "t": ""}, {"n": "", "t": ""}, {"n": "", "t": ""}, {"n": "", "t": ""}],PT=`,
    `window.CN_=30;{const c=document.getElementById('c5');let h='';for(let i=6;i<CN_;i++)h+=c.outerHTML.replace(/id="(c|wh|k|ki)5"/g,'id="$1'+i+'"');c.insertAdjacentHTML('afterend',h)}const PH=Array.from({length:CN_},()=>({n:'',t:''})),PT=`,
    "사진 칸 늘리기",
  ],
  ["for(let i=0;i<6;i++)if(!ord.includes(i))", `for(let i=0;i<${N};i++)if(!ord.includes(i))`, "사진 칸 늘리기 2"],
  ["for(let i=o.ph.length;i<6;i++)set('c'+i,{o:0})", `for(let i=o.ph.length;i<${N};i++)set('c'+i,{o:0})`, "사진 칸 늘리기 3"],
  ["style.zIndex=20-d", "style.zIndex=Math.max(1,20-d)", "사진 칸 늘리기 4"],
];

export const MY = [
  ["window.FKB=1;", "", "그린 자판 빼기"],
  ["const chars=s=>[...s].length;", "const chars=S.len;", "글자 세기"],
  ["if(!e.isComposing&&chars(e.target.value)>40)e.target.value=[...e.target.value].slice(0,40).join('')", "if(!e.isComposing&&chars(e.target.value)>40)e.target.value=S.cut(e.target.value,40)", "글자 자르기 1"],
  ["if(chars(t.value)>40)t.value=[...t.value].slice(0,40).join('')", "if(chars(t.value)>40)t.value=S.cut(t.value,40)", "글자 자르기 2"],
  ["a.a=[...v].slice(0,40).join('')", "a.a=S.safe(S.cut(v,40))", "답글 안전하게"],
];

// ── 첫 화면과 초대 화면에 똑같이 있는 자리
export const ENTRY = [
  [TAKEN, "", "이미 있는 닉네임은 서버가 답해요"],
  ["i.type='text';i.value='달토끼'", "i.type='text';i.value=''", "보기 닉네임 빼기"],
  [
    "if((B.classList.contains('out')||window.RET)&&window.PAR)return PAR.sent(0,[]);setTimeout(function(){B.classList.remove('wait');go('kn')},900)",
    "if(window.PAR)PAR.auth(g===1?'google':'kakao')",
    "카카오와 구글 로그인",
  ],
  [
    "if(!nk)return bad('닉네임을 넣어 주세요.',[0]);",
    "if(!nk)return bad('닉네임을 넣어 주세요.',[0]);if(window.PAR&&PAR.len(nk)>8)return bad('닉네임은 8자까지예요.',[0]);",
    "닉네임 글자 수",
  ],
  [
    "<span>만 14세 이상이고 <u>약관</u>에 동의해요</span>",
    `<span>만 14세 이상이고 <u onclick="event.preventDefault();window.PAR&&PAR.doc('terms')">약관</u>에 동의해요</span>`,
    "약관 보기",
  ],
  ["@media(prefers-reduced-motion:no-preference){.lb{filter:url(#lb0)}.ls{filter:url(#ls0)}}", "", "선 흔들림의 처음 필터 빼기"],
  [
    "e.style.filter='url(#'+(e.classList.contains('lb')?'lb':'ls')+(n+(e.classList.contains('lb')?0:j))%4+')'",
    "var b=e.classList.contains('lb');BOIL.svg(e,b?'b':'s',b?n:n+j)",
    "선 흔들림",
  ],
];
export const LOGIN = [
  ["putV(['moon@example.com','sowooju7','달토끼']);", "", "보기 값 빼기"],
  // 5초 테스트에서 "일기 쓰는 앱인가?"라는 답을 듣고 바꿨어요(12/25 금). 시안의 문구도 바꾸면 이 두 줄은 지워요
  ['<span class="l l1">매주 한 주제로 사진 한 장</span>', '<span class="l l1">친구들과 한 주에 사진 한 장</span>', "첫 화면 첫 줄"],
  ['<span class="l l2">우리의 작은 우주를 만들어요</span>', '<span class="l l2">일요일 밤에 다 같이 열어 봐요</span>', "첫 화면 둘째 줄"],
  // 별이 날아와 닿으면 카카오와 구글 버튼이 같은 때 같은 모양으로 펼쳐져요(12/26 토). 시안에도 넣으면 아래 "두 버튼 같이" 아홉 줄은 지워요
  [
    "y1=c.offsetTop+c.offsetParent.getBoundingClientRect().top+31,",
    "g_=q('.b .gg'),y1=c.offsetTop+c.offsetParent.getBoundingClientRect().top+(g_?g_.offsetTop-6:31),",
    "두 버튼 같이: 별이 두 버튼 사이에 닿아요",
  ],
  ["--a:-90deg;--l:64px;--k:0s", "--a:-90deg;--l:112px;--k:0s", "두 버튼 같이: 반짝이 1"],
  ["--a:-128deg;--l:92px;--k:0.042s", "--a:-120deg;--l:130px;--k:0.042s", "두 버튼 같이: 반짝이 2"],
  ["--a:-52deg;--l:92px;--k:0.042s", "--a:-60deg;--l:130px;--k:0.042s", "두 버튼 같이: 반짝이 3"],
  ["--a:-160deg;--l:120px;--k:0.07s", "--a:-157deg;--l:184px;--k:0.07s", "두 버튼 같이: 반짝이 4"],
  ["--a:-20deg;--l:120px;--k:0.07s", "--a:-23deg;--l:184px;--k:0.07s", "두 버튼 같이: 반짝이 5"],
  ["--a:-108deg;--l:46px;--k:0.056s", "--a:119deg;--l:116px;--k:0.056s", "두 버튼 같이: 반짝이 6"],
  ["--a:-72deg;--l:46px;--k:0.056s", "--a:61deg;--l:116px;--k:0.056s", "두 버튼 같이: 반짝이 7"],
  [
    /<\/style>(?=(?:(?!<\/style>)[\s\S])*<body)/,
    "body:not(.skip):not(.iv) .b .cb{transform-origin:50% 72px}body:not(.skip):not(.iv) .b .gg{transform-origin:50% -4px;animation:grow .7s 1.29s cubic-bezier(.2,.8,.2,1) backwards}body:not(.skip):not(.iv) .b .kk,body:not(.skip):not(.iv) .b .gg .g,body:not(.skip):not(.iv) .b .gg b{animation:fade .308s 1.57s backwards}@media(prefers-reduced-motion:reduce){.b .gg.gg,.b .kk.kk,.b .gg .g.g,.b .gg b{animation:none!important}}</style>",
    "두 버튼 같이: 같은 때 같은 움직임",
  ],
];
export const INV = [
  ["putV(['moon@example.com','sowooju7','보리']);", "if(PAR&&PAR.by)document.querySelector('.nm').textContent=PAR.by+' 님이';", "보낸 사람"],
];
// 튜토리얼의 보기 친구는 시안이 따로 둔 표(P3.whoT)를 봐서, 진짜 친구와 닉네임이 같아도 섞이지 않아요
export const TUT = [];
