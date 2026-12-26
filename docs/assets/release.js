/* Public releases only. No network calls, authentication, private metadata or third-party endpoints. */
(() => {
  "use strict";
  const repository="ZhongYeMay/Agents-Studio-Open";
  const inRepo=(input,exactPath)=>{
    try {
      const u=new URL(input);
      return u.origin==="https://github.com"&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname===exactPath;
    } catch {return false}
  };
  function valid(entry,channel) {
    if (!["stable","preview"].includes(channel)||!entry||entry.verified!==true) return false;
    const tag=entry.tag;
    const pattern=channel==="stable"?/^v?\d+\.\d+\.\d+$/:/^v?\d+\.\d+\.\d+-(?:preview|beta|alpha)(?:[.-]\d+)?$/i;
    if(typeof tag!=="string"||!pattern.test(tag)||!inRepo(entry.releaseUrl,`/${repository}/releases/tag/${tag}`))return false;
    if(typeof entry.publishedOn!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(entry.publishedOn))return false;
    const parsed=Date.parse(entry.publishedOn+"T00:00:00Z");
    if(!Number.isFinite(parsed)||new Date(parsed).toISOString().slice(0,10)!==entry.publishedOn)return false;
    if(!Array.isArray(entry.assets)||entry.assets.length!==2)return false;
    const kinds=new Set(),urls=new Set();
    for(const a of entry.assets) {
      if(!a||!["offline","online"].includes(a.kind)||kinds.has(a.kind)||urls.has(a.url))return false;
      if(typeof a.file!=="string"||!/^[\w.+-]+\.exe$/i.test(a.file)||typeof a.sha256!=="string"||!/^[0-9a-f]{64}$/i.test(a.sha256)||!Number.isSafeInteger(a.bytes)||a.bytes<=0)return false;
      if(!inRepo(a.url,`/${repository}/releases/download/${tag}/${a.file}`))return false;
      kinds.add(a.kind);urls.add(a.url);
    }
    return true;
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={valid};
  if(typeof document==="undefined")return;
  const record=globalThis.STUDIO_RELEASES;
  const label={stable:"正式版",preview:"预览版"};
  const buttons=[...document.querySelectorAll("[data-channel]")];
  const title=document.getElementById("release-title"),text=document.getElementById("release-text"),badge=document.getElementById("release-badge"),list=document.getElementById("release-assets");
  const channelQuery=new URLSearchParams(location.search).get("channel");
  function show(channel) {
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.channel===channel)));
    list.replaceChildren();
    const entry=record?.schema===1&&record?.repository===repository?record[channel]:null;
    if(!valid(entry,channel)){
      badge.textContent="尚未发布";title.textContent="暂无"+label[channel]+"安装包";text.textContent="此通道的已核验清单中还没有可下载文件。";return;
    }
    badge.textContent="已发布 · Windows x64";title.textContent=label[channel]+" "+entry.tag;text.textContent="发布日期："+entry.publishedOn+"。下载前核对文件名称与 SHA-256。";
    for(const a of [...entry.assets].sort((x,y)=>x.kind.localeCompare(y.kind))) {
      const row=document.createElement("div"),link=document.createElement("a"),digest=document.createElement("code");
      link.textContent=(a.kind==="offline"?"离线安装包":"在线安装包")+" · "+(a.bytes/1048576).toFixed(1)+" MiB";link.href=a.url;
      digest.textContent=a.file+" · SHA-256: "+a.sha256;row.append(link,digest);list.append(row);
    }
    const link=document.createElement("a");link.href=entry.releaseUrl;link.textContent="版本发布记录 ↗";list.append(link);
  }
  buttons.forEach(b=>b.addEventListener("click",()=>show(b.dataset.channel)));
  show(channelQuery==="preview"?"preview":"stable");
})();