// 교사용 페이지와 '내 활동지' 페이지가 함께 쓰는 활동지 정보와 자세히 보기 화면
export const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const E=v=>esc(v)||"<span style='color:var(--muted)'>-</span>";
export const dl=pairs=>`<dl>${pairs.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join("")}</dl>`;
export const fmt=ts=>ts&&ts.toDate?ts.toDate().toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"numeric",minute:"2-digit"}):"";
export const QT=["Q1. 누구에게 이익이 되는가? (편리함)","Q2. 누구에게 불리할 수 있는가? (공정성)","Q3. 판단 근거를 설명할 수 있는가? (투명성)","Q4. 오류가 발생하면 누가 책임지는가? (책임성)"];
export function checks(d,labels){return `<dl><dt>스스로 점검</dt><dd>${labels.map((c,i)=>((d.checks||[])[i]?"✅ ":"⬜ ")+c).join("\n")}</dd></dl>`}
export const DETAILS={
  impact:{session:"1차시",name:"AI 의사결정의 영향",col:"worksheets",page:"index.html",key:"ai-impact-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.cardName||"사례 미선택"}`,
    detail:d=>dl([["분야",d.cat],["AI의 역할",d.role],["활용 데이터",d.data]])+
      QT.map((t,i)=>`<div class="qa"><b>${t}</b><p>${E((d.q||[])[i])}</p>${(d.qw||[])[i]?`<small>맡은 사람: ${esc(d.qw[i])}</small>`:""}</div>`).join("")+
      dl([["결론",d.verdict],["이유",d.why],["필요한 규칙",d.rule]])+checks(d,["데이터와 역할을 말할 수 있다","이익·불리한 사람을 모두 찾았다","판단 근거의 중요성을 말할 수 있다","책임에 대한 모둠 의견을 정했다","모두 한 가지 이상 의견을 냈다"])},
  compare:{session:"1차시",name:"AI 사례 비교·분석",col:"comparisons",page:"compare.html",key:"ai-compare-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.newName||"사례 미입력"}`,
    detail:d=>dl([["찾은 사례",d.newName],["찾은 곳",d.newSource],["문제와 해결",d.newDesc],["분야",d.cat],["분류 이유",d.catWhy]])+
      `<table style="margin:4px 0 16px"><thead><tr><th></th><th>기존: ${E(d.baseName)}</th><th>새: ${E(d.newName)}</th></tr></thead><tbody>
       <tr><th>활용 데이터</th><td>${E(d.baseData)}</td><td>${E(d.newData)}</td></tr><tr><th>AI의 역할</th><td>${E(d.baseRole)}</td><td>${E(d.newRole)}</td></tr><tr><th>사회적 효과</th><td>${E(d.baseEffect)}</td><td>${E(d.newEffect)}</td></tr></tbody></table>`+
      dl([["공통점",d.same],["차이점",d.diff],["윤리 문제",(d.ethics||[]).join(", ")],["설명",d.ethicsWhy],["줄이는 방법",d.fix],["알게 된 점",d.learned]])+checks(d,["사례를 1개 더 찾았다","분야를 이유와 함께 분류했다","데이터·역할·효과를 비교했다","윤리 문제를 1가지 이상 제시했다"])},
  search:{session:"2차시",name:"공공데이터 검색 실습",col:"datasearches",page:"datasearch.html",key:"ai-datasearch-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.area||"영역 미선택"}`,
    detail:d=>dl([["관심 영역",d.area],["궁금한 문제",d.topic],["키워드",(d.keywords||[]).join(", ")]])+
      (d.ds||[]).map((x,i)=>`<div class="qa"><b>데이터 ${i+1}. ${E(x.name)}</b><p>${E(x.org)} · ${E(x.fmt)} · 수정일 ${E(x.date)}${x.url&&/^https?:\/\//.test(x.url)?` · <a href="${esc(x.url)}" target="_blank" rel="noopener">열기 ↗</a>`:""}</p><p>${E(x.use)}</p><small>점검: ${["관련성","최신성","분석 가능한 형식","측정 항목"].filter((c,j)=>(x.crit||[])[j]).join(", ")||"-"}</small></div>`).join("")+
      dl([["열어 본 데이터",((d.ds||[])[+d.pick||0]||{}).name],["행의 의미",d.rowMean],["열(항목)",d.cols],["기간·단위",d.meta],["설명할 문제",d.explain],["더 필요한 데이터",d.more]])+checks(d,["관심 영역을 골랐다","키워드로 검색했다","데이터 정보를 기록했다","설명할 문제를 작성했다"])},
  measure:{session:"2차시",name:"우리 팀 정리 틀 · 프롬프트",col:"measures",page:"measure.html",key:"ai-measure-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.problem||"문제 미입력"}`,
    detail:d=>dl([["우리 문제",d.problem],["나타낼 방법",(d.kinds||[]).join(", ")],["보완 질문",d.fix],["사용 데이터",d.data],["확인할 지표",d.indicator],["요청할 분석",d.request],["결과 형식",(d.formats||[]).join(", ")]])+
      `<div class="qa"><b>우리 팀 프롬프트${d.edited?" (직접 고침)":""}</b><p>${E(d.prompt)}</p></div>`+
      dl([["사용한 AI",d.tool],["핵심 패턴",d.patterns],["추가로 볼 데이터",d.aiMore],["의심스러운 점",d.verify]])+checks(d,["숫자·빈도·위치·시간·변화량으로 표현 확인","관련 데이터를 찾을 수 있는지 검토","의견뿐인 부분은 보완 질문 작성","정리 틀로 프롬프트 작성"])},
  design:{session:"5차시",name:"나의 웹앱 설계 (개인)",col:"designs",page:"design.html",key:"ai-design-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.app||"앱 이름 미입력"}`,
    detail:d=>{const L=a=>(a||[]).map(x=>String(x||"").trim());
      return dl([["웹앱 이름",d.app],["사용자",d.user],["해결할 문제",d.problem],["할 수 있게 되는 일",d.purpose]])+
      `<div class="qa"><b>기본 구조</b><p>${["사용자","기능","입력","처리","출력"].map((h,i)=>`${h}: ${E(L(d.st)[i])}`).join("\n")}</p></div>`+
      `<div class="qa"><b>기능 요구사항</b><p>${L(d.reqs).filter(Boolean).map((r,i)=>`${i+1}. ${esc(r)}`).join("\n")||E("")}</p></div>`+
      `<div class="qa"><b>화면 구조</b><p>${["위","가운데","아래","결과 화면"].map((h,i)=>`${h}: ${E(L(d.screen)[i])}`).join("\n")}</p></div>`+
      `<div class="qa"><b>기능 구조 (사용자 행동 → 웹앱 반응)</b><p>${L(d.fu).map((u,i)=>[u,L(d.fw)[i]]).filter(([u,w])=>u||w).map(([u,w])=>`${esc(u)} → ${esc(w)}`).join("\n")||E("")}</p></div>`+
      `<div class="qa"><b>데이터 구조</b><p>${L(d.dn).map((n,i)=>[n,L(d.dv)[i]]).filter(([n,v])=>n||v).map(([n,v])=>`${esc(n)}: ${esc(v)}`).join("\n")||E("")}</p></div>`+
      `<div class="qa"><b>1차 프롬프트${d.edited?" (직접 고침)":""}</b><p>${E(d.prompt)}</p></div>`+
      dl([["사용한 도구",d.tool],["결과 검증",["요구사항 동작","버튼 반응","결과 표시","화면 배치","저장 유지"].map((c,i)=>((d.vc||[])[i]?"✅ ":"⬜ ")+c).join("  ")],["찾은 문제",d.r1],["수정 프롬프트",d.p2],["나아진 점",d.r2],["배움 정리",d.reflect]])+
      checks(d,["기능 요구사항 3개 이상","화면·기능·데이터 구조 설계","1차·수정 프롬프트 작성","수정 전후 비교 기록"])}},
  plan:{session:"6차시",name:"프로젝트 기획서",col:"plans",page:"plan.html",key:"ai-plan-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.topic||"주제 미입력"}`,
    detail:d=>{const T=v=>String(v||"").trim(),R=["기획자","디자이너","프롬프트 엔지니어","테스터"],P=["모두 의견 내기","AI 결과 검토 후 사용","파일 이름 규칙","갈등은 사용자 기준"];
      const roles=(d.roles||[]).map((r,i)=>r&&T(r.n)?`${R[i]}: ${T(r.n)}${T(r.j)?` (${T(r.j)})`:""}`:"").filter(Boolean).join("\n");
      return dl([["프로젝트 주제",d.topic],["문제 정의",[d.du,d.ds,d.dc,d.dn].map(T).filter(Boolean).join(" ")],["대상 사용자",d.du]])+
      `<div class="qa"><b>문제를 찾은 과정</b><p>관찰: ${E([...(d.obsSchool||[]),...(d.obsLocal||[])].join(", "))}\n문장: ${E([d.who,d.when,d.where,d.hard].map(T).filter(Boolean).join(" "))}\n기준: ${["사회적 영향","지속가능성","기술 활용"].map((h,i)=>h+" "+"★".repeat((d.crit||[])[i]||0)).join(" · ")}\n실천 가능성: ${E(d.doable)}</p></div>`+
      `<div class="qa"><b>팀 역할 분담</b><p>${roles?esc(roles):E("")}</p><small>약속: ${P.filter((_,i)=>(d.promises||[])[i]).join(", ")||"-"}${T(d.myRule)?" · "+esc(d.myRule):""}</small></div>`+
      (d.bm||[]).filter(b=>b&&T(b.name)).map((b,i)=>`<div class="qa"><b>유사 서비스 ${i+1}. ${esc(b.name)}${/^https?:\/\//.test(b.url||"")?` <a href="${esc(b.url)}" target="_blank" rel="noopener">열기 ↗</a>`:""}</b><p>대상: ${E(b.target)} · 기능: ${E(b.func)}\n장점: ${E(b.good)}\n한계: ${E(b.limit)}</p></div>`).join("")+
      dl([["차별화 방향",(d.dkinds||[]).join(", ")],["차별화 전략",d.strat],["기술 요소",(d.tech||[]).join(", ")],["해결 아이디어",d.idea],["기대 효과",d.effect]])+
      checks(d,["문제가 누구에게 왜 중요한지 말할 수 있다","역할과 책임이 정해졌다","유사 서비스의 장점·한계를 찾았다","기획서 필수 항목 7가지를 채웠다"])}},
  ux:{session:"7차시",name:"UI/UX 서비스 기획안",col:"uxplans",page:"ux.html",key:"ai-ux-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.svc||"서비스 이름 미입력"}`,
    detail:d=>{const T=v=>String(v||"").trim(),U=d.users||[],ul=u=>[u.type==="기타"?T(u.etc)||"기타":u.type,T(u.name)].filter(Boolean).join(" · ");
      const users=U.map((u,i)=>u?`<div class="qa"><b>사용자 ${i+1}: ${esc(ul(u))||"-"}</b><p>생활 환경: ${E(u.env)} · 디지털: ${E(u.digital)}\n언제·어디서: ${E(u.when)}\n원하는 도움: ${E(u.wish)}</p></div>`:"").join("");
      const scr=["첫 화면","정보 확인 화면","해결 제안 화면"].map((h,i)=>{const s=(d.screens||[])[i]||{};return `${h} — 상단: ${T(s.t)||"-"} / 중심: ${T(s.m)||"-"} / 하단: ${T(s.b)||"-"}`}).join("\n");
      const fl=(d.flows||[]).map((f,i)=>`${esc(ul(U[i]||{})||"사용자 "+(i+1))}: ${esc(((f&&f.steps)||[]).filter(T).join(" → "))||"-"}`).join("\n");
      return dl([["서비스 이름",d.svc]])+users+dl([["겪는 문제",d.need],["원하는 해결",d.want],["서비스 가치",d.value]])+
      `<div class="qa"><b>사용자 시나리오</b><p>상황: ${E(d.sSit)}\n사용 과정: ${E(d.sUse)}\n기대 결과: ${E(d.sResult)}</p></div>`+
      `<div class="qa"><b>화면 설계</b><p>${esc(scr)}</p></div>`+
      dl([["공공데이터",d.dset],["입력",d.din],["처리",d.dproc],["출력",d.dout],["AI·API",d.noAI?"쓸 수 없음":"사용"]])+
      `<div class="qa"><b>화면 흐름도</b><p>${fl||E("")}</p><small>오류·보완: ${E(d.errFlow)}</small></div>`+
      checks(d,["핵심 사용자 분명","문제와 기능 연결","세 화면 역할 분명","화면 이동 단순","입력·처리·출력 구체적","데이터·AI 역할 드러남"])}},
  build:{session:"8차시",name:"웹앱 기본 구조 만들기",col:"builds",page:"build.html",key:"ai-build-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.svc||"웹앱 이름 미입력"}`,
    detail:d=>{const T=v=>String(v||"").trim(),L=a=>(a||[]).map(T);
      const RC=["제목·설명이 문제를 담음","처음 봐도 목적을 앎","문제와 데이터 근거 연결","메뉴·카드·버튼·입력창 있음","버튼이 예상대로 움직임","빠진 기능 찾음","글자·간격·색 대비","화면이 복잡하지 않음","휴대폰에서 안 깨짐"];
      const TS=["화면 구조","버튼·메뉴","콘텐츠","사용자 경험"];
      const cards=(d.cards||[]).filter(c=>c&&(T(c.t)||T(c.v))).map((c,i)=>`${i+1}) ${T(c.t)||"-"}: ${T(c.v)||"?"}`).join("\n");
      const fx=(d.fixes||[]).filter(f=>f&&(T(f.where)||T(f.prompt))).map((f,i)=>`<div class="qa"><b>수정 ${i+1}. ${E(f.where)}</b><p>문제: ${E(f.what)}\n프롬프트: ${E(f.prompt)}</p></div>`).join("");
      return dl([["웹앱 이름",d.svc],["플랫폼",d.tool]])+
      `<div class="qa"><b>기본 구조</b><p>${["메인 화면","네비게이션","콘텐츠 영역","상호작용 요소"].map((h,i)=>`${h}: ${E(L(d.st)[i])}`).join("\n")}</p></div>`+
      `<div class="qa"><b>메인 화면 네 영역</b><p>① 문제 소개: ${E(d.intro)}\n② 데이터 카드: ${d.noData?"데이터를 보여 주지 않음":(cards?esc(cards):E(""))}\n③ 해결 제안: ${E(d.solve)}\n④ 행동 버튼: ${E(d.btns)}</p><small>상단: ${E(d.top)} · 하단: ${E(d.bottom)}</small></div>`+
      `<div class="qa"><b>메인 화면 제작 프롬프트${d.edited?" (직접 고침)":""}</b><p>${E(d.prompt)}</p><small>목적: ${E(d.purpose)} · 사용자: ${E(d.user)} · 디자인: ${E((d.dz||[]).concat(T(d.extra)?[T(d.extra)]:[]).join(", "))}</small></div>`+
      dl([["결과 확인",RC.map((c,i)=>((d.rc||[])[i]?"✅ ":"⬜ ")+c).join("  ")],["잘된 점",d.good],["고칠 점",d.fixNeed],
        ["기능 테스트",TS.map((h,i)=>{const t=(d.tests||[])[i]||{};return `${h}: ${t.r||"미확인"}${T(t.m)?" — "+T(t.m):""}`}).join("\n")]])+fx+
      dl([["웹앱 링크",d.url],["도움이 될 점",d.reflect],["9차시 데이터",d.next]])+
      checks(d,["웹앱 기본 구조","메인 화면 초안","기본 기능 테스트 기록","수정·확장 프롬프트"])}},
  final:{session:"10차시",name:"최종 점검과 포트폴리오",col:"finals",page:"final.html",key:"ai-final-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${d.svc||"웹앱 이름 미입력"}`,
    detail:d=>{const T=v=>String(v||"").trim(),lk=u=>/^https?:\/\//.test(u||"")?` <a href="${esc(u)}" target="_blank" rel="noopener">열기 ↗</a>`:"";
      const TS=["기능","사용성","UI","문제 해결"],RB=["명확성","사용 편의성","가독성","데이터 활용성","완성도"],PF=["제목·팀 소개","지역 문제 발견","데이터 수집·분석","해결 아이디어","제작 과정","결과·기대 효과","피드백·개선","팀 성찰"];
      const fx=(d.fixes||[]).filter(f=>f&&(T(f.prob)||T(f.fix))).map((f,i)=>`${i+1}) ${f.k?"["+esc(f.k)+"] ":""}${esc(T(f.prob))||"-"} → ${esc(T(f.fix))||"-"}`).join("\n");
      const pe=(d.peers||[]).filter(p=>p&&T(p.team)).map((p,i)=>{const s=(p.s||[]).filter(Boolean);return `<div class="qa"><b>상호평가 ${i+1}. ${esc(p.team)}${s.length?` · ${s.reduce((a,b)=>a+b,0)}/15점`:""}</b><p>${RB.map((h,j)=>`${h} ${(p.s||[])[j]?"★".repeat(p.s[j]):"-"}`).join("  ")}\n좋은 점: ${E(p.good)}\n개선 제안: ${E(p.sug)}</p></div>`}).join("");
      return `<div class="qa"><b>${esc(d.svc)||"-"}${lk(d.url)}</b><p>포트폴리오: ${E(d.pfType)}${lk(d.pfUrl)}</p></div>`+
      dl([["테스트한 사람",d.tester],["테스트 결과",TS.map((h,i)=>{const t=(d.tests||[])[i]||{};return `${h}: ${t.r||"미확인"}${T(t.m)?" — "+T(t.m):""}`}).join("\n")],["좋은 점",d.good],["개선할 점",d.better]])+
      `<div class="qa"><b>오류 수정과 개선</b><p>${fx||E("")}</p><small>개선 효과: ${E(d.effect)} · 남은 과제: ${E(d.remain)}</small></div>`+
      `<div class="qa"><b>포트폴리오 목차</b><p>${PF.map((h,i)=>`${i+1}쪽 ${h}: ${E((d.pf||[])[i])}`).join("\n")}</p></div>`+
      dl([["공공데이터",[d.dName,d.dOrg].filter(Boolean).join(" · ")],["핵심 수치",d.keyNum],["시각 자료",(d.viz||[]).join(", ")],["해석 문장",d.interp]])+pe+
      dl([["즉시 수정",d.fNow],["추가 개선",d.fLater],["반영한 피드백",d.fApplied],["향후 발전",d.fFuture],["가장 큰 성장",d.grow]])+
      checks(d,["웹앱 링크 확인","포트폴리오 공유 권한","데이터 출처 기록","피드백 반영 정리"])}},
  pledge:{session:"12차시",name:"디지털 시민 다짐",col:"pledges",page:"pledge.html",key:"ai-pledge-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"} · ${(d.crit||[]).map(c=>c&&c.k).filter(Boolean).join("·")||"기준 미선택"}`,
    detail:d=>{const T=v=>String(v||"").trim();
      const cr=(d.crit||[]).filter(c=>c&&c.k).map((c,i)=>`<div class="qa"><b>${i+1}. ${esc(c.k)}</b><p>${E(c.why)}</p><small>관련 요건: ${E((c.req||[]).join(", "))}</small></div>`).join("");
      const ot=(d.others||[]).filter(o=>o&&T(o.team)).map(o=>`${esc(o.team)}: ${esc(T(o.good))||"-"} → ${esc(T(o.add))||"-"}`).join("\n");
      const mm=(d.mem||[]).filter(m=>m&&(T(m.n)||T(m.line))).map(m=>`${esc(T(m.n))||"-"}: ${esc(T(m.line))||"-"}`).join("\n");
      return dl([["프로젝트",d.svc],["AI가 도운 순간",d.help],["AI가 틀린 순간",d.wrong],["직접 판단한 순간",d.judge]])+(cr||`<div class="qa"><b>핵심 기준</b><p>${E("")}</p></div>`)+
      `<div class="qa"><b>우리 팀 실천 약속</b><p>${(d.prom||[]).map((p,i)=>`${i+1}. ${E(p)}`).join("\n")}</p></div>`+
      `<div class="qa"><b>다른 팀 발표 듣고 보완하기</b><p>${ot||E("")}</p><small>보완할 점: ${E(d.improve)}</small></div>`+
      dl([["학급 공동 약속 제안",d.classP],["제안 이유",d.classWhy]])+`<div class="qa"><b>나의 한 줄 다짐</b><p>${mm||E("")}</p></div>`}},
  rubric:{session:"10차시",name:"UI/UX 상호평가(개인)",col:"rubrics",page:"rubric.html",key:"ai-rubric-worksheet-v1",
    title:d=>`${d.group||"(이름 없음)"}${d.myTeam?" · "+d.myTeam:""}`,
    detail:d=>{const T=v=>String(v||"").trim(),RB=["명확성","사용 편의성","가독성","데이터 활용성","완성도"];
      const ev=(d.ev||[]).map((e,i)=>{if(!e||`${i+1}모둠`===d.myTeam)return "";const s=(e.s||[]).filter(Boolean);if(!s.length&&!T(e.good)&&!T(e.sug))return "";
        return `<div class="qa"><b>${i+1}모둠${T(e.app)?" · "+esc(e.app):""}${s.length?` · ${s.reduce((a,b)=>a+b,0)}/15점`:""}</b><p>${RB.map((h,j)=>`${h} ${(e.s||[])[j]?"★".repeat(e.s[j]):"-"}`).join("  ")}\n좋은 점: ${E(e.good)}\n개선 제안: ${E(e.sug)}</p></div>`}).join("");
      return dl([["우리 모둠",d.myTeam]])+(ev||`<div class="qa"><p>${E("")}</p></div>`)+dl([["배울 점 많은 모둠",[d.best,d.bestWhy].filter(Boolean).join(" — ")],["반영하고 싶은 점",d.learn]])}},
};

// ---------- 선생님 피드백 ----------
// 피드백 문서: feedback/{컬렉션}__{활동지 문서 ID}  (교사만 쓰고, 그 활동지를 열 수 있는 모둠만 읽어요)
export const fbId=(col,id)=>col+"__"+id;
export const STAMPS=["👍 잘했어요","🌟 아주 훌륭해요","💡 좋은 아이디어예요","✏️ 조금 더 보완해요","🔍 근거를 더 찾아봐요","📊 데이터를 더 구체적으로"];
export const FB_CSS=`.fbv{border-radius:14px;padding:12px 16px;background:light-dark(#FFF6D9,#3a3320);border:2px solid #F2C94C;margin:0 0 14px}
.fbv b{display:block;color:light-dark(#7a5a00,#ffe08a);font-size:14px;margin-bottom:4px}
.fbv .stp{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.fbv .stp span{background:#F2C94C;color:#3d2e00;border-radius:99px;padding:1px 10px;font-size:13px;font-weight:800}
.fbv p{margin:0;white-space:pre-wrap;font-weight:600}.fbv small{display:block;color:var(--muted);margin-top:6px;font-size:12.5px}`;
export const fbHtml=f=>!f||(!f.text&&!(f.stamps||[]).length)?"":`<div class="fbv"><b>💬 선생님 피드백</b>${(f.stamps||[]).length?`<div class="stp">${f.stamps.map(s=>`<span>${esc(s)}</span>`).join("")}</div>`:""}${f.text?`<p>${esc(f.text)}</p>`:""}${f.updatedAt?`<small>${fmt(f.updatedAt)} 작성</small>`:""}</div>`;
