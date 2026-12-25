// 카카오톡에서 초대장을 열면 로그인하기 전에 휴대폰의 인터넷 앱으로 넘어가요. 그래야 로그인을 한 번만 해요(12/25 금, decisions 72번)
import { chrome } from "./cdp.mjs";
const C = await chrome(process.env.SLOT || "1"), U = "http://localhost:3000/dev/so?s=out";
const IPH = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 25.11.0", AND = "Mozilla/5.0 (Linux; Android 15; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0 Mobile Safari/537.36;KAKAOTALK 2511000";
const say = (n, a, b) => console.log(JSON.stringify(a) === JSON.stringify(b) ? "좋음" : "!!", n, JSON.stringify(a));
const EXT = "kakaotalk://web/openExternal?url=";
// 어디로 가려고 했는지 적어 두고, 진짜 로그인 주소로는 나가지 않게 막아요
const open = async (q, ua) => {
  const p = await C.open("about:blank", { ua });
  p.go = [];
  C.on((m) => m.sessionId === p.sid && m.method === "Page.frameRequestedNavigation" && !m.params.url.includes("/so/") && p.go.push(m.params.url.startsWith(EXT) ? "밖 " + decodeURIComponent(m.params.url.slice(EXT.length)).replace("http://localhost:3000", "") : m.params.url.replace("http://localhost:3000", "")));
  await p.S("Network.setBlockedURLs", { urls: ["*/auth/start*"] });
  await p.S("Page.navigate", { url: U + q });
  await p.until("[...document.querySelectorAll('#dev>iframe')].some(f=>/so\\/(login|inv)\\.html/.test(f.src)&&f.contentWindow.go)");
  await p.wait(2200);
  return p;
};
const press = async (p, i) => { await p.ev(`PRE_.auth('${i}')`); await p.wait(2200); };
for (const [n, ua] of [["아이폰", IPH], ["갤럭시", AND]]) {
  const p = await open("&i=ok", ua);
  say(n + " 카카오톡에서 초대장을 열면 바로 넘김", p.go, ["밖 /dev/so"]);
  p.go.length = 0; await press(p, "kakao");
  say(n + " 안 넘어가서 카카오를 누르면 한 번 더 넘기고, 그래도 안 되면 그 안에서 로그인", p.go, ["밖 /auth/start?p=kakao&next=/invite/ABC123", "/auth/start?p=kakao&next=/invite/ABC123"]);
}
{
  const p = await open("", IPH); p.go.length = 0; await press(p, "google");
  say("구글은 밖에서만", p.go, ["밖 /auth/start?p=google"]);
}
{
  const p = await open("&i=ok", IPH); p.go.length = 0;
  await p.ev("setTimeout(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))},300)");
  await press(p, "kakao"); say("넘어갔으면 카카오톡 안에서는 로그인하지 않음", p.go, ["밖 /auth/start?p=kakao&next=/invite/ABC123"]);
}
say("로그인하지 못하고 돌아온 화면은 다시 넘기지 않음", (await open("&e=1", IPH)).go, []);
{
  const p = await open("&i=ok", IPH.replace(" KAKAOTALK 25.11.0", " Safari/604.1")); say("인터넷 앱에서는 넘기지 않음", p.go, []);
  await press(p, "kakao"); say("인터넷 앱의 카카오 로그인", p.go, ["/auth/start?p=kakao&next=/invite/ABC123"]);
}
C.close();
