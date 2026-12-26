// 관리자 페이지를 크롬으로 눌러 봐요. fake.mjs와 앱(3417번)을 켠 채로 돌려요
// 쓰는 법: node scripts/admin/test/화면.mjs pc|phone|폭   찍은 그림: 임시 폴더의 so-test/shot/ad-…
import { chrome } from "../../so/test/cdp.mjs";
import { APP, C, cookie, P, peek, U } from "./who.mjs";
const pc = process.argv[2] !== "phone", [w, h] = pc ? [1440, 900] : [390, 844], T = pc ? "pc" : "ph";
let bad = 0;
const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(`${yes ? "ok" : "!!"}  ${name}${yes ? "" : "  " + JSON.stringify(more)}`); };
// 지어낸 접속 기록: 12월 24일과 25일에 두 번, 그보다 앞서 700번. 첫 줄은 관리자로 적은 것
await peek("alter table private.admin_log disable trigger user"); await peek("truncate private.admin_log"); await peek("alter table private.admin_log enable trigger user");
const LG = "insert into private.admin_log(at,admin_id,ip,act,kind,user_id,item_id)";
await peek(`${LG} values('2026-12-20 09:00+09',null,null,'admin_on',null,'${U(8)}',null)`);
await peek(`${LG} select '2026-12-20 10:00+09'::timestamptz+g*interval '1 hour','${U(8)}','203.0.113.'||g%9,'home',null,null,null from generate_series(1,70) g`);
await peek(`${LG} select '2026-12-24 09:00+09'::timestamptz+g*interval '1 second','${U(8)}','2001:db8:85a3:1111:2222:8a2e:370:7334','file',null,p.user_id,p.id from generate_series(1,63) g, photos p`);
await peek(`${LG} values('2026-12-25 10:00+09','${U(8)}','203.0.113.7','home',null,null,null),('2026-12-25 10:02+09','${U(8)}','203.0.113.7','user',null,'${U(1)}',null),('2026-12-25 10:03+09','${U(8)}','203.0.113.7','user',null,'${U(1)}',null),('2026-12-25 10:04+09','${U(8)}','203.0.113.7','leave',null,'${U(77)}',null)`);
const c = await chrome("ad" + T);
const p = await c.open("about:blank", { w, h, touch: !pc, dpr: 2 });
const [name, value] = cookie(8);
await p.S("Network.setCookie", { name, value, url: APP });
await p.S("Page.navigate", { url: APP + "/admin" });
await p.until("document.querySelector('#ls .tr[data-id]')");
await p.ev("document.fonts.ready.then(()=>1)");
const tx = (q) => p.ev(`document.querySelector(${JSON.stringify(q)})?.innerText`);
const press = async (q, t) => {
  const b = await p.until(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(q)})].filter(e=>e.getClientRects().length&&(${JSON.stringify(t ?? "")}===''||e.innerText.includes(${JSON.stringify(t ?? "")})))[0];if(!e||e.disabled)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))]})()`);
  if (!b[2]) ok(`${q} ${t ?? ""}: 다른 것에 가려져 눌리지 않음`, false);
  await p.tap(b[0], b[1]);
  await p.wait(60);
};
const pics = () => p.until("[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.top<innerHeight&&r.bottom>0}).every(i=>i.complete)", 9000);
const shot = async (n) => { await pics(); await p.wait(260); await p.shot(`ad-${T}-${n}`); };
// 넘치거나 겹치는 것
const over = async (n) => { const o = await p.ev("(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('가로 넘침');for(const e of document.querySelectorAll('h1,h2,.btn,.kv,.kv b,.cp,.cp em,.mn,.pb,.pf,.wk,.gt,.gt p,.mp,.mp p,.pw,.pw em,.ct,.bg,.sg button,dialog,.nt,.go')){if(!e.getClientRects().length||e.querySelector('button[data-mail]')&&e.matches('.kv,.kv b')||e.querySelector(':scope>.mo'))continue;if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline')o.push(e.tagName+'.'+e.className+' '+e.scrollWidth+'>'+e.clientWidth+' '+e.innerText.slice(0,24));const r=e.getBoundingClientRect();if(r.right>innerWidth+1||r.left<-1)o.push('밖:'+e.className+':'+e.innerText.slice(0,24))}return o.join(' / ')})()"); ok(`${n}: 넘치는 것 없음`, !o, o); };

if (process.argv[2] === "폭") {
  for (const W of [320, 360, 430, 768, 1024, 1080, 1200, 1280, 1920]) {
    await p.S("Emulation.setDeviceMetricsOverride", { width: W, height: W < 500 ? 700 : 800, deviceScaleFactor: 1, mobile: W < 1080 });
    for (const [n, q, s] of [["유저", "#u", "#ls .tr[data-id]"], ["긴 이름", "#u/" + U(6), "#pane .mp"], ["사진", "#p", "#ls .ce"], ["사진 한 장", "#p/" + P(0), "#pane .gt"], ["접속 기록", "#l", "#ls .lo[data-id]"], ["긴 주소", "#l/" + (await peek("select max(id) i from private.admin_log where act='file'"))[0].i, "#pane .lg"]]) {
      await p.ev(`history.pushState({d:1},"",${JSON.stringify(q)});dispatchEvent(new PopStateEvent("popstate"))`);
      await p.until(`document.querySelector(${JSON.stringify(s)})`); await p.wait(60);
      await over(`${W} ${n}`); await pics(); await p.shot(`ad-w${W}-${n}`);
    }
    await p.ev('history.pushState({d:1},"","#u");dispatchEvent(new PopStateEvent("popstate"))'); await p.until("document.querySelector('#ls .tr[data-id]')");
    const cut = await p.ev("[...document.querySelectorAll('#ls .tr')].filter(e=>e.getClientRects().length).flatMap(e=>{const k=[...e.children].filter(x=>x.getClientRects().length),t=e.querySelector('.n p');return[t&&t.scrollWidth>t.clientWidth?'이름 잘림 '+t.innerText.slice(0,9):'',...k.map((x,i)=>i&&k[i-1].getBoundingClientRect().right>x.getBoundingClientRect().left+1||x.getBoundingClientRect().right>e.getBoundingClientRect().right?'겹침 '+x.innerText.slice(0,9):'')]}).filter(Boolean).join(' / ')");
    ok(`${W} 유저 칸이 겹치거나 이름이 잘리지 않음`, !cut, cut);
    await p.ev('history.pushState({d:1},"","#p");dispatchEvent(new PopStateEvent("popstate"))'); await p.until("document.querySelector('#ls .ce')");
    const y = await p.ev("(()=>{const r=[...document.querySelectorAll('#ls section:first-child .ce')].map(e=>[e.offsetTop,e.querySelector('.ph').getBoundingClientRect().top-e.getBoundingClientRect().top]);return r.every(x=>x[1]===0)})()");
    ok(`${W} 사진 윗선이 나란함`, y);
  }
  console.log(bad ? `${bad}개가 걸렸어요.` : "모두 통과했어요.");
  c.close();
  await new Promise(() => {});
}

/* 유저 */
ok("유저 열 명", (await p.ev("document.querySelectorAll('#ls .tr[data-id]').length")) === 10);
await over("유저 목록"); await shot("1유저");
await press("#ls .tr", "보리차");
await p.until("document.querySelector('#pane')?.innerText.includes('민서')");
const who = await tx("#pane");
ok("보리차: 아는 이름, 로그인, 들어온 날, 스타", ["민서", "카카오", "2026년 12월 18일(금)", "600"].every((t) => who.includes(t)), who);
ok("보리차: 올린 사진의 주차", ["2027년 1월 1주차", "크리스마스 풍경", "공개 전", "2026년 12월 3주차", "겨울 산책"].every((t) => who.includes(t)), who);
ok("이메일은 누르기 전에 안 보임", !who.includes("@") && who.includes("보기"));
await press("[data-mail]");
ok("이메일 보기", await p.until("document.querySelector('#pane').innerText.includes('u0@example.com')"));
await over("보리차"); await shot("2보리차");
await press(".go", "친구에게 남긴"); await p.until("document.querySelector('#pane h2')?.innerText.includes('남긴 글')");
const said = await tx("#pane");
ok("남긴 글: 글, 이모지만, 답글", ["눈사람 님의 사진", "파도 소리가 들리는 것 같아", "콩떡 님의 사진", "눈사람 님에게 답글", "다음에 같이 가자"].every((t) => said.includes(t)), said);
await over("남긴 글"); await shot("3남긴글");
await press(pc ? ".back" : ".bk button"); await p.wait(120);
await press(".go", "친구\n"); ok("친구 네 명", (await p.ev("document.querySelectorAll('#pane .mp').length")) === 4, await tx("#pane"));
await over("친구"); await shot("4친구");
await press(pc ? ".back" : ".bk button"); await p.wait(120);
ok("뒤로: 보리차로 돌아옴", (await tx("#pane .who h2")) === "보리차");
if (!pc) { await press(".bk button"); await p.wait(120); ok("뒤로: 목록으로 돌아옴", !(await p.ev("document.body.classList.contains('det')"))); }
// 찾기
await p.ev("(()=>{const q=document.querySelector('#q');q.focus();q.value='여 름';q.dispatchEvent(new Event('input',{bubbles:true}))})()");
ok("찾기: 띄어쓰기와 상관없이", (await p.ev("document.querySelectorAll('#ls .tr[data-id]').length")) === 1);
ok("찾기: 글자를 쓰는 동안 칸을 잃지 않음", (await p.ev("document.activeElement.id")) === "q");
await p.ev("(()=>{const q=document.querySelector('#q');q.value='없는사람';q.dispatchEvent(new Event('input',{bubbles:true}))})()");
ok("찾기: 없을 때", (await tx("#ls")).includes("찾는 닉네임이 없어요.")); await shot("5찾기없음");
await p.ev("(()=>{const q=document.querySelector('#q');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))})()");
await press("#ls .tr", "가나다라"); await press("[data-mail]"); await p.until("document.querySelector('#pane').innerText.includes('averyvery')"); await over("긴 이름과 이메일"); await shot("6긴이름");
if (!pc) { await press(".bk button"); await p.wait(100); }
await press("#ls .tr", "닉네임 정하기 전"); await p.wait(200); ok("닉네임 정하기 전: 필요한 것만", !(await tx("#pane")).includes("스타"), await tx("#pane"));
if (!pc) { await press(".bk button"); await p.wait(100); }

/* 사진 */
await press("[data-tab=p]", "사진");
const L = await tx("#ls");
ok("사진: 주차별로 묶임", ["2027년 1월 1주차", "크리스마스 풍경", "1월 3일(일) 밤 9시에 공개돼요", "2026년 12월 3주차", "12월 20일(일) 밤 9시에 공개됐어요"].every((t) => L.includes(t)), L);
ok("사진: 쓴 글이 글자 그대로", L.includes('"><b>굵게</b>&amp;') && L.includes("<s>앗</s>"));
await pics(); ok("사진: 파일이 없으면 글로", await p.until("document.querySelectorAll('.ph.x').length>0"));
await over("사진"); await shot("7사진");
await press("#ls .ce", "강가 불빛"); await p.until("document.querySelector('#pane').innerText.includes('나도 갈래')");
const one = await tx("#pane");
ok("사진 한 장: 주차, 올린 때, 받은 글과 답글", ["2026년 12월 3주차", "겨울 산책", "12월 19일(토) 16:20에 올림", "강가 불빛이 트리 같았어", "눈사람", "다음에 같이 가자", '<img src=x onerror="window.HACK=1">'].every((t) => one.includes(t)), one);
await over("사진 한 장"); await shot("8한장");
// 가리기
const type = (t) => p.S("Input.insertText", { text: t });
await press("#pane .btn", "가리기"); await p.until("document.querySelector('#dlg').open");
ok("가리기: 이유를 쓰기 전에는 못 누름", await p.ev("document.querySelector('#why .btn:last-child').disabled"));
ok("가리기: 이유 칸에 바로 쓸 수 있음", (await p.ev("document.activeElement.id")) === "r");
await type("다른 사람의 얼굴이 허락 없이 나왔어요."); await p.wait(60); await over("가리기 창"); await shot("9가리기");
await peek("alter table notices rename to notices_");
await press("#why .btn", "가리기"); await p.until("document.querySelector('#toast.on')"); await p.wait(250);
ok("가리기가 안 될 때: 창 위로 알려 주고 쓴 것은 그대로", (await tx("#toast")).includes("하지 못했어요") && (await p.ev("(()=>{const r=document.querySelector('#toast').getBoundingClientRect();return document.querySelector('#toast').matches(':popover-open')&&r.bottom<innerHeight&&document.querySelector('#r').value.length>5&&!document.querySelector('#why .btn:last-child').disabled})()"))); await shot("9안될때");
await peek("alter table notices_ rename to notices");
const pre = await p.ev("document.querySelector('#nw').innerText.split('\\n')");
await press("#why .btn", "가리기"); await p.until("!document.querySelector('#dlg').open");
await p.until("document.querySelector('#toast.on')"); ok("가리기: 알려 줌", (await tx("#toast")) === "가렸어요. 보리차 님에게 앱에서 알렸어요.", await tx("#toast"));
const [nt] = await peek(`select title,body from notices where user_id='${U(0)}' order by id desc limit 1`);
ok("가리기: 미리 본 알림과 실제로 간 알림이 같음", nt.title === pre[0] && nt.body === pre.slice(1).join(" "), [pre, nt]);
ok("가리기: 서버에 적힘", (await peek(`select hidden_at is not null h from photos where id='${P(0)}'`))[0].h);
ok("가리기: 화면에 언제까지인지", (await tx("#pane .hn"))?.includes("에 저절로 다시 보여요.")); await shot("10가린뒤");
if (!pc) { await press(".bk button"); await p.wait(120); }
await press("[data-hid='1']"); ok("가린 것만 보기", (await p.ev("document.querySelectorAll('#ls .ce').length")) === 2); await over("가린 것"); await shot("11가린것");
await press("#ls .ce", "강가 불빛"); await press("#pane .btn", "다시 보이게"); await p.until("document.querySelector('#toast').innerText.includes('다시 보이게')");
ok("다시 보이게: 서버에 적힘", (await peek(`select hidden_at is null h from photos where id='${P(0)}'`))[0].h);
if (!pc && (await p.ev("document.body.classList.contains('det')"))) { await press(".bk button"); await p.wait(120); }
await press("[data-hid='']");
// 글 가리기와 지우기
await press("#ls .ce", "강가 불빛"); await p.until("document.querySelector('#pane').innerText.includes('나도 갈래')");
await press("[aria-label='눈사람 님의 글 더보기']"); await p.until("document.querySelector('#dlg').open"); await over("글 창"); await shot("12글");
await press("#dlg .btn", "가리기"); await type("놀리는 글이에요."); await press("#why .btn", "가리기"); await p.until("!document.querySelector('#dlg').open");
ok("글 가리기", (await peek(`select hidden_at is not null h from comments where id='${C(0)}'`))[0].h && (await tx("#pane .gt")).includes("가림"), await tx("#pane .gt"));
await press("[aria-label='보리차 님의 글 더보기']"); await press("#dlg .btn", "지우기"); await type("약관에 어긋나요."); await shot("13답글지우기"); await press("#why .btn", "지우기"); await p.until("!document.querySelector('#dlg').open");
ok("답글 지우기", (await peek("select count(*)::int n from replies"))[0].n === 0 && !(await tx("#pane")).includes("다음에 같이"));
// 사진 지우기
if (!pc) { await press(".bk button"); await p.wait(120); }
await press("#ls .ce", "안개 낀"); await press("#pane .btn", "지우기"); await type("약관에 어긋나요."); await press("#why .btn", "지우기"); await p.until("!document.querySelector('#dlg').open");
ok("사진 지우기: 표와 파일 모두", (await peek(`select (select count(*) from photos where id='${P(3)}')+(select count(*) from storage.objects where name like '%${P(3)}%') n`))[0].n === 0 && !(await tx("#ls")).includes("안개 낀"));
ok("사진 지우기: 받은 스타는 그대로", (await peek(`select sum(amount)::int n from star_ledger where user_id='${U(3)}'`))[0].n >= 100);
// 주차 고르기
await p.ev("(()=>{const s=document.querySelector('#w');s.value=s.options[2].value;s.dispatchEvent(new Event('input',{bubbles:true}))})()");
ok("주차 고르기", (await p.ev("document.querySelectorAll('#ls section').length")) === 1 && (await tx("#ls h2")) === "2026년 12월 3주차", await tx("#ls")); await shot("14주차");
await p.ev("(()=>{const s=document.querySelector('#w');s.value='';s.dispatchEvent(new Event('input',{bubbles:true}))})()");
// 계정 지우기
await press("[data-tab=u]"); await press("#ls .tr", "가나다라"); await press("#pane .btn", "계정 지우기"); await p.until("document.querySelector('#dlg').open"); await over("계정 창"); await shot("15계정");
await press("#dlg .btn", "닫기"); ok("계정: 닫으면 그대로", (await peek(`select count(*)::int n from auth.users where id='${U(6)}'`))[0].n === 1);
await press("#pane .btn", "계정 지우기"); await press("#lv"); await p.until("document.querySelector('#toast').innerText.includes('계정을 지웠어요')");
ok("계정 지우기: 사진과 파일까지", (await peek(`select (select count(*) from auth.users where id='${U(6)}')+(select count(*) from photos where user_id='${U(6)}')+(select count(*) from storage.objects where name like '${U(6)}%') n`))[0].n === 0);
ok("계정 지우기: 목록에서 빠짐", (await p.ev("document.querySelectorAll('#ls .tr[data-id]').length")) === 9);
await press("#ls .tr", "철호"); await p.wait(150); ok("내 계정에는 지우기 버튼이 없음", !(await tx("#pane")).includes("계정 지우기"));
/* 접속 기록 */
if (!pc) { await press(".bk button"); await p.wait(120); }
await press("[data-tab=l]"); await p.until("document.querySelectorAll('#ls .lo[data-id]').length>1");
const G = await tx("#ls");
ok("접속 기록: 들어온 때마다 한 줄", G.includes("12월 25일(금) 10:00") && G.includes("12월 24일(목) 09:00") && !G.includes("12월 20일"), G);
await over("접속 기록"); await shot("16기록");
await press("#ls .lo", "12월 25일(금) 10:00"); await p.until("document.querySelector('#pane .lg')");
const V = await tx("#pane");
ok("접속 기록 한 번: 누가, 어디서, 무엇을", ["2026년 12월 25일(금) 10:00", "철호", "203.0.113.7", "유저와 사진 목록을 봤어요", "눈사람 님의 정보를 봤어요", "탈퇴한 사람의 계정을 지웠어요"].every((t) => V.includes(t)) && V.split("눈사람 님의 정보").length === 2, V);
await over("접속 기록 한 번"); await shot("17기록한번");
if (!pc) { await press(".bk button"); await p.wait(120); }
const y0 = await p.ev("document.querySelectorAll('#ls .lo[data-id]').length");
await press("[data-older]"); await p.until(`document.querySelectorAll('#ls .lo[data-id]').length>${y0}`);
const G2 = await tx("#ls");
ok("접속 기록: 더 보기로 처음까지", G2.includes("12월 20일(일) 09:00") && G2.includes("SQL Editor") && !(await p.ev("!!document.querySelector('[data-older]')")), G2.slice(-200));
await p.ev("document.querySelector('#ls').scrollTop=1e6"); await press("#ls .lo", "12월 20일(일) 09:00"); await p.wait(80); ok("접속 기록: 관리자로 적은 것", (await tx("#pane")).includes("철호 님을 관리자로 적었어요"), await tx("#pane"));
if (!pc) { await press(".bk button"); await p.wait(120); }
await p.ev("document.querySelector('#ls').scrollTop=0"); await press("#ls .lo:not(.h)"); await p.until("document.querySelector('#pane .lg')"); const NOW = await tx("#pane");
ok("접속 기록: 지금 한 일이 다 있음", ["보리차 님의 이메일을 봤어요", "보리차 님의 사진을 가렸어요", "보리차 님의 사진을 다시 보이게 했어요", "눈사람 님의 글을 가렸어요", "보리차 님의 답글을 지웠어요", "콩떡 님의 사진을 지웠어요", "탈퇴한 사람의 계정을 지웠어요", "접속 기록을 봤어요", "장을 열었어요"].every((t) => NOW.includes(t)), NOW);
await over("지금 한 일"); await shot("18지금");
ok("글에 섞은 코드가 움직이지 않음", (await p.ev("typeof window.HACK")) === "undefined");
const log = p.log.filter((l) => !/admin\/photo\/.*110/.test(l) && !(/HTTP 404/.test(l) && l.includes(P(10))));
ok("오류 없음", !log.length, log);
if (pc) {
  await press(".side button", "로그아웃"); await p.until("location.pathname==='/'");
  const left = (await p.S("Network.getCookies", { urls: [APP] })).cookies.filter((k) => /auth-token/.test(k.name) && k.value);
  ok("로그아웃: 로그인이 지워지고 첫 화면으로", !left.length, left.map((k) => k.name));
}
console.log(bad ? `${bad}개가 걸렸어요.` : "모두 통과했어요.");
c.close();
