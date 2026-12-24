const {open}=require('./lib.js');(async()=>{const {b,p}=await open();await p.shot('title');await b.close()})();
