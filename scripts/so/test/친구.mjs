import{flow}from"./flow.mjs";
await flow("fr","s=home&k=up",{pre:"navigator.share=undefined;Object.defineProperty(Navigator.prototype,'share',{value:undefined,configurable:true});localStorage.so_al=1"},async p=>{
 await p.ready();await p.tw(3.5);
 await p.app("nav('fr')");await p.tw(1.5);await p.snap();
 await p.app("invite()");await p.tw(1.2);await p.snap();
 await p.app("sent(2)");await p.wait(400);await p.tw(1.8);await p.snap();console.log("초대",await p.app("JSON.stringify(INV)"),await p.log_());
 await p.tw(1.5);await p.app("frOne('보리')");await p.tw(0.9);await p.snap();
 await p.app("frGone('보리','친구를 끊었어요')");await p.wait(400);await p.tw(2.2);await p.snap();console.log("끊기",await p.app("JSON.stringify(FL)"),await p.log_());
});
