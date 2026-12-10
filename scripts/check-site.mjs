#!/usr/bin/env node
/** Lightweight project checks for StartupDost. Node.js built-ins only. */
import { readFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const pages=["index.html","about.html","services.html","work.html","contact.html","marketing-agency-ahmedabad.html"];
const errors=[];
async function load(file){try{return await readFile(path.join(root,file),"utf8")}catch{errors.push("Missing required file: "+file);return ""}}
async function checkLocal(page,target,label){try{await access(path.resolve(root,target),constants.R_OK);return true}catch{errors.push(page+": missing "+label+' "'+target+'"');return false}}
const content=new Map();
for(const page of pages){
 const html=await load(page);content.set(page,html);if(!html)continue;
 if(!/^<!doctype html>/i.test(html.trimStart()))errors.push(page+": missing HTML doctype");
 if(!/<html\b[^>]*lang=/i.test(html))errors.push(page+": missing document language");
 if(!/<meta\s+name=["']viewport["']/i.test(html))errors.push(page+": missing responsive viewport");
 if(!/<main\b[^>]*id=["']main-content["']/i.test(html))errors.push(page+": missing main landmark");
 if(!/href=["']#main-content["']/.test(html))errors.push(page+": missing skip link");
 if(!/<title>[^<]{10,}<\/title>/i.test(html))errors.push(page+": missing or short page title");
 if(!/<meta\s+name=["']description["']\s+content=["'][^"']{70,}["']/i.test(html))errors.push(page+": missing or short meta description");
 const canonical=html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
 if(!canonical||!canonical[1].startsWith("https://www.startupdost.online/"))errors.push(page+": missing or invalid canonical URL");
 if(!/name=["']robots["'][^>]*content=["']index,follow/i.test(html))errors.push(page+": missing index/follow robots directive");
 if([...html.matchAll(/<h1\b/gi)].length!==1)errors.push(page+": expected exactly one H1");
 const ids=[...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
 for(const id of [...new Set(ids.filter((id,i)=>ids.indexOf(id)!==i))])errors.push(page+': duplicate id "'+id+'"');
 if([...html.matchAll(/<a\b[^>]*aria-current=["']page["'][^>]*>/g)].length!==1)errors.push(page+": expected one current-page navigation link");
 for(const [,href] of html.matchAll(/\bhref=["']([^"']+)["']/g)){
  if(/^(https?:|mailto:|tel:|javascript:|data:)/i.test(href))continue;
  const [filePart,fragment]=href.split("#"),target=filePart||page;
  if(!(await checkLocal(page,target,"local link")))continue;
  if(fragment&&/\.html?$/i.test(target)){const dest=content.get(target)||await readFile(path.resolve(root,target),"utf8");if(!dest.includes('id="'+fragment+'"')&&!dest.includes("id='"+fragment+"'"))errors.push(page+': missing anchor "'+href+'"')}
 }
 for(const [,src] of html.matchAll(/\bsrc=["']([^"']+)["']/g))if(!/^(https?:|data:)/i.test(src))await checkLocal(page,src,"local asset");
 const blocks=[...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
 if(!blocks.length)errors.push(page+": missing JSON-LD structured data");
 for(const [,json] of blocks){try{JSON.parse(json)}catch{errors.push(page+": invalid JSON-LD structured data")}}
 if(!html.includes("AW-618114129"))errors.push(page+": missing approved Google Ads base tag");
}
for(const [page,html] of [["index.html",content.get("index.html")||""],["services.html",content.get("services.html")||""]])for(const term of ["STRATEGY","BRAND","DIGITAL","MARKETING","E-COMMERCE","TECHNOLOGY"])if(!html.toUpperCase().includes(term))errors.push(page+": missing service category "+term);
const sitemap=await load("sitemap.xml"),robots=await load("robots.txt");
for(const page of pages){const url=content.get(page)?.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];if(url&&!sitemap.includes("<loc>"+url+"</loc>"))errors.push("sitemap.xml: missing canonical URL for "+page)}
if(!/Sitemap:\s*https:\/\/www\.startupdost\.online\/sitemap\.xml/i.test(robots))errors.push("robots.txt: missing sitemap reference");
const css=await load("assets/css/styles.css");let depth=0;for(const ch of css){if(ch==="{")depth++;if(ch==="}")depth--;if(depth<0)break}
if(depth!==0)errors.push("styles.css: unbalanced CSS braces");
if((css.match(/:root\s*\{/g)||[]).length!==1)errors.push("styles.css: expected one central design-token block");
const js=await load("assets/js/main.js");if(!js.includes('"use strict"'))errors.push("main.js: strict mode is not enabled");
if(errors.length){console.error("\nStartupDost checks failed:");for(const e of errors)console.error("  - "+e);process.exitCode=1}
else console.log("StartupDost SEO and site checks passed: "+pages.length+" pages, metadata, canonicals, JSON-LD, links, assets, sitemap, tracking and CSS.");
