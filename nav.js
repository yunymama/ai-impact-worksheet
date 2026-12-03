// 학생용 활동지 위쪽 메뉴: 활동지끼리 오가고 '우리 모둠 활동지'로 갈 수 있어요.
const PAGES=[["index.html","1차시 · 의사결정 영향"],["compare.html","1차시 · 사례 비교"],["datasearch.html","2차시 · 데이터 검색"],["measure.html","2차시 · 정리 틀"],["design.html","5차시 · 웹앱 설계"],["plan.html","6차시 · 기획서"],["ux.html","7차시 · UI/UX 기획"],["build.html","8차시 · 웹앱 만들기"],["final.html","10차시 · 최종 점검"],["rubric.html","🌟 상호평가"],["pledge.html","12차시 · 시민 다짐"],["benchmark.html","🔎 벤치마킹"],["quiz.html","🧩 복습 퀴즈"],["my.html","📂 우리 모둠 활동지"]];
const here=(location.pathname.split("/").pop()||"index.html");
const css=`.snav{background:#14204a;padding:0 max(2vw,10px)}.snav .in{max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:0 2px}
.snav a{flex:none;display:inline-flex;align-items:center;min-height:42px;padding:0 8px;color:#c9d2e8;text-decoration:none;font:600 14px "Noto Sans KR",sans-serif;border-bottom:3px solid transparent;white-space:nowrap}
.snav a:hover{color:#fff}.snav a[aria-current=page]{color:#fff;border-bottom-color:#EC6C1F}.snav a.my{margin-left:auto;color:#ffd9bf}
.snav a:focus-visible{outline:3px solid #EC6C1F;outline-offset:-3px}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const nav=document.createElement("nav");nav.className="snav";nav.setAttribute("aria-label","활동지 메뉴");
nav.innerHTML=`<div class="in">${PAGES.map(([p,t])=>`<a href="${p}" class="${p==="my.html"?"my":""}"${p===here?' aria-current="page"':""}>${t}</a>`).join("")}</div>`;
document.body.prepend(nav);
// 지금 쓰는 수업 코드를 다른 활동지로 넘겨 줘요.
nav.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;
  const el=document.getElementById("classCode"),c=((el&&el.value)||new URLSearchParams(location.search).get("class")||"").trim();
  if(c){const u=new URL(a.getAttribute("href"),location.href);u.searchParams.set("class",c.slice(0,30));a.href=u.href}});
// 제출한 수업 코드를 기억해 두었다가 '내 활동지'에서 찾아요.
export function rememberClass(code){try{const c=String(code||"").trim();if(!c)return;const k="ai-my-classes",a=JSON.parse(localStorage.getItem(k)||"[]").filter(x=>x!==c);a.push(c);localStorage.setItem(k,JSON.stringify(a.slice(-20)))}catch(e){}}
