(() => {
  "use strict";
  const stages=[
    ["PROJECT BRIEF","为离线笔记分配角色","主 Agent 汇总方案。一位协作者设计本地保存，另一位检查文件冲突；汇报 Agent 单独整理进度。","项目负责人","输出：角色与任务"],
    ["PROPOSALS","先分别提出实现方案","保存席位建议采用临时文件再替换原件；审阅席位提出在后台保存前比较文件的修改时间。","协作 Agent","输出：独立提案"],
    ["PEER REVIEW","把冲突场景提出来","互审时发现：如果用户在其他编辑器里修改过文件，直接覆盖会丢掉内容。主 Agent 将这个场景列入确认清单。","主 Agent + 协作者","输出：风险与修订"],
    ["APPROVAL","由你确认写入哪些文件","主 Agent 提交保存逻辑与冲突提示两项建议。先审阅文件改动，再批准或拒绝；汇报席位只转述此次决定。","项目负责人","输出：批准或拒绝"]
  ];
  const controls=[...document.querySelectorAll("[data-step]")], ids=["stage-kind","stage-title","stage-copy","stage-who","stage-result"];
  for(const [i,button] of controls.entries()) {
    button.addEventListener("click",()=>{
      controls.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
      ids.forEach((id,j)=>document.getElementById(id).textContent=stages[i][j]);
      document.getElementById("stage-count").textContent=String(i+1).padStart(2,"0")+" / 04";
    });
  }
})();