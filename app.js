const categories=[
["FPS / TPS","无畏契约","2500h+","和平精英（两年）、漫威争锋、三角洲行动","从枪械手感、TTK 与地图控制看信息博弈，关注经济系统、英雄分工、技能与枪法的平衡，以及搜打撤中的风险收益和团队协作。",null],
["RPG / 卡牌养成","阴阳师","五年","鸣潮（开服体验）","跟踪角色养成与抽卡资源的分配，关注版本活动如何影响内容消耗、用户留存与长线商业化。",551170],
["MOBA","王者荣耀","长期体验","","从分路节奏与英雄克制切入，观察团战决策、资源置换和版本变化下的竞技平衡。",null],
["模拟经营","Dinkum（金垦小镇）","深度体验","星露谷物语、双点系列、过山车之星、动物园之星、学园构想家、东方夜雀食堂","关注资源生产、NPC 社交与经营反馈，观察布局优化怎样改变阶段性目标。",1062520],
["开放世界 / 生存建造","幻兽帕鲁","100h+","鸣潮、木筏、饥荒","从探索密度与地图引导出发，观察生存压力、科技解锁、资源链与自动化成长循环。",1623730],
["策略 / 卡牌","文明","100h","冰汽时代、小丑牌","关注资源调度与决策成本，分析随机性、策略构筑、风险收益及压力反馈。",null]];
categories.forEach(([type,name,time,others,focus,id],i)=>{
 const card=document.createElement("div");card.className="slide";
 const cover=["valorant","onmyoji","honor","dinkum","palworld","civ"][i];
 card.style.backgroundImage="linear-gradient(0deg,#080a09db,transparent 78%),url(covers/"+cover+".jpg)";
 card.innerHTML="<small>"+type+"</small><strong>"+name+"</strong><span>"+time+"</span><a href='#cat"+i+"'>查看品类笔记 ↗</a>";album.append(card);
 grid.insertAdjacentHTML("beforeend","<article id='cat"+i+"'><small>"+type+"</small><h3>"+name+"</h3><b>"+time+"</b><p>"+focus+"</p>"+(others?"<small>其他体验</small><div>"+others+"</div>":"")+"</article>");
});
function index(){return Math.max(0,Math.min(categories.length-1,Math.round(album.scrollLeft/(album.children[1].offsetLeft-album.children[0].offsetLeft))))}
function move(delta){const i=(index()+delta+categories.length)%categories.length;album.scrollTo({left:album.children[i].offsetLeft-album.firstChild.offsetLeft,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}
prev.onclick=()=>move(-1);next.onclick=()=>move(1);album.onkeydown=e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();move(e.key==="ArrowLeft"?-1:1)}};album.onscroll=()=>positionLabel();function positionLabel(){Array.from(album.children).forEach((card,i)=>card.classList.toggle("active",i===index()));document.getElementById("position").textContent=(index()+1)+" / 6　游戏相册"}positionLabel();
const notes=[
["游戏拆解案示例 · 无畏契约的回合经济","拆解问题：上一回合的结果如何影响下一回合的团队决策？","观察单位为连续两个回合。记录各队员可用资金、购买选择与保留装备，再对照队伍是否选择同步强起或集体节省。复盘时区分购买决策与交火执行，避免只凭胜负评价策略。"],
["同类游戏对比示例 · 无畏契约 × 漫威争锋","比较维度：技能怎样改变团队推进的时机？","在《无畏契约》中观察侦察与遮蔽如何为首次交火创造窗口。在《漫威争锋》中观察前排承压、支援与输出如何配合推进。可分别截取一次进点过程，标记信息出现、技能投入、队友跟进三个时间点。"],
["策划资料模板 · 系统设计与验证","设计目标 → 玩家决策 → 资源流转 → 验证方法","以经营系统为例，先列出生产输入与产出，再记录一次扩建要放弃的其他用途。用首次扩建耗时、库存积压量和玩家选择理由检验节奏，保留版本号与调整记录。"]];
for(const [title,lead,body] of notes)docs.insertAdjacentHTML("beforeend","<details><summary>"+title+"</summary><h3>"+lead+"</h3><p>"+body+"</p></details>");

let lastWheel=0;
album.addEventListener("wheel",event=>{
 if(event.ctrlKey || Math.abs(event.deltaY)<=Math.abs(event.deltaX))return;
 const step=Math.sign(event.deltaY);
 if(index()+step<0 || index()+step>=categories.length)return;
 event.preventDefault();
 if(Date.now()-lastWheel>450){lastWheel=Date.now();move(step)}
},{passive:false});
