// 홈의 작은 휴대폰(바탕화면에 넣기): 카카오톡에서 인터넷 앱으로 옮겨 다시 로그인해도 보이고, 넣거나 미루면 다시 뜨지 않아요(12/25 금)
import { chrome, sheet } from "./cdp.mjs";
const C = await chrome(process.env.SLOT || "1"), L = [], PC = !!process.env.SO_PC, U = "http://localhost:3000/dev/so?s=home&k=";
const IPH = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0 Mobile/15E148 Safari/604.1", KKO = IPH.replace("CriOS/143.0 ", "") + " KAKAOTALK 25.11.0";
const see = async (p) => JSON.parse(await p.app("JSON.stringify([!!U.inst,E.ib.o>.9])")).join();
const say = (n, a, b) => console.log(a === b ? "좋음" : "!!", n, a);
const on = PC ? "true,false" : "true,true", off = "false,false";
const open = async (k, o = {}) => { const p = await C.open(U + k, { ua: IPH, ...o, pre: "localStorage.so_al=1;" + (o.pre || "") }); await p.wait(3300); await p.tw(2); return p; };
const shot = async (p) => { const n = "ih" + L.length; await p.shot(n); L.push(n); };
{
  const p = await open("done"); say("사진을 올린 사람이 새 브라우저로 들어옴", await see(p), on); await shot(p);
  await p.app("nav('inst')"); await p.tw(2); await p.app("instDone(0)"); await p.tw(2);
  say("미룬 뒤", await see(p), off); await p.S("Page.navigate", { url: U + "done" }); await p.wait(3300); await p.tw(2); say("미룬 뒤 다시 열었을 때", await see(p), off);
}
{
  const p = await open("done&add=1", { pre: "if(!sessionStorage.x){sessionStorage.x=1;localStorage.so_in=1}" }); say("전에 미뤘지만 카카오톡에서 다시 넘어옴", await see(p), on);
}
say("아직 올리지 않은 사람", await see(await open("up")), off);
{
  const p = await open("up&add=1"); say("카카오톡의 '기본 브라우저로 열기'로 옴", await see(p), on); say("주소에 남지 않음", await p.ev("location.search"), "");
}
{
  const p = await open("done", { ua: KKO }); say("카카오톡 안", await see(p), on);
  await p.ev("PRE_.outside=(u)=>window.WENT=u"); await p.app("kko()"); await p.tw(1); await shot(p); await p.app("Q('#kgo').click()"); await p.tw(1); say("넘겨주는 주소", await p.ev("window.WENT"), "/home?add=1");
}
say("바탕화면에서 연 앱", await see(await open("done", { pre: "Object.defineProperty(navigator,'standalone',{get:()=>true});" })), off);
await sheet(L, "inh", 300); C.close();
