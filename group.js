// 모둠 활동지 저장·불러오기 (회원가입 없이 '수업 코드 + 모둠 이름 + 모둠 비밀번호'로 모둠 활동지를 함께 써요)
// - 문서 ID = "g_" + SHA-256(수업 코드|모둠 이름|비밀번호) → 세 가지를 모두 아는 모둠원만 찾아 열 수 있어요.
// - 다른 모둠원이 먼저 제출했으면 덮어쓰기 전에 물어봐요.
import { firebaseConfig } from "./firebase-config.js";
const FB="https://www.gstatic.com/firebasejs/10.14.1/";
const GKEY="ai-my-group";
export const norm=s=>String(s||"").normalize("NFC").replace(/\s+/g,"").toLowerCase();
const hex=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join("");
// 선생님이 만든 모둠 명단: classes/{classId}에는 모둠 이름과 비밀번호 확인값만, 비밀번호 자체는 교사 전용 rosters/{classId}에 있어요.
export const classId=async c=>"c_"+(await hex(norm(c))).slice(0,40);
export const pinCheck=async(c,g,p)=>(await hex(`${norm(c)}|${norm(g)}|${p}|check`)).slice(0,12);
export const pinOk=p=>/^\d{4}$/.test(String(p||""));
export async function groupKey(classCode,group,pin){
  const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(`${norm(classCode)}|${norm(group)}|${pin}`));
  return "g_"+[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
export function loadGroup(){try{return JSON.parse(localStorage.getItem(GKEY)||"null")||{}}catch(e){return {}}}
export function saveGroup(g){try{localStorage.setItem(GKEY,JSON.stringify({classCode:(g.classCode||"").trim(),group:(g.group||"").trim(),pin:g.pin||""}))}catch(e){}}
export const ready=!!(firebaseConfig&&firebaseConfig.apiKey&&!String(firebaseConfig.apiKey).startsWith("YOUR_"));
let fbP=null;
// Firebase 연결 + 익명 로그인 (한 번만)
export function connect(){
  if(fbP)return fbP;
  fbP=(async()=>{
    const [A,U,F]=await Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]);
    const app=A.initializeApp(firebaseConfig),auth=U.getAuth(app),db=F.getFirestore(app);
    const user=await new Promise((res,rej)=>{const stop=U.onAuthStateChanged(auth,u=>{if(u){stop();res(u)}else U.signInAnonymously(auth).catch(rej)})});
    return {db,user,F};
  })();
  return fbP;
}
const ms=ts=>ts&&ts.toMillis?ts.toMillis():0;
const when=ts=>ts&&ts.toDate?ts.toDate().toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"numeric",minute:"2-digit"}):"";

const CSS=`.gbox{margin-top:12px;padding:14px 16px;border-radius:14px;background:var(--tint)}
.gbox .row2{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.gbox input{flex:0 1 170px;font:800 18px "Noto Sans KR",sans-serif;letter-spacing:.3em;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--paper);color:var(--ink);min-height:46px}
.gbox input:focus-visible{outline:3px solid var(--orange);outline-offset:1px}.gbox #gLoad{background:var(--navy);color:#fff}
.gbox .hint{font-size:14px;color:var(--muted);margin:8px 0 0}.gbox label{margin-top:0}
dialog.gdlg{border:0;border-radius:18px;padding:22px;max-width:min(460px,92vw);background:var(--paper);color:var(--ink);box-shadow:0 20px 60px #0007}
dialog.gdlg::backdrop{background:#0b1433aa}dialog.gdlg h3{font:400 24px Jua,sans-serif;margin:0 0 8px}
.gchips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;font-size:14px;color:var(--muted)}
.gchip{border:2px solid var(--line);background:var(--paper);color:var(--ink);border-radius:999px;padding:0 12px;min-height:36px;font:600 14px "Noto Sans KR",sans-serif;cursor:pointer}
.gchip[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff}
dialog.gdlg .rowb{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:16px}`;

// 페이지의 버튼이 2~3개인 확인 창. 고른 버튼의 값을 돌려줘요.
function ask(title,text,buttons){
  return new Promise(res=>{
    const d=document.createElement("dialog");d.className="gdlg";
    d.innerHTML=`<h3></h3><p></p><div class="rowb"></div>`;d.querySelector("h3").textContent=title;d.querySelector("p").textContent=text;
    buttons.forEach(([v,label,pri])=>{const b=document.createElement("button");b.type="button";b.className="btn "+(pri?"pri":"ghost");b.textContent=label;b.onclick=()=>{close();res(v)};d.querySelector(".rowb").appendChild(b)});
    const close=()=>{try{d.close()}catch(e){}d.remove()};
    d.addEventListener("cancel",e=>{e.preventDefault();close();res("cancel")});
    document.body.appendChild(d);try{d.showModal()}catch(e){d.setAttribute("open","")}
  });
}

/* 활동지 페이지에서 부르는 함수
   col: Firestore 컬렉션, state(): 지금 활동지 상태 S, apply(d): 서버 문서를 화면에 채우기,
   payload(): 제출할 내용, hasWork(): 모둠 이름 말고 쓴 내용이 있는지, setField(id,v): 수업 코드·모둠 이름 칸 채우기 */
export function setupGroup({col,state,apply,payload,hasWork,setField,solo=false}){
  // solo: 개인 활동지. '모둠 이름' 칸을 '번호와 이름'으로 쓰고, 모둠 명단 확인은 건너뛰어요.
  const W=t=>!solo?t:String(t)
    .replace("(숫자 4자리 · 모둠원끼리만 알아요)","(숫자 4자리 · 나만 알아요)")
    .replace(/수업 코드·모둠 이름·비밀번호가 같으면[^<]*/,"수업 코드·이름·비밀번호가 같으면 다른 기기에서도 내 활동지를 불러와 이어서 쓸 수 있어요. 처음 제출할 때 정한 비밀번호를 꼭 기억해 두세요.")
    .replace(/모둠원 누구나 모둠 이름·비밀번호로 불러와 고칠 수 있어요\./,"다른 기기에서도 이름·비밀번호로 불러와 고칠 수 있어요.")
    .replace("모둠원 누구나 불러올 수 있어요","다른 기기에서도 불러올 수 있어요")
    .replace("다른 모둠원이 먼저 제출했어요","다른 기기에서 먼저 제출했어요")
    .replace(/우리 모둠 활동지/g,"내 활동지").replace(/모둠 활동지/g,"내 활동지").replace(/모둠 최신 내용/g,"최신 내용")
    .replace(/모둠 비밀번호/g,"내 비밀번호").replace(/모둠 이름/g,"이름").replace(/ · 모둠원: .*$/,"");
  const $=s=>document.querySelector(s),msg=t=>{$("#msg").textContent=W(t)};
  const askW=(t,x,b)=>ask(W(t),W(x),b.map(([v,l,p])=>[v,W(l),p]));
  const banner=t=>{const b=$("#banner");if(b){b.hidden=!t;b.textContent=t||""}};
  const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  const anchor=$("#group").closest(".grid2")||$("#group").parentElement;
  const box=document.createElement("div");box.className="gbox";
  box.innerHTML=W(`<label class="f" for="pin">모둠 비밀번호 <span style="font-weight:400;color:var(--muted)">(숫자 4자리 · 모둠원끼리만 알아요)</span></label>
    <div class="row2"><input type="password" id="pin" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="••••"><button type="button" class="btn ghost" id="gLoad">우리 모둠 활동지 불러오기</button></div>
    <p class="hint" id="gHint">수업 코드·모둠 이름·비밀번호가 같으면 다른 기기에서도 우리 모둠 활동지를 불러와 함께 고칠 수 있어요. 처음 제출할 때 정한 비밀번호를 모둠원 모두 기억해 두세요.</p>`);
  anchor.after(box);
  const fbBox=document.createElement("div");fbBox.hidden=true;box.after(fbBox);
  import("./details.js?v=1203b").then(m=>{const st2=document.createElement("style");st2.textContent=m.FB_CSS+".fbv{margin:12px 0 0}";document.head.appendChild(st2)}).catch(()=>{});
  async function showFb(){
    try{const m=await import("./details.js?v=1203b"),{db,F}=await connect(),fs=await F.getDoc(F.doc(db,"feedback",m.fbId(col,await key())));
      const h=fs.exists()?m.fbHtml(fs.data()):"";fbBox.innerHTML=h;fbBox.hidden=!h}catch(err){fbBox.hidden=true}
  }
  const pinEl=$("#pin");
  // 선생님이 모둠 명단을 만들었으면 모둠 이름 버튼을 보여 주고, 비밀번호를 미리 확인해요.
  const chips=document.createElement("div");chips.className="gchips";chips.hidden=true;$("#group").after(chips);
  let roster=null,rosterFor=null;
  async function loadRoster(){
    const c=state().classCode.trim();if(solo||!ready||!c){roster=null;chips.hidden=true;return}
    if(rosterFor===norm(c))return;rosterFor=norm(c);
    try{const {db,F}=await connect(),snap=await F.getDoc(F.doc(db,"classes",await classId(c)));
      if(rosterFor!==norm(c))return;
      roster=snap.exists()?snap.data():null;
    }catch(err){console.error(err);roster=null}
    paintChips();
  }
  function paintChips(){
    if(!roster||!(roster.groups||[]).length){chips.hidden=true;chips.innerHTML="";return}
    const cur=norm(state().group);chips.hidden=false;
    chips.innerHTML=`<span>우리 반 모둠:</span>`+roster.groups.map((n,i)=>`<button type="button" class="gchip" data-i="${i}" aria-pressed="${norm(n)===cur}">${String(n).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";")}</button>`).join("");
  }
  chips.addEventListener("click",e=>{const b=e.target.closest(".gchip");if(!b)return;setField("group",roster.groups[+b.dataset.i]);paintChips();remember();pinEl.focus()});
  $("#group").addEventListener("input",paintChips);
  $("#classCode").addEventListener("change",loadRoster);
  async function rosterOk(){
    await loadRoster();if(!roster)return true;
    const S=state(),i=(roster.groups||[]).findIndex(n=>norm(n)===norm(S.group));
    if(i<0){msg("선생님이 만든 모둠 이름 중에서 골라 주세요.");$("#group").focus();return false}
    if(roster.checks&&roster.checks[i]&&roster.checks[i]!==await pinCheck(S.classCode,S.group,pinEl.value)){msg("모둠 비밀번호가 맞지 않아요. 선생님께 확인해 주세요.");pinEl.focus();return false}
    return true}
  const saved=loadGroup();
  const S0=state();
  // 이 기기에서 쓰던 모둠 정보로 빈칸 채우기 (수업 코드가 같을 때만)
  if(saved.classCode&&!S0.classCode.trim())setField("classCode",saved.classCode);
  if(saved.group&&!state().group.trim()&&saved.classCode===state().classCode.trim())setField("group",saved.group);
  if(saved.pin&&saved.classCode===state().classCode.trim()&&saved.group===state().group.trim())pinEl.value=saved.pin;
  pinEl.addEventListener("input",()=>{pinEl.value=pinEl.value.replace(/\D/g,"").slice(0,4);remember()});
  const remember=()=>{const S=state();saveGroup({classCode:S.classCode,group:S.group,pin:pinEl.value})};
  ["#classCode","#group"].forEach(s=>$(s).addEventListener("change",remember));

  let base=null,lastSent=null;    // base: 마지막으로 불러오거나 제출한 서버 버전
  const key=()=>{const S=state();return groupKey(S.classCode,S.group,pinEl.value)};
  const need=()=>{const S=state();
    if(!S.classCode.trim()){msg("수업 코드를 먼저 써 주세요.");$("#classCode").focus();return false}
    if(!S.group.trim()){msg("모둠 이름을 써 주세요.");$("#group").focus();return false}
    if(!pinOk(pinEl.value)){msg("모둠 비밀번호(숫자 4자리)를 써 주세요.");pinEl.focus();return false}
    return true};
  const mark=d=>{base=ms(d.updatedAt);lastSent=JSON.stringify(payload())};
  const dirty=()=>{if(lastSent&&JSON.stringify(payload())!==lastSent)msg("바뀐 내용이 있어요. 모둠원과 나누려면 ‘제출하기’를 눌러 주세요.")};
  document.addEventListener("input",dirty);document.addEventListener("click",e=>{if(e.target.closest(".pill,[data-fmt],[data-crit]"))setTimeout(dirty,0)});

  async function load({quiet=false}={}){
    if(!need())return;
    if(!await rosterOk()){if(quiet)msg("");return}
    msg("모둠 활동지를 찾고 있어요…");
    try{
      const {db,F}=await connect(),snap=await F.getDoc(F.doc(db,col,await key()));
      if(!snap.exists()){base=null;lastSent=null;msg(quiet?"":"아직 이 모둠 이름·비밀번호로 제출한 활동지가 없어요. 다 쓰고 제출하면 모둠원 누구나 불러올 수 있어요.");return}
      const d=snap.data();
      if(!quiet&&hasWork()){
        const a=await askW("모둠 활동지를 불러올까요?",`${when(d.updatedAt)}에 제출된 우리 모둠 활동지로 바꿔요. 지금 화면에 쓴 내용은 사라져요.`,[["cancel","취소"],["load","불러오기",true]]);
        if(a!=="load"){msg("");return}
      }
      apply(d);remember();mark(d);showFb();
      msg(`우리 모둠 활동지를 불러왔어요. (${when(d.updatedAt)} 제출)${d.members?" · 모둠원: "+d.members:""}`);
    }catch(err){console.error(err);msg("불러오지 못했어요. 인터넷 연결을 확인해 주세요.")}
  }
  $("#gLoad").addEventListener("click",()=>load());

  async function submit(){
    if(!need())return;
    if(!await rosterOk())return;
    const btn=$("#submit");btn.disabled=true;msg("제출하는 중이에요…");
    try{
      const {db,F}=await connect(),ref=F.doc(db,col,await key());
      let old=await F.getDoc(ref);
      if(old.exists()&&ms(old.data().updatedAt)!==base){
        const d=old.data();
        const a=await askW("다른 모둠원이 먼저 제출했어요",`${when(d.updatedAt)}에 우리 모둠 활동지가 제출되어 있어요. 어떻게 할까요?`,
          [["cancel","취소"],["load","모둠 최신 내용 보기"],["over","내 내용으로 덮어쓰기",true]]);
        if(a==="load"){apply(d);remember();mark(d);msg(`모둠 최신 내용을 불러왔어요. (${when(d.updatedAt)} 제출) 고친 뒤 다시 제출하세요.`);return}
        if(a!=="over"){msg("제출을 취소했어요.");return}
      }
      const p=Object.assign({},payload(),{pin:pinEl.value});
      await F.setDoc(ref,Object.assign({},p,{updatedAt:F.serverTimestamp()},old.exists()?{createdAt:old.data().createdAt}:{createdAt:F.serverTimestamp()}));
      const now=await F.getDoc(ref);mark(now.data());remember();
      try{const {rememberClass}=await import("./nav.js");rememberClass(state().classCode)}catch(e){}
      msg(`제출했어요! (${new Date().toLocaleTimeString("ko-KR",{hour:"numeric",minute:"2-digit"})}) 모둠원 누구나 모둠 이름·비밀번호로 불러와 고칠 수 있어요.`);
    }catch(err){console.error(err);msg(err&&err.code==="permission-denied"?"제출이 거절됐어요. 글자 수가 너무 길거나 서버 규칙 설정을 확인해야 해요.":"제출하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.")}
    finally{btn.disabled=false}
  }
  $("#submit").addEventListener("click",submit);

  if(!ready){banner("선생님이 아직 Firebase 설정을 마치지 않았어요. 지금은 작성과 PDF 저장만 할 수 있어요.");$("#submit").disabled=true;$("#gLoad").disabled=true;return}
  connect().then(()=>{
    loadRoster();
    // 링크에 load=1이 있거나, 아직 쓴 내용이 없으면 모둠 활동지를 자동으로 불러와요.
    const S=state(),auto=new URLSearchParams(location.search).get("load")==="1";
    if(S.classCode.trim()&&S.group.trim()&&pinOk(pinEl.value)&&(auto||!hasWork()))load({quiet:!auto||!hasWork()});
  }).catch(err=>{console.error(err);banner("서버(Firebase)에 연결하지 못했어요. 지금은 작성과 PDF 저장만 할 수 있어요.");$("#submit").disabled=true;$("#gLoad").disabled=true});
}
