/* Only verified public releases. No login or network calls. */
(() => {
"use strict";
const repository="ZhongYeMay/Agents-Studio-Open";
const labels={stable:"正式版",preview:"预览版"};
function inRepo(input,exactPath){
 try{const u=new URL(input);return u.origin==="https://github.com"&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname===exactPath}
 catch{return false}
}
function valid(entry,channel){
 if(!["stable","preview"].includes(channel)||!entry||entry.verified!==true||entry.publication!=="public-release"||entry.channel!==channel)return false;
 const tag=entry.tag;
 const pattern=channel==="stable"?/^v?\d+\.\d+\.\d+$/:/^v?\d+\.\d+\.\d+-(?:(?:preview|beta|alpha)(?:[.-]\d+)?|rc[.-]\d+)$/i;
 if(typeof tag!=="string"||!pattern.test(tag)||!inRepo(entry.releaseUrl,`/${repository}/releases/tag/${tag}`))return false;
 if(typeof entry.publishedOn!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(entry.publishedOn))return false;
 const parsed=Date.parse(entry.publishedOn+"T00:00:00Z");
 if(!Number.isFinite(parsed)||new Date(parsed).toISOString().slice(0,10)!==entry.publishedOn)return false;
 if(!Array.isArray(entry.assets)||entry.assets.length!==2)return false;
 const kinds=new Set(),urls=new Set();
 for(const a of entry.assets){
  if(!a||!["offline","online"].includes(a.kind)||kinds.has(a.kind)||urls.has(a.url))return false;
  if(typeof a.file!=="string"||!/^[-\w.+]+\.exe$/i.test(a.file)||typeof a.sha256!=="string"||!/^[0-9a-f]{64}$/i.test(a.sha256)||!Number.isSafeInteger(a.bytes)||a.bytes<=0)return false;
  if(!inRepo(a.url,`/${repository}/releases/download/${tag}/${a.file}`))return false;
  kinds.add(a.kind);urls.add(a.url);
 }
 return true;
}
function validateManifest(record){
 if(!record||record.schema!==2||record.repository!==repository)return false;
 const tags=new Set();
 for(const ch of ["stable","preview"]){
  if(!Array.isArray(record[ch]))return false;
  for(const entry of record[ch]){
   if(!valid(entry,ch)||tags.has(entry.tag.toLowerCase().replace(/^v/,"")))return false;
   tags.add(entry.tag.toLowerCase().replace(/^v/,""));
  }
 }
 return true;
}
function ordered(all){return [...all].sort((a,b)=>b.publishedOn.localeCompare(a.publishedOn)||b.tag.localeCompare(a.tag,undefined,{numeric:true,sensitivity:"base"}))}
if(typeof module!=="undefined"&&module.exports)module.exports={valid,validateManifest,ordered};
if(typeof document==="undefined")return;
const record=globalThis.STUDIO_RELEASES;
const verified=validateManifest(record);
const channels=[...document.querySelectorAll("[data-channel]")];
const title=document.getElementById("release-title"),text=document.getElementById("release-text"),badge=document.getElementById("release-badge"),list=document.getElementById("release-assets"),history=document.getElementById("release-history"),count=document.getElementById("history-count");
const el=(tag,value)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=value;return node};
const link=(value,href)=>{const a=el("a",value);a.href=href;return a};
function showEntry(entry){
 list.replaceChildren();
 badge.textContent="已发布 · Windows x64";title.textContent=labels[entry.channel]+" "+entry.tag;text.textContent="发布日期："+entry.publishedOn+"。下载前核对文件名称与 SHA-256。";
 if(entry.channel==="preview"&&entry.tag==="v0.1.2-rc.7"){
  const note=el("p");note.append(el("strong","安装前请留意："),"以下两个安装器均未进行代码签名。Windows 真机安装与真实服务商账号的端到端测试尚未完成。");list.append(note);
 }
 for(const a of [...entry.assets].sort((x,y)=>x.kind.localeCompare(y.kind))){
  const row=el("div"),digest=el("code",a.file+" · SHA-256: "+a.sha256);
  row.append(link((a.kind==="offline"?"离线安装包":"在线安装包")+" · "+(a.bytes/1048576).toFixed(1)+" MiB",a.url),digest);list.append(row);
 }
 list.append(link("版本发布记录 ↗",entry.releaseUrl));
 history.querySelectorAll("button[data-version]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.version===entry.tag)));
}
function show(channel,wanted){
 channels.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.channel===channel)));
 const releases=verified?ordered(record[channel]):[];
 history.replaceChildren();list.replaceChildren();
 count.textContent=labels[channel]+" · "+releases.length+" 个公开版本";
 if(!releases.length){
  badge.textContent="尚未发布";title.textContent="暂无"+labels[channel]+"安装包";text.textContent=verified?"还没有经过核验的公开安装包。":"公开版本清单暂不可用。请在 Release 核对发布状态。";
  if(verified&&channel==="stable"&&record.preview.length)list.append(link("查看可下载的预览版 →","?channel=preview"));
  history.append(el("p","此通道尚无可下载的历史版本。"));history.firstElementChild.className="fine";return;
 }
 releases.forEach((entry,i)=>{
  const button=el("button");button.type="button";button.dataset.version=entry.tag;button.setAttribute("aria-pressed","false");
  button.append(el("b",entry.tag+(i===0?" · 最新":"")),el("span",entry.publishedOn));button.addEventListener("click",()=>showEntry(entry));history.append(button);
 });
 showEntry(releases.find(e=>e.tag===wanted)||releases[0]);
}
channels.forEach(b=>b.addEventListener("click",()=>show(b.dataset.channel)));
const q=new URLSearchParams(location.search),requested=q.get("channel");
const available=verified&&record.stable.length===0&&record.preview.length>0?"preview":"stable";
const channel=requested===null||requested==="auto"?available:requested==="preview"?"preview":"stable";
show(channel,q.get("version"));
})();