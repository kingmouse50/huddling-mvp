// 자판이 올라와도 글 칸과 보내는 버튼이 가려지지 않는지: 초대장, 튜토리얼의 글 칸과 한마디, 행성 보기의 한마디
// 쓰는 법: node 자판.mjs [폭x높이x자판 높이]
import{flow}from"./flow.mjs";
const[w,h,k]=(process.argv[2]||"376x552x304").split("x").map(Number),Y=h-k,ok=async(n,p,kd,L)=>{for(const q of L){const b=await p.box(kd,q),y=b&&b[1]+b[3]/2;console.log(b&&y<=Y+2&&b[1]-b[3]/2>=0?"좋음 "+n+" "+q:"!! "+n+" "+q+" "+JSON.stringify(b)+" 자판 위 "+Y)}},ff=p=>async s=>{await p.in("tut","STEP(CK+"+s+"),0");await p.wait(80)};
if(process.argv[3]=="tut")await flow("kt","s=tut&k=first",{w,h},async p=>{
 const f=ff(p),tt=x=>p.in("tut",x),to=async n=>{for(let i=0;i<44;i++){if(await tt("at()")===n)return f(.6);await f(.4)}throw new Error(n+"번 장면에 닿지 않음")},next=async n=>{await p.click("tut","#btn");await p.wait(80);await to(n)};
 await p.until("[...document.querySelectorAll('#dev>iframe')].some(f=>f.src.includes('/so/tut.html')&&f.contentWindow.RXT&&f.contentWindow.document.fonts.status=='loaded')");await p.wait(900);
 await to(0);for(const n of[1,2,3])await next(n);
 await p.click("tut","#ni");await tt("KBH("+k+"),0");await f(1.2);await ok("튜토리얼 글",p,"tut",["#ni"]);await p.snap();await tt("KBH(0),document.activeElement.blur(),0");await f(1);
 for(const n of[4,5,6])await next(n);await p.click("tut","#mz");await f(1.6);await next(7);await p.click("tut",".rt .re:nth-child(3)");await f(1.8);
 await p.click("tut","#inp");await p.S("Input.insertText",{text:"나도 만들래"});await tt("KBH("+k+"),0");await f(1.2);await ok("튜토리얼 한마디",p,"tut",["#inp","#eb"]);await p.snap();
});
else await flow("kb","s=home&k=past",{w,h},async p=>{
 await p.ready();await p.tw(2);await p.app("nav('fr')");await p.tw(1.6);await p.app("invite()");await p.tw(1.2);await p.click("app","#ivn");await p.app("KBH("+k+"),0");await p.tw(1);await ok("초대장",p,"app",["#ivn","#isend"]);await p.snap();
 await p.app("closeSheet(),KBH(0),0");await p.tw(1);await p.app("nav('tbl')");await p.tw(2);await p.app("openPl(U.last)");await p.wait(300);await p.tw(3.5);
 const rv=x=>p.in("rv",x);await rv("(ST[top_()].c&&del(),0)");await p.tw(2);if(!await rv("ST[top_()].s")){await p.click("rv",".rt .re:nth-child(4)");await p.tw(2)}
 await p.click("rv","#inp");await p.S("Input.insertText",{text:"가".repeat(50)});await p.app("KBH("+k+"),0");await p.tw(1);const n=await rv("[...$('inp').value].length");console.log(n==40?"좋음 40자까지만 적힘":"!! 글자 수 "+n);await ok("한마디",p,"rv",["#inp","#eb"]);await p.snap();
});
