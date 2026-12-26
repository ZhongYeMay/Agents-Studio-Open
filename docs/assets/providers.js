(() => {
  "use strict";
  const input=document.getElementById("search"),list=[...document.querySelectorAll("[data-provider]")],buttons=[...document.querySelectorAll("[data-filter]")];
  let filter="all";
  const normalize=s=>s.toLowerCase().replace(/\s+/g,"");
  const update=()=>{
    let count=0;const term=normalize(input.value);
    for(const row of list) {
      const visible=normalize(row.dataset.provider).includes(term) && (filter==="all" || row.dataset.tags.split(" ").includes(filter));
      row.hidden=!visible; if(visible) count++;
    }
    document.getElementById("results").textContent=`显示 ${count} / ${list.length} 项`;
    document.getElementById("empty").hidden=count!==0;
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===filter)));
  };
  buttons.forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;update()}));
  input.addEventListener("input",update);
})();