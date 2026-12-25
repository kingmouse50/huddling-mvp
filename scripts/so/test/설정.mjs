import{flow}from"./flow.mjs";
await flow("se","s=home&k=up",{pre:"localStorage.so_al=1"},async p=>{
 await p.ready();await p.tw(3.5);
 await p.app("nav('set')");await p.tw(1.5);await p.snap();
 await p.click("app","#s_rm").catch(e=>console.log(e.message));await p.tw(1.1);await p.snap();
 await p.app("nkSheet()");await p.tw(0.9);await p.snap();console.log(await p.app("$('shc').innerHTML.replace(/src=\"[^\"]*\"/g,'').slice(0,900)"));
 await p.ev("window.BAD='nick',window.BADE='taken'");await p.app("(()=>{const i=Q('#nki');i.value='여름비';i.oninput({});Q('#nko').click()})()");await p.wait(500);await p.tw(.6);await p.snap();console.log('겹침',await p.app("JSON.stringify([!!SH,Q('#nkc').textContent,Q('#nko').disabled,U.nick])"));await p.ev('window.BAD=0');
 await p.app("nick_('새 이름',Q('button.by',$('shc')))");await p.wait(400);await p.tw(1.5);await p.snap();
 await p.app("pfSheet()");await p.tw(0.9);await p.snap();
 await p.app("closeSheet()");await p.tw(0.6);await p.app("nav('yard')");await p.tw(1.8);await p.snap();
 await p.wait(900);console.log(await p.log_(),await p.st());
});
