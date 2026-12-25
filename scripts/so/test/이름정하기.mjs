import{flow}from"./flow.mjs";
const inv=process.argv[2]=="inv";
await flow(inv?"nmi":"nm",inv?"s=out&i=ok":"s=name&k=first",{},async p=>{
 const X=(f,q)=>`(()=>{const f=[...document.querySelectorAll('iframe')].find(f=>f.src.includes('/so/${f}.html'));if(!f)return 'none';const w=f.contentWindow,d=w.document,ts=e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};return (${q})})()`;
 const W=()=>p.ev("[...document.querySelectorAll('iframe')].map(f=>f.src.match(/so\\/(\\w+)/)?.[1]).join(' ')");
 const B=f=>p.ev(X(f,"[...d.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect(),s=w.getComputedStyle(e);return r.width&&s.visibility!='hidden'&&+s.opacity>.3}).map(e=>e.id+'.'+e.className+':'+e.textContent.trim().slice(0,14)+' '+ts(e).map(Math.round)).join(' | ')"));
 await p.wait(2600);await p.snap();
 if(inv){console.log(await W(),await B("inv"));const b=await p.ev(X("inv","ts([...d.querySelectorAll('button')].find(e=>/카카오|초대|시작/.test(e.textContent))||d.body)"));await p.tap(...b);await p.wait(1500);await p.snap();console.log(await W(),"주소",await p.ev("location.href"),await B("inv"));return}
 await p.ev(X("login","(()=>{const i=d.querySelector('input');i.focus();i.value='아주아주아주아주아주긴이름';i.dispatchEvent(new w.Event('input',{bubbles:true}));d.querySelector('.cb').click()})()"));await p.wait(700);await p.snap();
 await p.ev(X("login","(()=>{const i=d.querySelector('input');i.value='별이 총총';i.dispatchEvent(new w.Event('input',{bubbles:true}));d.querySelector('.cb').click()})()"));await p.wait(700);await p.snap();
 const c=await p.ev(X("login","ts([...d.querySelectorAll('input')][3])"));await p.tap(...c);await p.wait(300);
 await p.ev("window.BAD='start',window.BADE='taken'");await p.ev(X("login","d.querySelector('.cb').click()"));await p.wait(900);await p.snap();console.log("겹침",await p.ev(X("login","d.body.className+'|'+d.querySelector('.er').textContent")));await p.ev("window.BAD=0");
 await p.ev(X("login","d.querySelector('.cb').click()"));await p.wait(700);await p.snap();console.log(await p.log_());
 for(let i=0;i<9;i++){await p.wait(1800);await p.snap();console.log(i,await W(),await B("tut"));}
});
