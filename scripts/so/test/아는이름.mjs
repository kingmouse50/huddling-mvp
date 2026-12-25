// 친구들이 아는 이름과 이름 바꾸기 2주 제한. name: 이름을 정할 때, set: 설정에서
import{flow}from"./flow.mjs";
const nm=process.argv[2]=="name",ck=(n,v,x="")=>console.log(v?"ok":"!!",n,v?"":x);
await flow(nm?"kn":"ks",nm?"s=name&k=first":"s=home&k=up",nm?{}:{pre:"localStorage.so_al=1"},async p=>{
 if(nm){
  const X=q=>p.ev(`(()=>{const f=[...document.querySelectorAll('iframe')].find(f=>f.src.includes('/so/login.html'));if(!f)return 'none';const w=f.contentWindow,d=w.document;return (${q})})()`);
  const put=(k,v)=>X(`(()=>{const i=d.querySelectorAll('input')[${k}];i.focus();i.value='${v}';i.dispatchEvent(new w.Event('input',{bubbles:true}));return i.value})()`);
  await p.wait(2600);await p.snap();ck("둘째 칸이 보임",await X("w.getComputedStyle(d.querySelector('.fd2')).visibility+d.querySelector('.fd2 span').textContent+d.querySelector('.fd2 input').type")=="visible친구들이 아는 이름 (안 적어도 돼요)text");
  await put(0,"별이 총총");ck("네 자까지",await put(1,"가나다라마")=="가나다라");await X("d.querySelectorAll('input')[3].click()");
  await p.ev("window.BAD='start',window.BADE='bad_known_name'");await X("d.querySelector('.cb').click()");await p.wait(900);await p.snap();
  ck("못 쓰는 이름은 그 칸 아래에",await X("d.querySelector('.er').textContent+[...d.querySelectorAll('.fd')].findIndex(e=>e.classList.contains('bad'))")=="이 이름은 쓸 수 없어요.1",await X("d.querySelector('.er').textContent"));
  await p.ev("window.BAD=0");await put(1,"지연");await X("d.querySelector('.cb').click()");await p.wait(1500);
  const l=JSON.parse(await p.log_()).filter(q=>q[0]=="start").at(-1)[1];ck("서버로 보냄",l.nick=="별이 총총"&&l.known=="지연"&&l.over14===true,JSON.stringify(l));
  await p.wait(3500);ck("홈까지",await p.app("U.kn+'|'+U.nick")=="지연|별이 총총",await p.app("U.kn+'|'+U.nick"));return}
 await p.ready();await p.tw(3.5);const A=q=>p.app(q),row=()=>A("Q('#nmr').innerText.replace(/\\s+/g,' ')"),last=async()=>JSON.parse(await p.log_()).at(-1);
 await A("nav('fr')");await p.tw(1.5);await p.snap();ck("친구 목록",await A("[...document.querySelectorAll('.fc[data-n]')].map(e=>e.dataset.n+':'+(e.querySelector('.kn_')?.textContent||'')).join()")=="보리:민서,여름비:");
 await A("nav('set')");await p.tw(1.5);ck("보기로 넣은 이름이 안 섞임",(await row()).includes("아직 적지 않았어요")&&await A("KN('밤톨')")=="");
 const save=async(v,b="#s_kn")=>{await A(`Q('${b}').click()`);await p.tw(1);await A(`(()=>{const i=Q('#kni');i.value='${v}';i.oninput({});Q('#kno').click()})()`);await p.wait(500);await p.tw(1.6)};
 await save("지연");ck("처음 적기",JSON.stringify(await last())=='["known",{"v":"지연"}]'&&(await row()).includes("지연")&&await A("!!Q('#s_kn')"),JSON.stringify(await last())+await row());await p.snap();
 await save("지우");ck("바꾸면 잠김",/지우 \d+\/\d+\([일월화수목금토]\)부터 바꿀 수 있어요/.test(await row())&&await A("!Q('#s_kn')&&!!Q('#s_kx')"),await row());await p.snap();
 await A("Q('#s_kx').click()");await p.tw(1);await p.snap();await A("Q('#ky').click()");await p.wait(500);await p.tw(1.6);ck("지우기",JSON.stringify(await last())=='["known",{"v":""}]'&&/부터 적을 수 있어요/.test(await row()),await row());
 await A("Q('#s_nk').click()");await p.tw(1);await A("nick_('솜사탕',Q('#nko'))");await p.wait(500);await p.tw(1.6);ck("닉네임도 잠김",await A("!Q('#s_nk')&&U.nick=='솜사탕'&&!!U.nl"),await row());await p.snap();
 // 다른 휴대폰에서 먼저 바꾼 때: 아직이라고 알리고, 서버가 아는 이름과 날짜로 맞춰요
 await A("(U.nl='',U.kl='',U.kn='민서',nmDraw(),0)");await p.ev("window.BAD='known',window.BADE='wait'");await save("도윤");ck("다른 휴대폰에서 먼저 바꿨을 때",await A("!SH&&U.nick=='솜사탕'&&U.kn==''&&U.nl=='1/8(금)'&&U.kl=='1/8(금)'"),await A("JSON.stringify([U.nick,U.kn,U.nl,U.kl])"));await p.snap();await p.ev("window.BAD=0");
});
