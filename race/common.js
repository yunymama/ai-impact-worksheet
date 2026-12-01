// 공공데이터 미션 레이스: 학생 화면과 교사 화면이 함께 쓰는 정보
export const SITES = {
  "공공데이터포털": { url: "https://www.data.go.kr", c: "#1E2D5A" },
  "국가통계포털 (KOSIS)": { url: "https://kosis.kr", c: "#0F8A6A" },
  "제주데이터허브": { url: "https://www.jejudatahub.net", c: "#EC6C1F" },
  "기상자료개방포털": { url: "https://data.kma.go.kr", c: "#2C7BD6" }
};
export const color = m => (SITES[m.site] || {}).c || "#1E2D5A";
export const urlOf = m => (SITES[m.site] || {}).url || "";
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };

// 기본 미션 (key는 교사만 보는 채점 참고)
export const DEFAULT_MISSIONS = [
  { on: true, site: "공공데이터포털", task: "‘제주방문관광객 통계’ 파일데이터를 찾아 제공기관과 파일 형식 적기", rec: "제공기관 + 파일 형식", kw: "제주방문관광객",
    key: "제주관광공사 · XLSX (업데이트 주기: 연간). 데이터명 ‘제주관광공사_제주방문관광객_통계’" },
  { on: true, site: "공공데이터포털", task: "제주 지역의 ‘어린이보호구역’ 데이터를 하나 찾아 수정일 적기", rec: "데이터 이름 + 수정일", kw: "제주 어린이보호구역",
    key: "데이터가 여러 개라 답이 달라요. 제주 지역 데이터이고, 데이터 이름과 수정일을 함께 적었으면 정답" },
  { on: true, site: "국가통계포털 (KOSIS)", task: "제주특별자치도의 가장 최근 주민등록 인구 찾기", rec: "인구 수 + 기준 연도(월)", kw: "주민등록인구 제주",
    key: "약 66만~67만 명대 (기준 시점에 따라 달라요). 숫자와 함께 기준 연도·월을 적었는지로 채점" },
  { on: true, site: "국가통계포털 (KOSIS)", task: "제주시와 서귀포시 중 인구가 더 많은 곳과 그 인구 찾기", rec: "시 이름 + 인구 수 + 기준 연도", kw: "주민등록인구 시군구",
    key: "제주시. 인구 수와 기준 연도를 함께 적었으면 정답 (기준 시점에 따라 숫자는 달라요)" },
  { on: true, site: "제주데이터허브", task: "‘관광’ 키워드로 데이터를 하나 찾아 이름과 제공 기관 적기", rec: "데이터 이름 + 제공 기관", kw: "관광",
    key: "답이 여러 개예요. 제주데이터허브에서 찾은 실제 데이터 이름과 제공(수집) 기관을 적었으면 정답" },
  { on: true, site: "제주데이터허브", task: "‘버스’나 ‘주차’ 데이터를 하나 찾아 들어 있는 항목(열) 3개 적기", rec: "데이터 이름 + 항목 3개", kw: "버스 / 주차",
    key: "답이 여러 개예요. 데이터 이름과 실제 항목(열) 이름 3개를 적었으면 정답 (2차시 ‘행과 열’ 복습)" },
  { on: true, site: "기상자료개방포털", task: "2025년 여름(6~8월) 제주의 평균기온 찾기", rec: "지점 이름 + 기간 + 기온(℃)", kw: "기후통계분석 → 기온분석",
    key: "기상청 발표: 2025년 여름 제주도 평균기온 26.4℃로 역대 1위. 지점(제주·서귀포 등)마다 조금 달라서, 지점 이름과 기간을 함께 적었으면 정답" },
  { on: true, site: "기상자료개방포털", task: "2025년 서귀포 지점의 연 강수량 찾기", rec: "지점 이름 + 연도 + 강수량(mm)", kw: "기후통계분석 → 강수량분석",
    key: "지점(서귀포), 연도(2025년), 단위(mm)를 함께 적었으면 정답. 숫자는 학생 화면에서 함께 확인해요" }
];

// 남은 시간(초): 진행 중이면 끝나는 시각에서, 멈춤이면 저장된 값에서
export function secondsLeft(r, skew = 0) {
  if (!r) return 0;
  if (r.status === "running" && r.endsAt && r.endsAt.toMillis) return Math.max(0, (r.endsAt.toMillis() - (Date.now() + skew)) / 1000);
  if (r.status === "ended") return 0;
  return r.left ?? (r.minutes || 25) * 60;
}

export const BASE_CSS = `
:root{color-scheme:light;--navy:#16213F;--navy2:#1E2D5A;--sky:#EEF2F9;--line:#E2E6EE;--slate:#2F3747;--muted:#667085;--card:#F7F8FB;
--amber:#B4520C;--amberbg:#FFF1E6;--gold:#FFB37A;--orange:#EC6C1F;--red:#DC2626;--green:#059669;--greenbg:#D1FAE5}
*{box-sizing:border-box;margin:0;padding:0;min-width:0}
body{word-break:keep-all;overflow-wrap:anywhere;font-family:'Noto Sans KR',sans-serif;color:var(--slate);min-height:100vh;background-color:#24386E;
background-image:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px);background-size:40px 40px}
button{font-family:inherit;cursor:pointer;border:none}input,textarea,select{font-family:inherit}
button:focus-visible,input:focus-visible,textarea:focus-visible,a:focus-visible,select:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
.display{font-family:'Black Han Sans',sans-serif;font-weight:400;letter-spacing:.5px}
.tab-title{display:inline-block;background:var(--navy2);color:#fff;padding:14px 30px 12px;border-radius:22px 22px 0 0;font-size:28px}
.tab-title em{font-style:normal;color:var(--gold)}
.panel{background:#fff;border:6px solid var(--navy2);border-radius:0 28px 28px 28px;padding:clamp(16px,3vw,28px);box-shadow:0 10px 30px rgba(15,23,42,.25)}
.btn{padding:9px 16px;border-radius:12px;font-weight:700;font-size:15px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px;text-decoration:none}
.btn-o{background:var(--orange);color:#fff}.btn-ghost{background:#fff;color:var(--navy2);border:1.5px solid #C9D2E8}
.btn-navy{background:var(--navy);color:#fff}.btn-amber{background:var(--amberbg);color:var(--amber)}.btn-red{background:#FEE2E2;color:var(--red)}
.btn:disabled{opacity:.45;cursor:default}.btn:hover:not(:disabled){filter:brightness(.96)}
.timer{font-family:'Black Han Sans',sans-serif;line-height:1;color:var(--navy);text-align:center;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:10px 18px}
.timer.warn{color:var(--red);border-color:#FCA5A5;background:#FEF2F2}
.hidden{display:none!important}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--navy);color:#fff;padding:12px 20px;border-radius:14px;font-weight:700;z-index:70;opacity:0;transition:.25s;pointer-events:none;max-width:90vw;text-align:center}
.toast.show{opacity:1}
.field{display:block;font-weight:700;font-size:14px;color:var(--navy);margin:12px 0 6px}
.inp{width:100%;font-size:16px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;min-height:46px;background:#fff;color:var(--slate)}
`;
