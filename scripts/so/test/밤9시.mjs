import{flow}from"./flow.mjs";
await flow("ni","s=home&k=nine",{},async p=>{
 await p.ready();console.log(await p.st());await p.until(p.F("app")+".eval('U.phase')=='ready'",36000);await p.tw(3);await p.snap();console.log("9시 뒤",await p.st(),await p.log_())});
