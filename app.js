const D=window.SITE_DATA;
const ready=D.subjects.flatMap(s=>s.chapters).filter(c=>c.status==="ready").length;
const total=D.subjects.flatMap(s=>s.chapters).length;
document.getElementById("stats").innerHTML=
 `<span>${D.subjects.length} Subjects</span><span>${total} Chapters Mapped</span><span>${ready} Ready Now</span><span>₹0 — Free</span>`;
const grid=document.getElementById("subjectGrid");
grid.innerHTML=D.subjects.map(s=>{
 const r=s.chapters.filter(c=>c.status==="ready").length;
 return `<article class="card"><div class="icon">${s.icon}</div><p class="code">${s.code}</p>
 <h3>${s.name}</h3><p>${s.desc}</p>
 <p><span class="badge ${r?"ready":"coming-soon"}">${r?r+" chapter ready":"Coming soon"}</span>
 <span class="muted"> ${s.chapters.length} chapters</span></p>
 <a class="btn" href="#subject/${s.id}">View Chapters</a></article>`}).join("");
function route(){
 const m=location.hash.match(/^#subject\/(.+)$/);
 const view=document.getElementById("subjectView");
 if(!m){view.hidden=true;return}
 const s=D.subjects.find(x=>x.id===m[1]); if(!s){view.hidden=true;return}
 view.hidden=false;
 view.innerHTML=`<p><a href="#subjects">← All subjects</a></p><h2>${s.icon} ${s.name}</h2>
 <p class="code">${s.code} · D.Pharm 1st Year · ER-2020</p><p>${s.desc}</p>`+
 s.chapters.map(c=>`<div class="chapter"><div><b>Chapter ${c.n}:</b> ${c.title}
 ${c.note?`<br><span class="muted">${c.note}</span>`:""}</div>
 ${c.status==="ready"&&c.pdf?`<a class="btn" href="${c.pdf}" target="_blank" rel="noopener">Read Free PDF</a>`
 :`<span class="badge coming-soon">Coming soon</span>`}</div>`).join("");
 view.scrollIntoView({behavior:"smooth"});
}
addEventListener("hashchange",route);route();
