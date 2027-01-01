import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
const base="http://localhost:5181", out="screens/phase-b-e";
const pages=[["column","/column"],["column-valentine","/column/valentine-kokuhaku"],["column-kekka","/column/kekka-no-mikata"],["seiza","/seiza"],["ema","/ema"],["aisho-gogyo","/aisho/gogyo"],["aisho-seimei","/aisho/seimei"],["aisho-kyusei","/aisho/kyusei"],["aisho-suuhi","/aisho/suuhi"],["draw","/draw"],["history","/history"],["tools","/tools"],["RESULT","RESULT"]];
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
let bad=0;
for(const width of [375,1280]) for(const scheme of ["light","dark"]){
  const ctx=await browser.newContext({baseURL:base,viewport:{width,height:900},colorScheme:scheme});
  await ctx.addInitScript((scheme)=>{try{localStorage.setItem("koikoto:consent:v1","declined");localStorage.setItem("koikoto:theme:v1",scheme)}catch{}},scheme);
  const page=await ctx.newPage();
  const errors=[]; page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  for(const [name,path] of pages){
    let url=path;
    if(path==="RESULT"){
      const res=await page.request.post("/api/draw",{headers:{Origin:base},data:{nickname:"ゆい",honorific:"chan",gender:"secret",targetGender:"secret",lifeStage:"secret",relation:"classmate",status:"kataomoi",blur:false,slip:7}});
      url=`/result/${(await res.json()).slug}`;
    }
    const resp=await page.goto(url); await page.waitForTimeout(900);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    if(resp.status()!==200||overflow>0){bad++;console.log("BAD",name,width,scheme,resp.status(),overflow)}
    await page.screenshot({path:`${out}/${name}-${width}-${scheme}.png`,fullPage:false});
  }
  console.log(width,scheme,"consoleErrors",errors.length,errors.slice(0,2));
  await ctx.close();
}
await browser.close(); console.log("bad",bad);
