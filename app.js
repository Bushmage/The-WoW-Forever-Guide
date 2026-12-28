{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ROLE={tank:"Tank",heal:"Healer",dps:"DPS"};
let prof=store.get("wf-profile")||{c:"Warrior",s:"Protection"};
const sp=()=>SPECS.find(x=>x.c===prof.c&&x.s===prof.s)||SPECS[0];
const V={spec:{id:"spec",g:"Your spec"},gear:{id:"gear",g:"Your spec",name:"Pre-raid gear"},gold:{id:"gold",g:"Your spec",name:"Gold farming"},builds:{id:"builds",g:"Your spec",name:"Talent builds"},consumes:{id:"consumes",g:"Your spec",name:"Enchants & consumables"},bis:{id:"bis",g:"Your spec",name:"BiS with raid loot"},assignments:{id:"assignments",g:"Group tools",name:"Raid assignments"},keys:{id:"keys",g:"Group tools",name:"Keys & attunements"}};
const specName=()=>`${sp().s} ${sp().c}`;
const roleLabel=s=>s.r==="dps"?s.k:ROLE[s.r];

const THEME={Warrior:["#C69B6D","#6e4a2a","#21180f"],Paladin:["#F48CBA","#9c2f63","#2a0f1c"],Priest:["#FFFFFF","#4d4f5c","#1b1b22"],Druid:["#FF7C0A","#a14600","#2a1400"],Shaman:["#0070DD","#004a94","#ffffff"],Hunter:["#AAD372","#4b6b1f","#16200a"],Mage:["#3FC7EB","#0e6b85","#06222b"],Rogue:["#FFF468","#7a6d00","#262200"],Warlock:["#8788EE","#3f3fa3","#14143a"]};
function applyTheme(){
  const [c,deep,on]=THEME[prof.c]||THEME.Warrior,r=document.documentElement.style;
  r.setProperty("--war",c);r.setProperty("--red",deep);r.setProperty("--onwar",on);
  r.setProperty("--red2",`light-dark(${deep},${prof.c==="Priest"?"#d7d9e6":c})`);
  r.setProperty("--bg",`light-dark(color-mix(in srgb,${c} 7%,#fbf9f6),color-mix(in srgb,${c} 6%,#131216))`);
  r.setProperty("--chip",`light-dark(color-mix(in srgb,${c} 16%,#f6f3ef),color-mix(in srgb,${c} 14%,#232129))`);
  r.setProperty("--line",`light-dark(color-mix(in srgb,${c} 22%,#e8e3dc),color-mix(in srgb,${c} 18%,#33303a))`);
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c;
}
function pickers(){
  applyTheme();
  $("#cls").innerHTML=[...CLASSES].sort((a,b)=>a.localeCompare(b)).map(c=>`<option ${c===prof.c?"selected":""}>${c}</option>`).join("");
  $("#spc").innerHTML=SPECS.filter(x=>x.c===prof.c).map(x=>`<option value="${esc(x.s)}" ${x.s===prof.s?"selected":""}>${esc(x.s)} · ${esc(roleLabel(x))}</option>`).join("");
  
}
const WH="https://www.wowhead.com/forever/",whs=n=>WH+"search?q="+encodeURIComponent(n);
const IIW=30,IIH=Math.ceil(IICN/IIW);
const iiAt=i=>`<i class="ii" aria-hidden="true" style="background-position:${(i%IIW)/(IIW-1)*100}% ${Math.floor(i/IIW)/(IIH-1)*100}%"></i>`;
const iIcon=id=>{const i=IIX[id];return i==null?"":iiAt(i)};
const itemA=(n,id,q)=>`<a class="it q${q||0}" href="${id?WH+"item="+id:whs(n)}" ${id?`data-id="${id}"`:""} target="_blank" rel="noopener">${iIcon(id)}${esc(n)}</a>`;
const CNAMES=Object.keys(CONS).sort((a,b)=>b.length-a.length);
const CRE=new RegExp("("+CNAMES.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")","g");
const linkCons=t=>t.split(CRE).map((p,i)=>i%2?itemA(p,CONS[p][0],CONS[p][1]):esc(p)).join("");
const itemN=n=>{const C=CLSITEM[n];const r=C?[C[prof.c]||IL[n][0],(IL[n]||[0,3])[1]]:IL[n];return itemA(n,r&&r[0],r?r[1]:3)};
const questA=n=>{const c=n.replace(/ \((new|left\/right)\)$/,""),id=QL[c]||QL[n];return `<a class="ql" href="${id?WH+"quest="+id:whs(c)}" target="_blank" rel="noopener">${esc(n)}</a>`};
const linkList=(t,f)=>t.split(/( and | or |, | \/ | → )/).map((p,i)=>i%2?esc(p):(/^(one-hander|shield|a shield)$/i.test(p.trim())?esc(p):f(p.trim()))).join("");
const srcH=t=>{const m=t.match(/^(.*?[Qq]uest): ([^,(]+)(.*)$/);return m?esc(m[1])+": "+questA(m[2].trim())+(/\s$/.test(m[2])?" ":"")+esc(m[3]):esc(t)};
const LGROUP={"blackrock-depths":{"Ring of the Law":["Gorosh the Dervish","Grizzle","Eviscerator","Ok'thor the Breaker","Anub'shiah","Hedrum the Creeper","Theldren"],"Grim Guzzler":["Hurley Blackbreath","Phalanx","Ribbly Screwspigot","Plugger Spazzring"]}};
const nrm=s=>s.toLowerCase().replace(/['’?]/g,"").replace(/[^a-z0-9]+/g," ").trim();
function lootMap(x){
  const L=LOOT[x.id]||[],by={},rest=[],grp=LGROUP[x.id]||{};
  const parts=x.b.map(b=>[...b[1].split(/ \+ | \/ | → |, /).map(nrm),...(grp[b[1]]||[]).map(nrm)]);
  for(const lb of L){const n=nrm(lb[0]),fw=n.split(" ")[0];
    const w=s=>" "+s+" ",i=parts.findIndex(ps=>ps.some(p=>p&&(p===n||w(p).includes(w(n))||w(n).includes(w(p))||(fw.length>5&&!/^(guard|elder|general|captain|master|lord|high)$/.test(fw)&&p.split(" ")[0]===fw))));
    if(i>=0)(by[i]=by[i]||[]).push(lb);else rest.push(lb)}
  return {by,rest};
}
const lootList=items=>`<ul class="loot">${items.map(([id,n,s,q])=>`<li>${itemA(n,id,q)} <small>${esc(s)}</small></li>`).join("")}</ul>`;
const lootBlock=lbs=>{const n=lbs.reduce((t,l)=>t+l[1].length,0);return `<details class="lt"><summary>Loot (${n})</summary>${lbs.map(l=>(lbs.length>1?`<p class="lb">${esc(l[0])}</p>`:"")+lootList(l[1])).join("")}</details>`};
function nav(cur){
  const openSet=store.get("tc-nav")||[];
  const grp=g=>{const items=D.filter(x=>x.g===g).sort((x,y)=>g==="Dungeons"?x.name.localeCompare(y.name):0),here=items.some(x=>x.id===cur),open=here||openSet.includes(g);
    return `<details class="grp${here?" here":""}" data-grp="${g}" ${open?"open":""}><summary><span>${g}</span><small>${items.length}</small></summary><div class="gl">${items.map(x=>a(x.id,x.name,x.b.length)).join("")}</div></details>`};
  const a=(id,name,small="")=>`<a href="#${id}" ${id===cur?'aria-current="page"':""}>${esc(name)}<small>${small}</small></a>`;
  $("#nav").innerHTML=a("home","News")+
    grp("Dungeons")+grp("Raids")+
    `<h4>Your spec</h4>`+a("spec",specName()+" guide")+a("builds","Talent builds")+a("consumes","Enchants & consumables")+a("gear","Pre-raid gear")+a("bis","BiS with raid loot")+a("gold","Gold farming")+
    `<h4>Group tools</h4>`+a("assignments","Raid assignments")+a("keys","Keys & attunements")+
    `<h4>Professions</h4>`+a("prof","Leveling guides 1–300")+a("nodes","Rare node finder");
  {const c=$("#nav").querySelector("[aria-current=page]");$("#mcur").textContent=c?c.firstChild.textContent:"";}
}

const NSRC={wowhead:"Wowhead",blizzard:"Blizzard",icyveins:"Icy Veins",tavern:"Warcraft Tavern",reddit:"Reddit"};
const FOLLOW=[["Wowhead: Forever news","https://www.wowhead.com/forever/news"],["Icy Veins: WoW Forever","https://www.icy-veins.com/wow-forever/"],["Warcraft Tavern: Forever news","https://www.warcrafttavern.com/forever/news/"],["Blizzard news","https://news.blizzard.com/en-us/feed/world-of-warcraft"],["r/classicwow","https://www.reddit.com/r/classicwow/"],["@Warcraft on X","https://x.com/Warcraft"],["@WarcraftDevs on X","https://x.com/WarcraftDevs"],["@Wowhead on X","https://x.com/Wowhead"]];
let NEWS=null,newsState="idle";
function loadNews(){
  if(newsState!=="idle")return;newsState="loading";
  fetch("news.json?t="+Math.floor(Date.now()/6e5),{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
    .then(j=>{NEWS=j;newsState="ok"}).catch(()=>{newsState="err"})
    .finally(()=>{if((location.hash||"#home")==="#home")show()});
}
function ago(iso){
  const m=Math.round((Date.now()-Date.parse(iso))/6e4);
  return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" d ago";
}
function dayLabel(iso){
  const d=new Date(iso),t=new Date(),y=new Date(t-864e5),same=(a,b)=>a.toDateString()===b.toDateString();
  return same(d,t)?"Today":same(d,y)?"Yesterday":d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
}
function home(){
  loadNews();
  const follow=`<section class="follow"><h3>Follow the sources</h3><div>${FOLLOW.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join("")}</div><p class="note">X (Twitter) posts can't be pulled in, since X closed its free feed. Wowhead and Icy Veins repost the big Blizzard announcements.</p></section>`;
  if(!NEWS)return `<div class="hd"><h2>WoW Forever news</h2></div><p class="note">${newsState==="err"?"The news feed couldn't be loaded right now. Try the sources below.":"Loading the latest news…"}</p>${follow}`;
  const want=store.get("tc-nsrc")||"all";
  const have=NEWS.sources.filter(x=>NEWS.items.some(i=>i.s===x.id));
  const cur=have.some(x=>x.id===want)?want:"all";
  const list=NEWS.items.filter(i=>cur==="all"||i.s===cur);
  let last="",rows="";
  for(const i of list){
    const day=i.d?dayLabel(i.d):"Earlier";
    if(day!==last){rows+=`${last?"</ul>":""}<h3 class="nday">${esc(day)}</h3><ul class="news">`;last=day}
    const th=i.img&&/^thumbs\/[0-9a-f]{12}\.webp$/.test(i.img)?`<img src="${i.img}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('none');this.remove()">`:"";
    rows+=`<li><a href="${esc(i.u)}" target="_blank" rel="noopener"><span class="nth${th?"":" none"} ns-${esc(i.s)}">${th}<em>${esc(NSRC[i.s]||i.s)}</em></span><span class="nbody"><span class="nsrc ns-${esc(i.s)}">${esc(NSRC[i.s]||i.s)}</span><b>${esc(i.t)}</b>${i.x?`<span class="nx">${esc(i.x.replace(/\s*(Continue reading|Read more)\s*[»…]*\s*$/i,""))}</span>`:""}</span></a></li>`;
  }
  rows+=last?"</ul>":"";
  return `<div class="hd"><h2>WoW Forever news</h2><span class="meta">Updated ${esc(ago(NEWS.updated))}</span></div>
  <div class="nfil" role="group" aria-label="Filter by source"><button type="button" data-nsrc="all" class="${cur==="all"?"on":""}">All</button>${have.map(x=>`<button type="button" data-nsrc="${x.id}" class="${cur===x.id?"on":""}">${esc(x.name)}</button>`).join("")}</div>
  ${rows||`<p class="note">Nothing new from this source.</p>`}
  ${follow}`;
}

const RLAB={tank:"Tank",heal:"Healer",dps:"DPS",melee:"Melee DPS",ranged:"Ranged DPS"};
const myKey=()=>{const s=sp();return s.r==="dps"?(/Melee/.test(s.k)?"melee":"ranged"):s.r};
function roleNotes(x,i,b){const F=FIGHT[x.id+"|"+i];if(F)return {tank:F.tank,heal:F.heal,melee:F.melee,ranged:F.ranged};const rn=RN[x.id+"|"+i]||{};return {tank:b[4]||[],heal:rn.h||[],dps:rn.d||[]}}
function clsNotes(F){const c=prof.c,s=sp().s;return [...(F.cls[c]||[]),...(F.cls[c+"|"+s]||[])]}
function fightExtra(F){if(!F)return "";const mine=clsNotes(F),all=Object.entries(F.cls);
  return `${mine.length?`<div class="cl"><b>As a ${esc(specName())}</b><ul>${mine.map(l=>`<li>${esc(l)}</li>`).join("")}</ul></div>`:""}`}
function fightTop(F){return F?`<p class="ov">${esc(F.o)}</p><a class="vid" href="${F.v}" target="_blank" rel="noopener">▶ Watch the narrated 3D walkthrough <small>wowfguides.com</small></a>`:""}
function fightAll(F){if(!F)return "";const all=Object.entries(F.cls);return all.length?`<p class="or"><b>Class and spec tips</b></p><ul>${all.map(([k,v])=>v.map(l=>`<li><b>${esc(k.replace("|"," · "))}:</b> ${esc(l)}</li>`).join("")).join("")}</ul>`:""}
function inst(x){
  const role=sp().r,mk=myKey();
  const done=store.get("tc-done-"+x.id)||[];
  const LM=lootMap(x);
  const n=x.b.filter(b=>b[5]!=="step").length,k=x.b.filter((b,i)=>done.includes(i)&&b[5]!=="step").length;
  return `<div class="hd"><h2>${esc(x.name)}</h2><span class="meta">${esc(x.meta)}</span></div>
  <ul class="facts">${x.facts.map(f=>`<li>${f}</li>`).join("")}</ul>
  ${x.img?`<button class="map ${x.tall?"tall":""}" type="button" data-img="${x.img}" aria-label="Open the ${esc(x.name)} route map full size"><img src="${x.img}" alt="${esc(x.name)} route map with numbered boss stops"><span>Tap to enlarge</span></button>`:""}
  ${ROUTE[x.id]?`<section class="sec rglance"><h3>Route at a glance</h3>${flowH(ROUTE[x.id].s)}<p class="rnote">Each stop below says how to get there from the one before, plus what to watch while you pull.</p></section>`:""}
  ${SKIPS[x.id]?`<section class="sec skips"><h3>Skips &amp; shortcuts</h3><ul>${SKIPS[x.id].map(s=>`<li>${s}</li>`).join("")}</ul></section>`:""}
  <div class="bar"><h3>Boss order · ${RLAB[mk]} notes</h3><span class="prog" id="prog">${k} of ${n} done</span><button class="btn" id="reset" type="button">Reset run</button></div>
  <div class="bosses">${x.b.map((b,i)=>{
    const cls=b[5]||"",R=roleNotes(x,i,b),F=FIGHT[x.id+"|"+i],me=R[mk]?mk:role,mine=R[me]||[];
    const others=Object.keys(R).filter(r=>r!==me&&R[r].length);
    return `<article class="boss ${done.includes(i)?"done":""}"><div class="num ${cls}">${esc(b[0])}</div>
    <div class="bt"><h4>${esc(b[1])}</h4><label><input type="checkbox" id="d-${x.id}-${i}" data-i="${i}" ${done.includes(i)?"checked":""}>Done</label></div>
    <div class="where">${esc(b[2])}</div>
    ${(()=>{const G=ROUTE[x.id]&&ROUTE[x.id].g[i];if(!G)return"";return `<div class="go"><p><b>Getting there</b> ${esc(G[0])}</p>${G[1].length?`<p class="gl2">On the way</p><ul>${G[1].map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`:""}</div>`})()}
    <div>${b[3].length?`<div class="tags">${b[3].map(t=>`<span class="${/tank|Swap|Final|Enrage|Dangerous|Key|check/.test(t)?"hot":""}">${esc(t)}</span>`).join("")}</div>`:""}
    ${fightTop(F)}
    ${mine.length?`${F?`<p class="yr">Your job · ${RLAB[me]}</p>`:""}<ul class="mine">${mine.map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`:(role!=="tank"&&cls!=="step"?`<p class="none">Nothing special for ${ROLE[role].toLowerCase()}s here. Follow the tank's marks.</p>`:"")}
    ${fightExtra(F)}
    ${LM.by[i]?lootBlock(LM.by[i]):""}
    ${others.length?`<details><summary>Other roles${F?" and classes":""}</summary>${others.map(r=>`<p class="or"><b>${RLAB[r]}</b></p><ul>${R[r].map(l=>`<li>${esc(l)}</li>`).join("")}</ul>`).join("")}${fightAll(F)}</details>`:""}</div></article>`}).join("")}</div>
  ${LM.rest.length?`<section class="sec lootx"><h3>${Object.keys(LM.by).length?"More loot: rares, summons, chests and trash":"Loot"}</h3>${LM.rest.map(l=>`<details class="lt"><summary>${esc(l[0])} (${l[1].length})</summary>${lootList(l[1])}</details>`).join("")}</section>`:""}
  ${x.id==="barrow-deeps"?`<p class="note">Loot for the bosses behind the Brooch door isn't fully listed on Icy Veins yet.</p>`:""}
  ${x.g==="Raids"&&FIGHT[x.id+"|0"]?`<p class="note">Boss strategies follow the narrated 3D walkthroughs at <a href="https://wowfguides.com/" target="_blank" rel="noopener">wowfguides.com</a>; class and spec tips are this guide's own.</p>`:""}
  ${LOOT[x.id]?`<p class="note">Item links open Wowhead (WoW Forever). Loot lists: ${x.g==="Raids"?"Icy Veins boss guides; they can be incomplete until more kills are logged":"your DungeonJournal addon's data"}.</p>`:""}
  ${questsBlock(x)}`;
}
function flowH(s){return s.split(/(?<=\.)\s+(?=[A-Z])/).map(se=>{const m=se.match(/^([^:\u2192]{3,60}):\s*(.*)$/);const body=(m?m[2]:se).replace(/\.$/,"");return `${m?`<p class="fl">${esc(m[1])}</p>`:""}<ol class="flow">${body.split(" \u2192 ").map(it=>`<li>${esc(it)}</li>`).join("")}</ol>`}).join("")}
function questsBlock(x){
  const Q=QUESTS[x.id];if(!Q)return "";
  const fac=store.get("tc-fac")||"All",other={Alliance:"Horde",Horde:"Alliance"}[fac];
  const rows=Q.filter(q=>!other||!(q[1].includes(other)&&!q[1].includes(fac)));
  const src=QSRC[x.id]||`https://www.icy-veins.com/wow-forever/${x.id}-quests`;
  return `<section class="sec qs"><div class="bar" style="margin:0 0 8px"><h3>Dungeon quests <small class="prog">${rows.length} of ${Q.length}</small></h3>
  <span class="fac" role="group" aria-label="Faction">${["All","Alliance","Horde"].map(f=>`<button type="button" class="btn ${f===fac?"on":""}" data-fac="${f}" aria-pressed="${f===fac}">${f}</button>`).join("")}</span></div>
  <p class="note" style="margin:0 0 8px">Pick these up before you zone in.</p>
  <div class="scroll"><table class="as qt"><thead><tr><th>Quest</th><th>Who</th><th>From</th><th>Objective</th><th>Reward</th></tr></thead><tbody>${rows.map(q=>`<tr><td><b>${q[0].split(/( \/ | → )/).map((p,i)=>i%2?esc(p):questA(p)).join("")}</b></td><td>${esc(q[1])}</td><td>${esc(q[2])}</td><td>${esc(q[3])}</td><td>${esc(q[4]||"—")}</td></tr>`).join("")}</tbody></table></div>
  <p class="note"><a href="${src}" target="_blank" rel="noopener">Full quest guide ↗</a></p></section>`;
}

const HABITS={
tank:["Agree on the swap trigger before the pull: a debuff name and a stack count.","Back to a wall against knockbacks (Onyxia, Amethrax, Gloomlurker).","Face bosses away from the raid; most of these bosses have a frontal.","Ask for Fear Ward or a Tremor Totem by name on fear bosses.","The off-tank's first job is adds with fresh aggro."],
heal:["Know which tank you're assigned to and who covers dispels.","Pre-shield or pre-HoT before known big hits (Rime Slam, Crystal Breaker, Dreadful Pierce).","Call out when you're low on mana instead of going quiet.","Stand where the tank's frontal and the raid's AoE can't reach you.","Ask for Innervate or Mana Tide timing before long fights."],
dps:["Follow the skull, then X. Don't pull threat in the first few seconds.","Interrupts and add priorities win more fights than raw damage.","Move out of bad first, then go back to DPS.","Save big cooldowns for the burn phases the notes call out.","Use your class utility: decurse, CC, battle rez."]
};
function specView(){
  const s=sp();
  return `<div class="hd"><h2>${esc(specName())}</h2><span class="meta">${esc(roleLabel(s))}</span></div>
  <section class="sec lead"><p>${esc(s.sum)}</p></section>
  <section class="sec"><h3>${s.r==="heal"?"How to heal, in order":"Single target, in priority order"}</h3><ol class="prio">${s.pr.map((p,i)=>`<li><i>${i+1}</i><span>${esc(p)}</span></li>`).join("")}</ol><p class="note"><b>${s.r==="heal"?"Group healing":"AoE"}:</b> ${esc(s.aoe)}</p></section>
  <div class="two"><section class="sec"><h3>Cooldowns</h3><ul>${s.cd.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></section>
  <section class="sec"><h3>Stats</h3><p>${esc(s.st)}</p><h3 style="margin-top:14px">New in Forever</h3><p>${esc(s.nw)}</p></section></div>
  <section class="sec"><h3>Tips</h3><ul>${s.tip.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></section>
  <section class="sec"><h3>${ROLE[s.r]} habits for raids</h3><ul>${HABITS[s.r].map(c=>`<li>${esc(c)}</li>`).join("")}</ul></section>
  <section class="sec"><h3>Bag check before raid</h3><ul><li>Health and mana potions${s.r==="tank"?", plus Greater Stoneshield potions for big-hit bosses":""}.</li><li>Free Action potion for roots (Bandalar casts Entangling Roots).</li><li>Resistance: Nature for Bandalar and Gloomlurker, Shadow for Anara and Kathris, Fire for Onyxia.</li><li>Forever's Natural flasks only work on Mount Hyjal, so bring them for Hyjal Summit and Barrow Deeps.</li><li>World buffs come off when you zone into a raid.</li></ul></section>
  <p class="note">Priorities are condensed from community spec guides as of mid-December 2026. Several of them were still waiting on final level-60 numbers.</p>`;
}

function gearView(){
  const s=sp();
  if(s.full){
    const own=store.get("tc-gear")||{};
    return `<div class="hd"><h2>Pre-raid gear · ${esc(specName())}</h2><span class="meta">Tier 0.5 (Heroism) left out</span></div>
    <p class="note" style="margin:0 0 12px">Top pick first in each slot, then alternatives. Tick what you own. Kormok's drops are left out because you can only summon him through the Tier 0.5 questline. The 440 Defense crit cap (with Anticipation 5/5) is above most pre-raid sets, so stack Defense and Stamina where you can.</p>
    <div class="gear">${GEAR.map((g,i)=>`<section class="gs"><h4>${esc(g[0])}</h4>${g[1].map((it,j)=>{const k=i+"-"+j;return `<label class="gi ${j?"":"top"}"><input type="checkbox" id="g-${k}" data-g="${k}" ${own[k]?"checked":""}><span><b>${itemN(it[0])}</b><small>${srcH(it[1])}</small></span></label>`}).join("")}</section>`).join("")}</div>`;
  }
  const L=PRE[s.c+"|"+s.s]||[],key="tc-pre-"+s.c+"-"+s.s,own=store.get(key)||{};
  const nice=k=>{const[c,x]=k.split("|");return x+" "+c};
  return `<div class="hd"><h2>Pre-raid gear · ${esc(specName())}</h2><span class="meta">No raid drops, no Tier 0.5</span></div>
  <p class="note" style="margin:0 0 12px">Best pre-raid pick first in each slot (two for rings and trinkets), then an alternative. Taken from <a href="${WH}guide/classes/${{"Feral (Bear)":"druid/feral/bis-gear-tank","Feral (Cat)":"druid/feral/bis-gear-dps"}[s.s]||(s.c+"/"+s.s).toLowerCase().replace(/ /g,"-")+"/bis-gear"}" target="_blank" rel="noopener">Wowhead's ${esc(specName())} BiS guide</a> on Dec 22, 2026, skipping raid drops, Tier 0.5 set pieces and high-rank PvP gear. Where Wowhead only lists raid or Tier 0.5 items for a slot, the pick comes from a spec with the same armor and stats, and says so. Tick what you own.</p>
  <div class="gear">${L.map(([slot,n,ids,from])=>`<section class="gs"><h4>${esc(slot)}</h4>${ids.map((id,j)=>{const it=PREI[id];if(!it)return"";return `<label class="gi ${j<n?"top":""}"><input type="checkbox" id="p-${id}-${esc(slot)}" data-g2="${id}" data-key="${esc(key)}" ${own[id]?"checked":""}><span><b>${itemA(it[0],id,it[1])}</b><small>${j<n?"":"Alternative · "}${srcH(it[2])}${from&&j===0?` · from the ${esc(nice(from))} list`:""}</small></span></label>`}).join("")}</section>`).join("")}</div>`;
}

// ---- Talent trees ----
const TIX={};TICON.forEach((n,i)=>TIX[n]=i);
const ICW=20,ICH=Math.ceil(TICON.length/ICW);
const icon=n=>{const i=TIX[n];return i==null?"":`<i class="ic" style="background-position:${(i%ICW)/(ICW-1)*100}% ${Math.floor(i/ICW)/(ICH-1)*100}%"></i>`};
const initials=n=>n.replace(/[^A-Za-z ]/g,"").split(" ").filter(w=>w&&!/^(of|the|and)$/i.test(w)).slice(0,2).map(w=>w[0]).join("");
function talentTree(c,ranks,order){
  const T=TAL[c];if(!T)return "";
  return `<div class="tt3">${T.map((tr,ti)=>{
    const rk=ranks?ranks[ti]:null;let pts=0;
    const val=i=>rk?+rk[i]:(order&&order[tr.t[i][0]]?1:0);
    const arrows=tr.t.map((t,i)=>{if(!t[4])return "";const pi=tr.t.findIndex(x=>x[0]===t[4]);if(pi<0)return "";const p=tr.t[pi],on=val(i)>0;
      return p[2]===t[2]?`<i class="arr v${on?" on":""}" style="grid-column:${t[2]};grid-row:${p[1]}/${t[1]+1}"></i>`:p[1]===t[1]?`<i class="arr h${on?" on":""}" style="grid-row:${t[1]};grid-column:${Math.min(p[2],t[2])}/${Math.max(p[2],t[2])+1}"></i>`:""}).join("");
    const cells=tr.t.map((t,i)=>{const r=rk?+rk[i]:0;pts+=r;const st=order&&order[t[0]];const on=rk?r>0:!!st;
      return `<div class="tal${on?" on":""}${rk&&r===t[3]?" max":""}" style="grid-row:${t[1]};grid-column:${t[2]}" data-tal="${esc(c)}|${ti}|${i}|${rk?r:-1}" tabindex="0" aria-label="${esc(t[0])}${rk?`, ${r} of ${t[3]}`:st?`, step ${st}`:""}"><span class="ti">${esc(initials(t[0]))}</span>${icon(t[5])}<b>${rk?r+"/"+t[3]:st||""}</b></div>`}).join("");
    return `<section class="ttree"><h5><span class="tn">${icon(tr.i)}${esc(tr.n)}</span>${rk?`<span>${pts}</span>`:""}</h5><div class="tgrid">${arrows}${cells}</div></section>`}).join("")}</div>`;
}
const ptsOf=key=>TBUILD[key]?TBUILD[key].map(r=>[...r].reduce((a,b)=>a+ +b,0)).join(" / "):"";
const lvOrder=t=>{const o={};t.forEach((x,i)=>{const n=x.replace(/\s*\(.*\)\s*$/,"").trim();if(!o[n])o[n]=i+1});return o};
function buildsView(){
  const c=prof.c,B=BUILDS[c],role=sp().r,host=u=>u.includes("icy-veins")?"Icy Veins":"Rankedboost";
  const list=t=>`<ul class="tl">${t.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
  const src=u=>`<a class="src" href="${u}" target="_blank" rel="noopener">Full build on ${host(u)} ↗</a>`;
  const pts=p=>p?`<span class="pts" title="${esc(TREES[c])}">${esc(p)}</span>`:"";
  const raid=[...B.raid].sort((a,b)=>(b.r===role)-(a.r===role));
  const card=(x)=>{const k=c+"|raid|"+x.s;return `<article class="bc wide ${x.r===role?"mine":""}"><div class="bhd"><b>${esc(x.s)}</b><span class="rl">${ROLE[x.r]}</span><span class="tier t${x.tier}">${x.tier} tier</span>${x.r===role?'<span class="you-tag">Your role</span>':""}</div>
    <p class="bn">${esc(x.name)} ${pts(ptsOf(k)||x.pts)}</p>${talentTree(c,TBUILD[k])}<details class="bwhy"><summary>Key talents and swaps</summary>${list(x.t)}${x.flex?`<p class="flex"><b>Flex:</b> ${esc(x.flex)}</p>`:""}</details>${src(x.src)}</article>`};
  const row=k=>{const b=BUILDS[k],r=b.raid.map(x=>`${x.s.replace(/ \(.*\)/,"")} <small>${ROLE[x.r]} · ${x.tier}</small>`).join("<br>");
    return `<tr class="${k===c?"cur":""}"><th scope="row"><button type="button" class="lk" data-pick="${k}|${SPECS.find(s=>s.c===k).s}">${k}</button></th><td>${esc(b.lv.s)}</td><td>${r}</td><td>${esc(b.pvp.s)} <small>${b.pvp.tier}</small></td></tr>`};
  const pk=c+"|pvp";
  return `<div class="hd"><h2>${esc(c)} talent builds</h2><span class="meta">Trees: ${esc(TREES[c])}</span></div>
  <p class="note" style="margin:0 0 10px">Green border means points spent, gold means maxed. Hover a talent (or tap it) to see what it is. Gold lines show talents that unlock the next one.</p>
  <h3 class="bh">Raid</h3><div class="bstack">${raid.map(card).join("")}</div>
  <section class="sec"><h3>PvP: ${esc(B.pvp.s)} <span class="tier t${B.pvp.tier}">${B.pvp.tier} tier</span> ${pts(ptsOf(pk)||B.pvp.pts)}</h3><p class="why">${esc(B.pvp.play)}</p>${talentTree(c,TBUILD[pk])}<details class="bwhy"><summary>Key talents</summary>${list(B.pvp.t)}</details>${src(B.pvp.src)}</section>
  <section class="sec"><h3>Leveling: ${esc(B.lv.s)}</h3><p class="why">${esc(B.lv.why)}</p><p class="note" style="margin:0 0 6px">The numbers show the order to pick up each key talent while leveling. Fill the gaps with the talents in the note below.</p>${talentTree(c,null,lvOrder(B.lv.t))}${list(B.lv.t)}<p class="flex">${esc(B.lv.note)}</p>${src(B.lv.src)}</section>
  <h3 class="bh">Every class at a glance</h3><div class="scroll"><table class="as bt2"><thead><tr><th>Class</th><th>Leveling</th><th>Raid (best per role)</th><th>PvP</th></tr></thead><tbody>${Object.keys(BUILDS).map(row).join("")}</tbody></table></div>
  <p class="note">Sources: talent trees from <a href="https://talentsforever.com/" target="_blank" rel="noopener">Talents Forever</a> (CC BY 4.0, WoW Forever client build 1.60.1); raid builds from <a href="https://www.icy-veins.com/wow-forever/talent-calculator" target="_blank" rel="noopener">Icy Veins</a>' talent calculators; PvP builds and grades from <a href="https://rankedboost.com/world-of-warcraft/forever/build/" target="_blank" rel="noopener">Rankedboost</a> (Dec 13, 2026); leveling picks from <a href="https://allthings.how/wow-forever-best-leveling-spec/" target="_blank" rel="noopener">allthings.how</a>; raid tiers from Icy Veins' PvE tier lists (Dec 10, 2026). Click a class in the table to switch to it.</p>`;
}
function consumesView(){
  const s=sp(),e=ENCH[s.c+"|"+s.s];if(!e)return "<p>No data for this spec yet.</p>";
  const [kid,sl]=e,K=KIT[kid];
  const row=(a,b,keys)=>{if(!b)return "";const l=linkCons(b);if(l.includes('class="it'))return `<tr><th scope="row">${esc(a)}</th><td>${l}</td></tr>`;
    const ks=(keys||[]).filter(k=>enchFind(k));
    return `<tr><th scope="row">${esc(a)}</th><td><span class="en${ks.length?" ench":""}"${ks.length?` tabindex="0" data-ench="${esc(ks.join(";"))}"`:""}>${iiAt(IIX.ench)}${l}</span></td></tr>`};
  const neckKey=t=>"N:"+(/Healing/.test(t)?"Healing":/Spell Power/.test(t)?"Spell Power":/Agility/.test(t)?"Agility":"Strength");
  const slotKeys=(k,v)=>{const b=v.replace(/\s*\(.*\)$/,"");return ["S:"+k+"|"+b,/\+25 Strength on a 2H/.test(v)?"S:2H|Strength":""]};
  const ench=row("Head & legs (arcanum)",K.head)+row("Shoulders",K.shoulder)+row("Necklace (new in Forever)",K.neck,K.neck?[neckKey(K.neck)]:[])+Object.entries(sl).map(([k,v])=>row(k,v,slotKeys(k,v))).join("");
  const cons=row("Flask",K.flask)+row("Elixirs",K.elix)+row("Food",K.food)+row("Weapon oil / stone",K.weapon)+row("Potions",K.pot);
  return `<div class="hd"><h2>${esc(specName())}: enchants &amp; consumables</h2><span class="meta">${esc(roleLabel(s))}</span></div>
  <div class="two ec"><section class="sec"><h3>Enchants</h3><table class="kv"><tbody>${ench}</tbody></table>
  <p class="note">Hover or tap an enchant to see what it does and the materials. Rings can't be enchanted yet. Crusader needs Enchanting 300. The shoulder items come from reputations and may not be available to you yet.</p></section>
  <section class="sec"><h3>Raid consumables</h3><table class="kv"><tbody>${cons}</tbody></table></section></div>
  <section class="sec"><h3>What stacks in Forever</h3><ul>${STACK.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section>
  <p class="note">Sources: back to off-hand enchants from <a href="https://timesaver.gg/tools/wow-forever/bis/enchants" target="_blank" rel="noopener">Timesaver</a> (picked by stat weights, checked Dec 12, 2026); head, legs, shoulder and necklace from <a href="https://rankedboost.com/world-of-warcraft/forever/enchants/" target="_blank" rel="noopener">Rankedboost</a> (Forever game data); consumables and stacking rules from <a href="https://conquestcapped.com/guides/wow-forever/raid-consumables/" target="_blank" rel="noopener">Conquestcapped</a> (Dec 16, 2026). Forever is still being hotfixed, so check prices and tooltips in game.</p>`;
}
function goldView(){
  const c=sp().c,list=c==="Warrior"?G:GOLDC[c]||[];
  const max=Math.max(...list.map(g=>g.gph));
  return `<div class="hd"><h2>Gold farming · ${esc(c)}</h2><span class="meta">Ranked by rough gold per hour</span></div>
  <p class="note" style="margin:0 0 12px">Community estimates from early-to-mid December 2026. They vary by realm and auction house and move with hotfixes. Most instances share a 5-entries-per-hour cap.</p>
  <div class="gold">${list.slice().sort((a,b)=>b.gph-a.gph).map(g=>`<article class="gm"><div class="row"><h4>${esc(g.n)}</h4><span class="gph">${esc(g.r)}</span></div>
  <div class="gbar" aria-hidden="true"><i style="width:${Math.round(g.gph/max*100)}%"></i></div>
  <div class="where">${esc(g.w)}</div><div class="tags" style="margin-top:6px">${g.t.map(t=>`<span>${esc(t)}</span>`).join("")}</div>
  <ul>${g.h.map(l=>`<li>${esc(l)}</li>`).join("")}</ul></article>`).join("")}</div>`;
}

const F=[["mt","Main tank"],["ot","Off-tank"],["ad","Adds"],["th","Tank healer"],["rh","Raid heals / dispels"]];
function assign(){
  const a=store.get("tc-assign")||{},roster=a._roster||"";
  return `<div class="hd"><h2>Raid assignments</h2><span class="meta">Saved in this browser</span></div>
  <section class="sec"><h3>Roster</h3><input class="fi" id="roster" data-a="_roster" value="${esc(roster)}" placeholder="Names separated by commas" aria-label="Roster">
  <p class="note">Names here appear as suggestions in every field below.</p></section>
  <datalist id="tanks">${roster.split(",").map(n=>n.trim()).filter(Boolean).map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
  ${Object.entries(JOBS).map(([rid,list])=>{const r=D.find(x=>x.id===rid);return `<section class="sec"><div class="bar" style="margin:0 0 10px"><h3>${esc(r.name)}</h3><span><button class="btn" type="button" data-copy="${rid}">Copy for Discord</button> <button class="btn" type="button" data-clear="${rid}">Clear</button></span></div>
  <div class="scroll"><table class="as"><thead><tr><th>Boss</th>${F.map(f=>`<th>${f[1]}</th>`).join("")}</tr></thead><tbody>${list.map((b,i)=>{const k=rid+"-"+i,v=a[k]||{};return `<tr><td><b>${esc(b[0])}</b><small>${esc(b[1])}</small></td>${F.map(f=>`<td><input class="fi" list="tanks" id="a-${k}-${f[0]}" data-a="${k}" data-f="${f[0]}" value="${esc(v[f[0]]||"")}" aria-label="${esc(b[0])} ${f[1]}"></td>`).join("")}</tr>`}).join("")}</tbody></table></div>
  <p class="note" id="msg-${rid}" aria-live="polite"></p></section>`}).join("")}`;
}
function discord(rid){
  const a=store.get("tc-assign")||{},r=D.find(x=>x.id===rid);
  return `**${r.name}: assignments**\n`+JOBS[rid].map((b,i)=>{const v=a[rid+"-"+i]||{};const parts=F.filter(f=>v[f[0]]).map(f=>`${f[1]} ${v[f[0]]}`).join(" · ")||"TBD";return `• ${b[0]}: ${parts}  (${b[1]})`}).join("\n");
}
function keys(){
  const k=store.get("tc-keys")||{},n=KEYS.filter(x=>k[x[0]]).length,reps=["Neutral","Friendly","Honored","Revered","Exalted"];
  return `<div class="hd"><h2>Keys & attunements</h2><span class="meta" id="kc">${n} of ${KEYS.length} done</span></div>
  <div class="gbar" style="margin:0 0 14px"><i id="kbar" style="width:${Math.round(n/KEYS.length*100)}%;background:var(--red)"></i></div>
  <div class="bosses">${KEYS.map(x=>`<article class="boss ${k[x[0]]?"done":""}"><div class="num">${k[x[0]]?"✓":"·"}</div><div class="bt"><h4>${esc(x[1])}</h4><label><input type="checkbox" id="k-${x[0]}" data-k="${x[0]}" ${k[x[0]]?"checked":""}>Have it</label></div><div class="where">${esc(x[2])}</div><div><ul><li>${esc(x[3])}</li></ul></div></article>`).join("")}</div>
  <section class="sec" style="margin-top:12px"><h3>The Watchers reputation</h3><p class="note" style="margin:0 0 8px">This gates the back half of Barrow Deeps.</p>
  <select class="fi" id="watchers" aria-label="Watchers reputation">${reps.map(r=>`<option ${k._rep===r?"selected":""}>${r}</option>`).join("")}</select></section>`;
}

function search(q){
  q=q.toLowerCase();const hits=[];
  D.forEach(x=>{if(x.name.toLowerCase().includes(q))hits.push({h:x.id,n:x.name,t:x.meta});x.b.forEach(b=>{if(b[1].toLowerCase().includes(q))hits.push({h:x.id,n:x.name,t:b[1]+" · "+b[2]})})});
  SPECS.forEach(s=>{if((s.s+" "+s.c).toLowerCase().includes(q))hits.push({spec:s,n:s.s+" "+s.c,t:ROLE[s.r]+" guide"})});
  return `<div class="hd"><h2>Results</h2><span class="meta">${hits.length} match${hits.length===1?"":"es"} for "${esc(q)}"</span></div><div class="res">${hits.map((h,i)=>h.spec?`<a href="#spec" data-pick="${esc(h.spec.c)}|${esc(h.spec.s)}"><b>${esc(h.n)}</b><br><small>${esc(h.t)} · switches your spec</small></a>`:`<a href="#${h.h}"><b>${esc(h.n)}</b><br><small>${esc(h.t)}</small></a>`).join("")||"<p>Nothing found. Try a boss like Rattlegore or a spec like Holy Priest.</p>"}</div>`;
}

// ---- BiS with raid loot ----
const STYPE=[["raid",/Hyjal Summit|Barrow Deeps|Onyxia|Raid (drop|token)|Dreambound/,"Raid"],["craft",/working|smithing|Tailoring|Enchanting|Engineering|Alchemy/,"Crafted"],["pvp",/PvP/,"PvP"],["rep",/Exalted|Revered|Honored|League of Arathor/,"Reputation"],["vendor",/Pix Xizzix|Darkmoon/,"Vendor"],["quest",/Quest|questline/,"Quest"],["world",/World drop/,"World drop"],["dungeon",/./,"Dungeon"]];
const stype=src=>STYPE.find(t=>t[1].test(src));
const qOf=(id,n,src)=>{const L=LIX[id];if(L)return L.q;const r=IL[n];if(r)return r[1];return stype(src)[0]==="raid"?4:3};
function bisRows(list,key,own,pre){
  return list.map((it,i)=>{const [sl,n,id,src]=it,t=stype(src),k=pre+i,tok=/token/.test(src);
    return `<tr class="b-${t[0]}${own[k]?" own":""}"><th scope="row">${esc(sl)}</th><td><label class="bk"><input type="checkbox" data-bis="${k}" data-key="${esc(key)}" ${own[k]?"checked":""} aria-label="I have ${esc(n)}"> ${itemA(n,id,qOf(id,n,src))}</label></td><td><span class="st st-${t[0]}">${tok?"Raid token":t[2]}</span> <small>${srcH(src.replace(/ \(token\)$/,""))}</small></td></tr>`}).join("")}
function bisView(){
  const s=sp(),k=s.c+"|"+s.s,B=BIS[k];if(!B)return "<p>No list for this spec yet.</p>";
  const key="tc-bis-"+k,own=store.get(key)||{},f=store.get("tc-bisf")||"all";
  const nRaid=B.i.filter(x=>stype(x[3])[0]==="raid").length,have=Object.values(own).filter(Boolean).length;
  const fbtn=(v,l)=>`<button type="button" class="btn ${f===v?"on":""}" data-bisf="${v}" aria-pressed="${f===v}">${l}</button>`;
  const head=`<thead><tr><th>Slot</th><th>Item</th><th>Where from</th></tr></thead>`;
  const from=B.from&&BIS[B.from];
  return `<div class="hd"><h2>BiS with raid loot · ${esc(specName())}</h2><span class="meta">${nRaid} of ${B.i.length} slots from raids · you have <b id="bisc">${have}</b></span></div>
  ${B.pre?`<p class="note warnb">Wowhead hasn't posted raid picks for ${esc(specName())} yet, so this list is still the pre-raid best. Raid drops to chase are below it.</p>`:`<p class="note" style="margin:0 0 10px">The best item for each slot now that Onyxia's Lair, Barrow Deeps and Hyjal Summit are open. Tick what you own. Hover an item (or tap it on a phone) to see its tooltip.</p>`}
  <div class="fac facs" role="group" aria-label="Filter">${fbtn("all","All slots")}${fbtn("raid","Raid only")}${fbtn("noraid","Outside raids")}</div>
  <div class="scroll"><table class="as bis f-${f}">${head}<tbody>${bisRows(B.i,key,own,"")}</tbody></table></div>
  ${from&&B.up.length?`<section class="sec"><h3>Raid drops to chase</h3><p class="note" style="margin:0 0 8px">${B.from.split("|")[0]===s.c?`From Wowhead's ${esc(B.from.split("|").reverse().join(" "))} raid list, which uses your class's tier set and the same stats.`:`From Wowhead's ${esc(B.from.split("|").reverse().join(" "))} raid list, the closest finished list for your armor and stats. Tier tokens and weapons are left out, so check each tooltip before you roll.`}</p>
  <div class="scroll"><table class="as bis">${head}<tbody>${bisRows(B.up,key,own,"u")}</tbody></table></div></section>`:""}
  <p class="note">Source: <a href="${B.url}" target="_blank" rel="noopener">Wowhead's ${esc(specName())} BiS guide</a>, updated ${esc(B.u)}, checked against it on Dec 20, 2026. No other site has full raid lists yet: Icy Veins hasn't filled in its raid section, and Rankedboost's and Timesaver's raid tabs still show pre-raid gear. Some boss sources are still unconfirmed in Forever's data, so those just say the raid. Your pre-raid checklist is on <a href="#gear">Pre-raid gear</a>.</p>`;
}

// ---- Item tooltips ----
const LIX={};
for(const [inst,bl] of Object.entries(LOOT)){const x=D.find(z=>z.id===inst);for(const [boss,items] of bl)for(const [id,n,sl,q] of items)if(!LIX[id])LIX[id]={n,s:sl,q,src:boss+(x&&x.name!==boss?", "+x.name:"")}}
const BISBY={},BSLOT={};for(const [k,b] of Object.entries(BIS)){for(const it of [...b.i,...(b.up||[])])BSLOT[it[2]]=BSLOT[it[2]]||it[0];const n=k.split("|").reverse().join(" ");for(const it of b.i)(BISBY[it[2]]=BISBY[it[2]]||[]).includes(n)||BISBY[it[2]].push(n)}
const tip=document.createElement("div");tip.id="tip";tip.setAttribute("role","tooltip");document.body.appendChild(tip);
const TT=new Map();let whOK=true,tipEl=null,lastPtr="mouse",mx=0,my=0;
function cleanTip(html){
  const d=new DOMParser().parseFromString(html,"text/html");
  d.body.querySelectorAll("script,style,iframe,object,embed,link,meta,img,svg,form,input,button,video,audio,source,base,template").forEach(e=>e.remove());
  d.body.querySelectorAll("a").forEach(a=>{const sp=document.createElement("span");sp.className=a.className;sp.append(...a.childNodes);a.replaceWith(sp)});
  d.body.querySelectorAll("*").forEach(e=>{for(const at of [...e.attributes])if(at.name!=="class")e.removeAttribute(at.name)});
  return d.body.innerHTML;
}
function fetchTip(id){
  if(TT.has(id))return TT.get(id);if(!whOK)return Promise.resolve(null);
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),6000);
  const p=fetch(`https://nether.wowhead.com/forever/tooltip/item/${id}`,{signal:ac.signal}).then(r=>r.ok?r.json():null)
    .then(j=>j&&j.tooltip?{h:cleanTip(j.tooltip),icon:/^[a-z0-9_]+$/i.test(j.icon||"")?j.icon:"",q:+j.quality}:null)
    .catch(()=>{whOK=false;return null}).finally(()=>clearTimeout(to));
  TT.set(id,p);return p;
}
function tipExtra(id){
  const L=LIX[id],b=BISBY[id];
  return (EIX[id]?`<div class="ttx">${esc(EIX[id].x)}</div>`:"")+(L?`<div class="ttx">Drops from ${esc(L.src)}</div>`:"")+(b?`<div class="ttx ttb">BiS for ${esc(b.slice(0,3).join(", "))}${b.length>3?` and ${b.length-3} more`:""}</div>`:"")+(lastPtr==="touch"?`<div class="ttx tth">Tap again to open on Wowhead</div>`:"");
}
function tipLocal(id,a){
  const L=LIX[id],T=TIPS[id],q=(a.className.match(/\bq(\d)\b/)||[])[1]||3;
  let h=`<div class="ttn q${q}">${esc(a.textContent)}</div>`;
  if(T)h+=T[2].map(l=>Array.isArray(l)?`<div class="ttr"><span>${esc(l[0])}</span><span>${esc(l[1]||"")}</span></div>`:`<div${/^\|cff1eff00/i.test(l)?' class="q2"':""}>${esc(l.replace(/\|c[0-9a-f]{8}|\|r/gi,""))}</div>`).join("");
  else if(EIX[id])h+=`<div class="q2">${esc(EIX[id].e)}</div>`;
  else if(L)h+=`<div>${esc(L.s)}</div>`;else if(BSLOT[id])h+=`<div>${esc(BSLOT[id])}</div>`;
  return h;
}
function placeTip(){
  const r=tip.getBoundingClientRect(),W=innerWidth,H=innerHeight;let x=mx+16,y=my+18;
  if(x+r.width>W-8)x=Math.max(8,mx-r.width-16);if(y+r.height>H-8)y=Math.max(8,my-r.height-14);
  tip.style.left=x+"px";tip.style.top=y+"px";
}
function showTip(a){
  const id=+a.dataset.id;tipEl=a;
  tip.innerHTML=tipLocal(id,a)+tipExtra(id)+(whOK?`<div class="ttx ttl">Loading stats…</div>`:`<div class="ttx ttl">Full stats on Wowhead</div>`);
  tip.classList.add("on");placeTip();
  fetchTip(id).then(r=>{if(tipEl!==a)return;
    if(r){tip.innerHTML=`<div class="ttw">${r.icon?`<img class="tic" src="https://wow.zamimg.com/images/wow/icons/medium/${r.icon}.jpg" alt="">`:""}<div class="ttwh">${r.h}</div></div>`+tipExtra(id);
      const im=tip.querySelector(".tic");if(im)im.addEventListener("error",()=>im.remove());
      if(r.q>=0&&r.q<=5)a.className=a.className.replace(/\bq\d\b/,"q"+r.q);}
    else{const l=tip.querySelector(".ttl");if(l)l.textContent="Full stats on Wowhead"}
    placeTip()});
}
function hideTip(){tipEl=null;tip.classList.remove("on")}
const STAT=["","Changed for Forever","New in Forever"];
const enchFind=k=>{if(!k)return null;const [t,v]=[k.slice(0,1),k.slice(2)];return t==="S"?ENCHD[v]:t==="N"?ENCHN[v]:null};
const EIX={};for(const [n,v] of Object.entries(CONS))for(const [key,x] of Object.entries(ENCHI))if(n.includes(key))EIX[v[0]]=x;
function enchHTML(x){
  return `<div class="ttn q">${esc(x.n)}</div><div class="q2">${esc(x.e)}</div>`+
  (x.k?`<div class="ttx">Requires Enchanting ${x.k}</div>`:"")+
  (x.m.length?`<div class="ttm"><div class="ttmh">Materials</div>${x.m.map(([q,n])=>{const M=MATID[n];return `<div class="ttr"><span class="tmat">${n==="?"?`<i class="ii none"></i><i>Not yet named by sources</i>`:`${M&&IIX[M[0]]!=null?iiAt(IIX[M[0]]):""}<span class="q${M?M[1]:1}">${esc(n)}</span>`}</span><span>×${q}</span></div>`}).join("")}</div>`:"")+
  (x.x?`<div class="ttx">${esc(x.x)}</div>`:"")+(x.new?`<div class="ttx ttb">New in Forever</div>`:"");
}
function showEnch(el){
  tipEl=el;tip.innerHTML=el.dataset.ench.split(";").map(enchFind).filter(Boolean).map(enchHTML).join('<div class="ttsep"></div>');
  tip.classList.add("on");placeTip();
}
const showT=el=>el.classList.contains("ench")?showEnch(el):showTal(el);
function showTal(el){
  const [c,ti,i,r]=el.dataset.tal.split("|"),t=TAL[c][+ti].t[+i];tipEl=el;
  tip.innerHTML=`<div class="ttn q">${esc(t[0])}</div><div>${+r>=0?`Rank ${r}/${t[3]}`:`${t[3]} rank${t[3]>1?"s":""}`} · ${esc(TAL[c][+ti].n)}, row ${t[1]}</div>${t[4]?`<div class="ttx">Requires ${esc(t[4])}</div>`:""}${t[6]?`<div class="ttx ttb">${STAT[t[6]]}</div>`:""}`;
  tip.classList.add("on");placeTip();
}
document.addEventListener("pointerdown",e=>{lastPtr=e.pointerType||"mouse"},true);
document.addEventListener("mouseover",e=>{if(lastPtr==="touch")return;const tl=e.target.closest&&e.target.closest(".tal,.ench");if(tl){if(tl!==tipEl){mx=e.clientX;my=e.clientY;showT(tl)}return}const a=e.target.closest&&e.target.closest("a.it[data-id]");if(a&&a!==tipEl){mx=e.clientX;my=e.clientY;showTip(a)}});
document.addEventListener("mousemove",e=>{if(tipEl&&lastPtr!=="touch"){mx=e.clientX;my=e.clientY;placeTip()}});
document.addEventListener("mouseout",e=>{if(tipEl&&lastPtr!=="touch"&&e.target.closest&&e.target.closest("a.it,.tal,.ench")===tipEl&&!tipEl.contains(e.relatedTarget))hideTip()});
document.addEventListener("click",e=>{
  const tl=e.target.closest&&e.target.closest(".tal,.ench");
  if(tl){if(lastPtr==="touch"){const r=tl.getBoundingClientRect();mx=r.left;my=r.bottom;tipEl===tl?hideTip():showT(tl)}return}
  const a=e.target.closest&&e.target.closest("a.it[data-id]");
  if(lastPtr==="touch"&&a){if(tipEl!==a){e.preventDefault();const r=a.getBoundingClientRect();mx=r.left;my=r.bottom;showTip(a)}else hideTip();return}
  if(tipEl&&!a)hideTip();
},true);
document.addEventListener("focusin",e=>{const tl=e.target.closest&&e.target.closest(".tal,.ench");if(tl){if(lastPtr==="touch")return;const r=tl.getBoundingClientRect();mx=r.left;my=r.bottom;showT(tl);return}const a=e.target.closest&&e.target.closest("a.it[data-id]");if(a&&lastPtr!=="touch"){const r=a.getBoundingClientRect();mx=r.left;my=r.bottom;showTip(a)}});
document.addEventListener("focusout",e=>{if(e.target===tipEl)hideTip()});
addEventListener("scroll",()=>{if(tipEl&&lastPtr==="touch")hideTip()},{passive:true});
addEventListener("keydown",e=>{if(e.key==="Escape")hideTip()});


// ---- Professions ----
const PGROUP=[["Crafting",["alchemy","blacksmithing","enchanting","engineering","leatherworking","tailoring"]],["Gathering",["mining","herbalism","skinning"]],["Secondary",["cooking","first-aid","fishing"]]];
const pName=k=>(PROFS[k]||GATHER[k]).n;
const OBJ={"Black Lotus":176589,"Demonsage":566786,"Marefoil":566788,"Icecap":176588,"Ghost Mushroom":142144,"Wintersbite":2044,"Star Lotus":439762,"Moonroot":439810,"Dreamroot":439627,"Nightmare Moss":439557,"Hyjal Silphium":654624,"Heavy Thorium Vein":566779,"Rich Thorium Vein":175404,"Dark Iron Deposit":165658,"Starsilver Vein":439778,"Greater Moonstone Formation":439815,"Fool's Gold Vein":439628,"Cold Iron Deposit":439558,"Chunk of Amber":656332,"Large Chunk of Amber":656333};
function profTabs(cur){const ic=k=>(PROFS[k]||GATHER[k]).ic;
  return `<nav class="pnav" aria-label="Professions">${PGROUP.map(([g,ks])=>`<div class="pcol"><h4>${g}</h4>${ks.map(k=>`<a href="#prof-${k}" class="${k===cur?"on":""}" ${k===cur?'aria-current="page"':""}>${iIcon(ic(k))}${esc(pName(k))}</a>`).join("")}</div>`).join("")}<div class="pcol"><h4>Maps</h4><a href="#nodes" class="${cur==="nodes"?"on":""}" ${cur==="nodes"?'aria-current="page"':""}>${iIcon(13468)}Rare node finder</a></div></nav>`}
function learnCell(st){const [,, , , , ,src,lk]=st;if(src==="Known"||src==="Trainer")return `<span class="lrn">${src}</span>`;
  const m=src.match(/^(Vendor|Drop|Source unknown)\s+(.*)$/);const kind=m?m[1]:"",rest=m?m[2]:src;const it=lk.find(x=>x[0]==="i");
  return `<span class="lrn">${esc(kind)}</span> ${it?`<a href="${WH}item=${it.slice(1)}" target="_blank" rel="noopener">${esc(rest)}</a>`:esc(rest)}`}
function recSec(k){
  const R=RECIPES[k];if(!R)return "";
  const link=n=>/^Tier sets|^Neck enchants/.test(n)?`<b>${esc(n)}</b>`:`<a href="${whs(n.split(" / ")[0].replace(/ and (other|six|five).*$/,"").replace(/^Manual: /,""))}" target="_blank" rel="noopener"><b>${esc(n)}</b></a>`;
  return `<section class="sec rsrc" id="rsrc"><h3>Where to get popular and rare recipes</h3>
  ${R.vendors?`<p class="note" style="margin:0 0 4px"><b>Merchant's Favor vendors:</b> ${esc(R.vendors)}. You earn Favor by turning in Waylaid Supply crates. Most 60+ Favor recipes need Friendly or Honored.</p>`:""}
  ${R.groups.map(([g,rs])=>`<h4 class="rg">${esc(g)}</h4><div class="scroll"><table class="as rtab"><thead><tr><th>Recipe</th><th>Skill</th><th>Where</th><th>Cost</th></tr></thead><tbody>${rs.map(([n,sk,w,c,note])=>`<tr><td>${link(n)}${note?`<div class="pn">${esc(note)}</div>`:""}</td><td class="sk">${sk||"–"}</td><td>${esc(w)}</td><td class="rc${/Rare|%|rarely/.test(c+note)?" rare":""}">${esc(c)}</td></tr>`).join("")}</tbody></table></div>`).join("")}
  <p class="note">From MetaForge's vendor recipe guide, ConquestCapped's list of new Forever recipes, Warcraft Tavern's plans and patterns guides and Method's alchemy list. Classic drop sources such as the flask recipes come from player reports in Forever, so treat the boss as likely, not certain.</p></section>`;
}
function profView(k){
  if(GATHER[k])return gatherView(k);
  const P=PROFS[k],sk=+(store.get("tc-pskill-"+k)||0),hide=!!store.get("tc-phide");
  const cur=P.s.findIndex(x=>sk<x[1]);
  const rows=P.s.map((st,i)=>{const [lo,hi,name,sp,cr,M,,,note]=st;const done=sk>=hi;if(done&&hide)return "";
    return `<tr class="${i===cur?"cur":""}${done?" dn":""}"><td class="sk">${lo}–${hi}</td><td><a href="${WH}spell=${sp}" target="_blank" rel="noopener"><b>${esc(name)}</b></a> <span class="x">× ${cr}</span>${note?`<div class="pn">${esc(note)}</div>`:""}</td><td class="mats">${M.map(([q,n,id])=>`<span>${q} ${itemA(n,id,1)}</span>`).join("")}</td><td class="lc">${learnCell(st)}</td></tr>`}).join("");
  const tot={};P.s.forEach(st=>{if(sk>=st[1])return;const frac=sk>st[0]?(st[1]-sk)/(st[1]-st[0]):1;st[5].forEach(([q,n,id])=>{tot[id]=tot[id]||[n,0];tot[id][1]+=Math.ceil(q*frac)})});
  const shop=Object.entries(tot).sort((a,b)=>b[1][1]-a[1][1]);
  return `<div class="hd"><h2>Professions · ${esc(P.n)}</h2><span class="meta">Pairs with ${esc(P.pair)}</span></div>
  ${profTabs(k)}
  <p class="why">${esc(P.tip)}</p>
  <div class="pctl"><label>Your ${esc(P.n)} skill <input type="number" min="0" max="300" inputmode="numeric" id="pskill" data-prof="${k}" value="${sk||""}" placeholder="0"></label>
  <label><input type="checkbox" id="phide" ${hide?"checked":""}> Hide finished steps</label>
  ${RECIPES[k]?`<button type="button" class="jump" data-jump="rsrc">Recipe sources ↓</button>`:""}
  ${cur>=0&&sk?`<span class="pnow">Next: <b>${esc(P.s[cur][2])}</b> until ${P.s[cur][1]}</span>`:sk>=300?`<span class="pnow">Maxed out</span>`:""}</div>
  <div class="scroll"><table class="as ptab"><thead><tr><th>Skill</th><th>Make</th><th>Materials</th><th>Learn from</th></tr></thead><tbody>${rows}</tbody></table></div>
  <details class="shop"><summary>Shopping list ${sk?`from skill ${sk}`:"for 1–300"} (${shop.length} items)</summary><ul class="cols">${shop.map(([id,[n,q]])=>`<li><b>${q}</b> ${itemA(n,+id,1)}</li>`).join("")}</ul><p class="note">Counts assume every craft gives a point; expect a few extra crafts once recipes turn yellow.</p></details>
  ${recSec(k)}
  <p class="note">Steps from Wowhead's <a href="https://www.wowhead.com/forever/profession-leveling-guides/${k}" target="_blank" rel="noopener">Tried &amp; Tested in Forever ${esc(P.n)} guide</a> (updated ${esc(P.u)}), which is checked against Forever's data. Forever moved when many recipes turn grey, so Classic guides can stall. Train the next rank as soon as you can.</p>`;
}
function gatherView(k){
  const G=GATHER[k];const nodeType=k==="mining"?"ore":k==="herbalism"?"herb":"";
  return `<div class="hd"><h2>Professions · ${esc(G.n)}</h2><span class="meta">Leveling 1–300</span></div>
  ${profTabs(k)}
  <p class="why">${esc(G.intro)}</p>
  <div class="scroll"><table class="as ptab"><thead><tr><th>Skill</th><th>${k==="skinning"?"Beasts":k==="fishing"?"How":"Gather"}</th><th>Alliance</th><th>Horde</th></tr></thead><tbody>${G.route.map(r=>`<tr><td class="sk">${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${r[3]==="Same"?`<span class="mute">Same as Alliance</span>`:esc(r[3])}</td></tr>`).join("")}</tbody></table></div>
  <section class="sec"><h3>Good to know</h3><ul>${G.extra.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section>
  ${G.veins?`<section class="sec"><h3>Vein skill colours</h3><p class="note" style="margin:0 0 6px">Orange until the first number after it, then yellow, green and grey. Gaining skill stops at grey.</p><div class="scroll"><table class="as"><thead><tr><th>Vein</th><th>Orange</th><th>Yellow</th><th>Green</th><th>Grey</th></tr></thead><tbody>${G.veins.map(v=>`<tr><th scope="row">${esc(v[0])}</th>${v.slice(1).map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`:""}
  ${nodeType?`<p><a class="vid" href="#nodes">Rare ${nodeType==="ore"?"ore":"herb"} spawn points and coordinates →</a></p>`:""}
  <p class="note">Sources: ${G.src.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}.</p>`;
}
const ZMAP={"Mount Hyjal":"mount-hyjal","Burning Steppes":"burning-steppes","Eastern Plaguelands":"eastern-plaguelands","Winterspring":"winterspring","Silithus":"silithus","The Hinterlands":"the-hinterlands","Feralas":"feralas","Ashenvale":"ashenvale","Duskwood":"duskwood","Alterac Mountains":"alterac-mountains","Desolace":"desolace","Azshara":"azshara","Western Plaguelands":"western-plaguelands","Un'Goro Crater":"ungoro-crater","Searing Gorge":"searing-gorge","Teldrassil":"teldrassil"};
function nodesView(){
  const cur=store.get("tc-node")||"Black Lotus",n=NODES.find(x=>x[0]===cur)||NODES[0];
  const [name,type,skill,ic,note,zones]=n;
  const zs=Object.entries(zones).map(([z,c])=>[z,c.split(" ").map(p=>p.split(",").map(Number))]).sort((a,b)=>b[1].length-a[1].length);
  const zsel=(store.get("tc-nzone")||{})[name],zi=Math.max(0,zs.findIndex(z=>z[0]===zsel)),[zn,pts]=zs[zi];
  const chip=x=>`<button type="button" class="nchip ${x[0]===n[0]?"on":""}" data-node="${esc(x[0])}" aria-pressed="${x[0]===n[0]}">${x[3]?iIcon(x[3]):""}${esc(x[0])}</button>`;
  const total=zs.reduce((a,z)=>a+z[1].length,0);
  return `<div class="hd"><h2>Rare node finder</h2><span class="meta">Spawn points on the zone map</span></div>
  ${profTabs("nodes")}
  <div class="nsel"><div><span>Herbs</span><div class="nchips">${NODES.filter(x=>x[1]==="herb").map(chip).join("")}</div></div><div><span>Ore</span><div class="nchips">${NODES.filter(x=>x[1]==="ore").map(chip).join("")}</div></div></div>
  <section class="nbox">
   <div class="nhead"><h3>${ic?iIcon(ic):""}${esc(name)} <small>${skill>1?`${type==="ore"?"Mining":"Herbalism"} ${skill}`:"Any skill"} · ${total} spawn points</small></h3><p>${esc(note)}</p></div>
   <div class="ztabs" role="tablist" aria-label="Zones">${zs.map(([z,p],i)=>`<button type="button" role="tab" aria-selected="${i===zi}" class="${i===zi?"on":""}" data-nzone="${esc(z)}">${esc(z)} <small>${p.length}</small></button>`).join("")}</div>
   <div class="nmap"><div class="nimg">${ZMAP[zn]?`<img src="maps/${ZMAP[zn]}.jpg" alt="Map of ${esc(zn)}" width="772" height="515">`:`<div class="nomap"></div>`}${pts.map(([x,y])=>`<button type="button" class="pin" style="left:${x}%;top:${y}%" data-xy="${x}, ${y}" aria-label="${esc(zn)} ${x}, ${y}"></button>`).join("")}</div><div class="pinfo" id="pinfo" aria-live="polite">${pts.length} spots in ${esc(zn)}. Hover or tap a dot for its coordinates.</div></div>
   <div class="nact"><button type="button" class="btn way" data-way="${esc(zn)}">Copy ${pts.length} /way waypoints</button><textarea class="wayt" readonly hidden aria-label="Waypoints for ${esc(zn)}">${pts.map(p=>`/way ${zn} ${p[0]} ${p[1]}`).join("\n")}</textarea>
   <a class="btn" href="${WH}object=${OBJ[name]}" target="_blank" rel="noopener">Open on Wowhead ↗</a></div>
   <details><summary>All ${pts.length} coordinates in ${esc(zn)}</summary><p class="crd">${pts.map(p=>p.join(", ")).join(" · ")}</p></details>
   <p class="note">Only some spawn points are active at a time, so fly a loop through the zone rather than camping one spot. The /way lines work with the TomTom addon.</p>
  </section>
  <section class="sec"><h3>Where the common high-level nodes are thickest</h3><div class="scroll"><table class="as"><thead><tr><th>Node</th><th>Skill</th><th>Best zones (spawn points)</th></tr></thead><tbody>${NODEC.map(([t,nm,skl,ic2,zz])=>`<tr><th scope="row">${iIcon(ic2)}${esc(nm)}</th><td>${skl}</td><td>${zz.map(([z,c])=>`${esc(z)} <span class="cn">${c}</span>`).join(", ")}</td></tr>`).join("")}</tbody></table></div></section>
  <p class="note">Spawn points from Wowhead's WoW Forever object database, merged where closer than about 2 map units and rounded to whole coordinates. Zone maps: World of Warcraft © Blizzard Entertainment, via Wowhead.</p>`;
}
function pinInfo(pn){const i=$("#pinfo");if(!i)return;document.querySelectorAll(".pin.sel").forEach(x=>x.classList.remove("sel"));pn.classList.add("sel");const z=pn.getAttribute("aria-label").replace(/ [\d.]+, [\d.]+$/,"");i.innerHTML=`<b>${esc(pn.dataset.xy)}</b> · /way ${esc(z)} ${esc(pn.dataset.xy.replace(",",""))}`}
document.addEventListener("mouseover",e=>{const pn=e.target.closest&&e.target.closest(".pin");if(pn)pinInfo(pn)});
function show(){
  const id=(location.hash||"#home").slice(1);
  const x=D.find(z=>z.id===id),v=V[id],pk=id.startsWith("prof-")&&(PROFS[id.slice(5)]||GATHER[id.slice(5)])?id.slice(5):id==="prof"?(store.get("tc-prof")||"alchemy"):"";
  if(pk)store.set("tc-prof",pk);
  {const ci=["Warrior","Paladin","Hunter","Rogue","Priest","Shaman","Mage","Warlock","Druid"].indexOf(prof.c),el=$("#cicon");if(el){el.style.backgroundPosition=(ci<0?0:ci*12.5)+"% 0";el.setAttribute("aria-label",prof.c+" class icon");el.title=prof.c}}
  pickers();nav(x?x.id:pk?"prof":id==="nodes"?"nodes":v?id:"home");
  $("#view").innerHTML=x?inst(x):pk?profView(pk):id==="nodes"?nodesView():id==="spec"?specView():id==="gear"?gearView():id==="gold"?goldView():id==="builds"?buildsView():id==="consumes"?consumesView():id==="bis"?bisView():id==="assignments"?assign():id==="keys"?keys():home();
  if(x)store.set("tc-last",x.id);
  $("#q").value="";
}

$("#cls").addEventListener("change",e=>{prof={c:e.target.value,s:SPECS.find(x=>x.c===e.target.value).s};store.set("wf-profile",prof);show()});
$("#spc").addEventListener("change",e=>{prof={c:prof.c,s:e.target.value};store.set("wf-profile",prof);show()});
$("#view").addEventListener("change",e=>{
  const t=e.target;
  if(t.matches('input[type=checkbox][data-i]')){const id=(location.hash||"").slice(1),x=D.find(z=>z.id===id);if(!x)return;let d=store.get("tc-done-"+id)||[];const i=+t.dataset.i;d=t.checked?[...new Set([...d,i])]:d.filter(v=>v!==i);store.set("tc-done-"+id,d);t.closest(".boss").classList.toggle("done",t.checked);const n=x.b.filter(b=>b[5]!=="step").length,k=x.b.filter((b,j)=>d.includes(j)&&b[5]!=="step").length;$("#prog").textContent=`${k} of ${n} done`}
  if(t.dataset.g){const o=store.get("tc-gear")||{};o[t.dataset.g]=t.checked;store.set("tc-gear",o)}
  if(t.dataset.bis){const o=store.get(t.dataset.key)||{};o[t.dataset.bis]=t.checked;store.set(t.dataset.key,o);const c=$("#bisc");if(c)c.textContent=Object.values(o).filter(Boolean).length;t.closest("tr").classList.toggle("own",t.checked)}
  if(t.dataset.g2){const o=store.get(t.dataset.key)||{};o[t.dataset.g2]=t.checked;store.set(t.dataset.key,o)}
  if(t.dataset.k){const o=store.get("tc-keys")||{};o[t.dataset.k]=t.checked;store.set("tc-keys",o);t.closest(".boss").classList.toggle("done",t.checked);t.closest(".boss").querySelector(".num").textContent=t.checked?"✓":"·";const n=KEYS.filter(x=>o[x[0]]).length;$("#kc").textContent=`${n} of ${KEYS.length} done`;$("#kbar").style.width=Math.round(n/KEYS.length*100)+"%"}
  if(t.id==="phide"){store.set("tc-phide",t.checked);show();return}
  if(t.id==="watchers"){const o=store.get("tc-keys")||{};o._rep=t.value;store.set("tc-keys",o)}
});
$("#view").addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="pskill"){clearTimeout(window.__pst);window.__pst=setTimeout(()=>{const v=Math.max(0,Math.min(300,+t.value||0));store.set("tc-pskill-"+t.dataset.prof,v);show();const n=$("#pskill");if(n)n.focus()},500);return}
  if(!t.dataset.a)return;const a=store.get("tc-assign")||{};
  if(t.dataset.a==="_roster"){a._roster=t.value;$("#tanks").innerHTML=t.value.split(",").map(n=>n.trim()).filter(Boolean).map(n=>`<option value="${esc(n)}">`).join("")}else{a[t.dataset.a]={...(a[t.dataset.a]||{}),[t.dataset.f]:t.value}}
  store.set("tc-assign",a);
});
$("#view").addEventListener("click",async e=>{
  const bf=e.target.closest("[data-bisf]");if(bf){store.set("tc-bisf",bf.dataset.bisf);show();return}
  const nd=e.target.closest("[data-node]");if(nd){store.set("tc-node",nd.dataset.node);show();return}
  const nz=e.target.closest("[data-nzone]");if(nz){const o=store.get("tc-nzone")||{};o[store.get("tc-node")||"Black Lotus"]=nz.dataset.nzone;store.set("tc-nzone",o);show();return}
  const pn=e.target.closest(".pin");if(pn){pinInfo(pn);return}
  const wy=e.target.closest("[data-way]");if(wy){const ta=wy.nextElementSibling;let ok=false;try{await navigator.clipboard.writeText(ta.value);ok=true}catch(err){}
    if(ok){wy.textContent="Copied ✓";setTimeout(()=>wy.textContent="Copy /way waypoints",1600)}else{ta.hidden=false;ta.focus();ta.select();wy.textContent="Select all and copy"}return}
  const fb=e.target.closest("[data-fac]");if(fb){store.set("tc-fac",fb.dataset.fac);show();return}
  if(e.target.closest("#reset")){store.set("tc-done-"+location.hash.slice(1),[]);show();return}
  const pk=e.target.closest("[data-pick]");if(pk){const [c,s]=pk.dataset.pick.split("|");prof={c,s};store.set("wf-profile",prof);if(pk.tagName==="BUTTON")show()}
  const m=e.target.closest(".map");if(m){$("#lbi").src=m.dataset.img;$("#lb").classList.add("on");$("#lbx").focus()}
  const c=e.target.closest("[data-copy]"),cl=e.target.closest("[data-clear]");
  if(c){const rid=c.dataset.copy,txt=discord(rid),msg=$("#msg-"+rid);try{await navigator.clipboard.writeText(txt);msg.textContent="Copied. Paste it into Discord."}catch(err){msg.innerHTML="";const ta=document.createElement("textarea");ta.className="fi";ta.rows=6;ta.value=txt;ta.readOnly=true;msg.append("Copy this:",ta);ta.select()}}
  if(cl){const rid=cl.dataset.clear,a=store.get("tc-assign")||{};Object.keys(a).filter(k=>k.startsWith(rid+"-")).forEach(k=>delete a[k]);store.set("tc-assign",a);show()}
});
const close=()=>$("#lb").classList.remove("on");
$("#lbx").addEventListener("click",close);
$("#lb").addEventListener("click",e=>{if(e.target.id==="lb")close()});
addEventListener("keydown",e=>{if(e.key==="Escape")close()});
$("#q").addEventListener("input",e=>{const q=e.target.value.trim();if(q.length<2){const v=e.target.value;show();$("#q").value=v;return}nav("");$("#view").innerHTML=search(q)});
addEventListener("hashchange",()=>{$("#nav").classList.remove("open");$("#mtog").setAttribute("aria-expanded","false");show()});
document.addEventListener("click",e=>{const j=e.target.closest("[data-jump]");if(j){const t=document.getElementById(j.dataset.jump);if(t)t.scrollIntoView({behavior:"smooth",block:"start"});return}const b=e.target.closest("[data-nsrc]");if(b){store.set("tc-nsrc",b.dataset.nsrc);show()}});
$("#mtog").addEventListener("click",()=>{const o=$("#nav").classList.toggle("open");$("#mtog").setAttribute("aria-expanded",o)});
$("#nav").addEventListener("toggle",e=>{const d=e.target;if(!d.dataset||!d.dataset.grp)return;const s=new Set(store.get("tc-nav")||[]);d.open?s.add(d.dataset.grp):s.delete(d.dataset.grp);store.set("tc-nav",[...s])},true);
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add("anim")));
addEventListener("claude:export",e=>e.detail.setRows("#view",D.flatMap(x=>x.b.map((b,i)=>{const R=roleNotes(x,i,b);return {Instance:x.name,Step:b[0],Boss:b[1],Where:b[2],Tank:R.tank.join(" "),Healer:R.heal.join(" "),DPS:R.dps.join(" ")}}))));
show();
}
