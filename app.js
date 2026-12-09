import { createClient } from "./sb-client.js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

/* ============================================================
   Conexión
   ============================================================ */
const CONFIGURED = !/TU-PROYECTO|TU-ANON/.test(SUPABASE_URL + SUPABASE_ANON_KEY);
const sb = CONFIGURED ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let UID = null, booted = false;

/* ============================================================
   Constantes
   ============================================================ */
// "Urgente" dejó de ser un estado: ahora es la prioridad de la tarea (t.prio==='alta').
const STATUSES = [{key:"sin",label:"Sin iniciar",cls:"st-sin"},{key:"proc",label:"En proceso",cls:"st-proc"},{key:"comp",label:"Completada",cls:"st-comp"},{key:"desc",label:"Descartada",cls:"st-desc"}];
const isUrg = t => t && t.prio==='alta';
const taskCode = t => "T-"+String(t.n||0).padStart(4,"0");
const stMeta = k => STATUSES.find(s=>s.key===k) || STATUSES[0];
const RECUR = [["","No se repite"],["diaria","Diaria"],["semanal","Semanal"],["quincenal","Quincenal"],["mensual","Mensual"],["trimestral","Trimestral"],["anual","Anual"]];
const recurLabel = k => (RECUR.find(r=>r[0]===k)||["",""])[1];
const OBJ_STATUS = [["Sin iniciar","#5b6471","#eef0f3"],["En curso","#1f6fb6","#e6f0fb"],["En riesgo","#b4760a","#fdf3e2"],["Cumplido","#15803d","#e8f6ee"],["Pausado","#7c8593","#f0f1f4"]];
const PLAN_STATES = {"":{bg:"transparent",mk:""},pend:{bg:"#fde9c8",mk:""},proc:{bg:"#cfe0fb",mk:""},cump:{bg:"#c7ebd3",mk:"✓"}};
const planTitle = v => ({"":"No programado",pend:"Pendiente",proc:"En proceso",cump:"Cumplido"}[v]);
const MONTHS_ES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const Cap = s => s.charAt(0).toUpperCase()+s.slice(1);
function monthRange(){ const out=[]; let y=2026,m=4; for(let i=0;i<13;i++){ out.push(y+"-"+String(m).padStart(2,"0")); m++; if(m>12){m=1;y++;} } return out; }
const MONTHS = monthRange();
const monthLabel = ym => { const[y,m]=ym.split("-"); return Cap(MONTHS_ES[+m-1])+" "+y; };
const shortM = ym => { const[y,m]=ym.split("-"); return Cap(MONTHS_ES[+m-1]).slice(0,3)+" '"+y.slice(2); };

const SECTIONS = [{id:"dashboard",label:"Inicio",ic:"▦"},{id:"objetivos",label:"Objetivos",ic:"◎"},{id:"tareas",label:"Seguimiento de tareas",ic:"☑"},{id:"proyectos",label:"Proyectos",ic:"◫"},{id:"mesa",label:"Mesa Ejecutiva",ic:"⚑"},{id:"calendario",label:"Calendario",ic:"◷"},{id:"admin",label:"Administración · Finanzas",ic:"$"},{id:"calidad",label:"Calidad",ic:"✦"},{id:"logistica",label:"Logística · Compras",ic:"⛟"},{id:"sistemas",label:"Sistemas",ic:"⚙"},{id:"leex",label:"LEEX",ic:"◈"},{id:"reuniones",label:"Reuniones",ic:"◷"},{id:"config",label:"Configuración",ic:"⚙"}];
const CARD_STYLE = {
  objetivos:{bg:"#eef1ff",fg:"#4453c4",solid:"#534AB7",tint:"#CECBF6",bar:"#7F77DD"},
  tareas:   {bg:"#e8f6ee",fg:"#15803d",solid:"#0F6E56",tint:"#9FE1CB",bar:"#1D9E75"},
  mesa:     {bg:"#fbeaf0",fg:"#993556",solid:"#993556",tint:"#F4C0D1",bar:"#D4537E"},
  calendario:{bg:"#e6f1fb",fg:"#0C447C",solid:"#185FA5",tint:"#B5D4F4",bar:"#378ADD"},
  admin:    {bg:"#fdf3e2",fg:"#b4760a",solid:"#185FA5",tint:"#B5D4F4",bar:"#378ADD"},
  calidad:  {bg:"#f3eefe",fg:"#7b4fd0",solid:"#0F6E56",tint:"#9FE1CB",bar:"#1D9E75"},
  logistica:{bg:"#e6f3fb",fg:"#1f7bb6",solid:"#BA7517",tint:"#FAC775",bar:"#BA7517"},
  sistemas: {bg:"#eef0f3",fg:"#5b6471",solid:"#534AB7",tint:"#CECBF6",bar:"#7F77DD"},
  leex:     {bg:"#e9f7f3",fg:"#0f8a6e",solid:"#0C447C",tint:"#85B7EB",bar:"#378ADD"},
};
const FOROS_DEFAULT = [
  {id:"diego", label:"1:1 Diego (CEO)", col:"#534AB7"},
  {id:"cesar", label:"1:1 César (Dueño)", col:"#185FA5"},
  {id:"mesa",  label:"Mesa ejecutiva", col:"#0F6E56"},
];
function foros(){ return (state.foros&&state.foros.length)?state.foros:FOROS_DEFAULT; }
function foroById(id){ return foros().find(f=>f.id===id)||null; }

/* ---------- Paletas ---------- */
const PALETTES = {
  claro:{ name:"Cuaderno", vars:{"--bg":"#F4F0E6","--panel":"#FBF9F4","--panel-2":"#F7F3EA","--hover":"#EFE9DC","--card":"#ECE5D5","--sidebar":"#2C3350","--sidebar-2":"#363E60","--sidebar-tx":"#FFFFFF","--sidebar-tx-dim":"#B9BED3","--band-2":"#1E3A8A","--rojo":"#B83A2E","--rojo-soft":"#F2B8AE","--line":"#DDD6C6","--line-2":"#E8E1D2","--tx":"#22252B","--tx-dim":"#5F5E58","--tx-faint":"#8E8B82","--accent":"#1E3A8A","--accent-soft":"#E2E6F2","--ochre":"#B83A2E","--ochre-soft":"#F6E3DF","--blue":"#3B6FB6","--blue-soft":"#DCE3F2","--orange":"#B7862C","--orange-soft":"#F3E4C4","--orange-tx":"#7A5A16","--green":"#3F7A5A","--green-soft":"#D8E8DC","--green-tx":"#2E5E43","--red":"#B83A2E","--red-soft":"#F6E1DD","--red-tx":"#9A2E24","--st-urg":"#B83A2E","--gray-soft":"#E8E1D2","--p-sin-fg":"#26407F","--p-sin-bg":"#DCE3F2","--shadow":"none"} },
  azul:{ name:"Azul y ocre (anterior)", vars:{"--bg":"#f5f7fa","--panel":"#ffffff","--panel-2":"#f8fafc","--hover":"#f1f4f9","--sidebar":"#2f4b78","--sidebar-2":"#2a436b","--sidebar-tx":"#e6ecf5","--sidebar-tx-dim":"#a9bad4","--line":"#e2e7ef","--line-2":"#edf1f6","--tx":"#1f2b45","--tx-dim":"#5d6779","--tx-faint":"#8b94a5","--accent":"#2f4b78","--accent-soft":"#e6edf7","--ochre":"#d6a84a","--ochre-soft":"#f8efd9","--blue":"#6f93c9","--blue-soft":"#e6edf7","--orange":"#c9953a","--orange-soft":"#f8efd9","--orange-tx":"#7a5a14","--green":"#4fa79b","--green-soft":"#e2f2ef","--green-tx":"#2c6b62","--red":"#b5494b","--red-soft":"#f6e4e4","--red-tx":"#8f3a3c","--st-urg":"#b5494b"} },
  verde:{ name:"Verde (anterior)", vars:{"--bg":"#f4f6f4","--panel":"#ffffff","--panel-2":"#f8faf9","--hover":"#f3f7f6","--sidebar":"#0f6e6a","--sidebar-2":"#0c5c58","--sidebar-tx":"#e3efee","--sidebar-tx-dim":"#9fc9c6","--line":"#dce4e3","--line-2":"#ebf0ef","--tx":"#12211f","--tx-dim":"#55655f","--tx-faint":"#8a9893","--accent":"#0f6e6a","--accent-soft":"#e3efee"} },
  oscuro:{ name:"Oscuro", vars:{"--bg":"#101615","--panel":"#171f1e","--panel-2":"#1b2423","--hover":"#1d2726","--sidebar":"#1b2a44","--sidebar-2":"#22355a","--sidebar-tx":"#e8efed","--sidebar-tx-dim":"#a3b1ad","--line":"#293432","--line-2":"#222c2b","--tx":"#e8efed","--tx-dim":"#a3b1ad","--tx-faint":"#6f7e7a","--accent":"#8eaedb","--accent-soft":"#1e2c44","--ochre":"#e0b65c","--ochre-soft":"#3a3122",
    "--blue":"#6c9ce3","--blue-soft":"#1b2a3f","--orange":"#e8a54a","--orange-soft":"#33291a","--orange-tx":"#e8a54a","--green":"#4cc28c","--green-soft":"#16302a","--green-tx":"#4cc28c","--red":"#ec6b62","--red-soft":"#3a2120","--red-tx":"#f19a93","--gray-soft":"#232d2c","--st-urg":"#ec6b62",
    "--p-sin-fg":"#8fb4ec","--p-sin-bg":"#1b2a3f","--p-proc-fg":"#e8a54a","--p-proc-bg":"#33291a","--p-comp-fg":"#4cc28c","--p-comp-bg":"#16302a","--p-desc-fg":"#a3b1ad","--p-desc-bg":"#232d2c","--shadow":"none"} },
  grafito:{ name:"Grafito", vars:{"--bg":"#f4f5f7","--panel":"#ffffff","--panel-2":"#fafbfc","--hover":"#fafbfd","--sidebar":"#21262e","--sidebar-2":"#2a313b","--sidebar-tx":"#b8c0cc","--sidebar-tx-dim":"#79828f","--line":"#e4e7eb","--line-2":"#eef0f3","--tx":"#1f2430","--tx-dim":"#6b7280","--tx-faint":"#9aa1ac","--accent":"#4c5bd4","--accent-soft":"#eceefb"} },
  indigo:{ name:"Índigo claro", vars:{"--bg":"#f3f4fb","--panel":"#ffffff","--panel-2":"#f7f8fe","--hover":"#f6f7fe","--sidebar":"#2b2f6b","--sidebar-2":"#363b80","--sidebar-tx":"#c3c8f0","--sidebar-tx-dim":"#878dc4","--line":"#e3e5f3","--line-2":"#edeefa","--tx":"#1e2140","--tx-dim":"#5d6184","--tx-faint":"#9a9ec0","--accent":"#5b5bd6","--accent-soft":"#e9e9fb"} },
  bosque:{ name:"Bosque", vars:{"--bg":"#f2f6f4","--panel":"#ffffff","--panel-2":"#f7faf8","--hover":"#f4faf7","--sidebar":"#04342C","--sidebar-2":"#0F6E56","--sidebar-tx":"#9FE1CB","--sidebar-tx-dim":"#5DCAA5","--line":"#e0e8e3","--line-2":"#eaf1ed","--tx":"#1c2722","--tx-dim":"#5b6b62","--tx-faint":"#97a59d","--accent":"#1D9E75","--accent-soft":"#E1F5EE"} },
  arena:{ name:"Arena", vars:{"--bg":"#f6f3ee","--panel":"#fffdf9","--panel-2":"#f9f5ef","--hover":"#f8f4ed","--sidebar":"#34302a","--sidebar-2":"#403a32","--sidebar-tx":"#cbc2b4","--sidebar-tx-dim":"#8f8676","--line":"#e8e1d6","--line-2":"#f0ebe2","--tx":"#2c2820","--tx-dim":"#6b6457","--tx-faint":"#a59d8e","--accent":"#b06a3c","--accent-soft":"#f5e7da"} },
  pizarra:{ name:"Pizarra (oscuro)", vars:{"--bg":"#161a20","--panel":"#1e232b","--panel-2":"#242a33","--hover":"#232932","--sidebar":"#12151a","--sidebar-2":"#1c212a","--sidebar-tx":"#aeb6c2","--sidebar-tx-dim":"#6b7480","--line":"#2c333d","--line-2":"#262c35","--tx":"#e7eaef","--tx-dim":"#a6adb8","--tx-faint":"#7a828d","--accent":"#6f7ce6","--accent-soft":"#272d4a"} },
};
PALETTES.pizarra.vars = Object.assign(PALETTES.pizarra.vars,{
  "--blue-soft":"#1f2a3d","--orange-soft":"#3a3122","--orange-tx":"#f0b849","--green-soft":"#1f3a2c","--green-tx":"#6ddba0","--red-soft":"#3d2529","--red-tx":"#ff8a8f","--gray-soft":"#282e37","--shadow":"none",
  "--p-sin-fg":"#aeb6c2","--p-sin-bg":"#2b323c","--p-urg-fg":"#ff8a8f","--p-urg-bg":"#3d2529",
  "--p-proc-fg":"#f0b849","--p-proc-bg":"#3a3122","--p-comp-fg":"#6ddba0","--p-comp-bg":"#1f3a2c",
  "--p-desc-fg":"#98a0ab","--p-desc-bg":"#282e37"});
const ALL_VARS = [...new Set(Object.values(PALETTES).flatMap(p=>Object.keys(p.vars)))];
function applyTheme(key){
  const p = PALETTES[key] || PALETTES.claro;
  ALL_VARS.forEach(k=>{ if(!(k in p.vars)) document.documentElement.style.removeProperty(k); });
  for(const[k,v] of Object.entries(p.vars)) document.documentElement.style.setProperty(k,v);
  state.theme = PALETTES[key]?key:"claro";
  document.body.classList.toggle("theme-dark", isDarkTheme());
  const l=$("#thLight"), d=$("#thDark"); if(l&&d){ l.classList.toggle("on",!isDarkTheme()); d.classList.toggle("on",isDarkTheme()); }
}
const isDarkTheme = () => ["oscuro","pizarra"].includes(state.theme);
const BACKGROUNDS = {
  bruma:{name:"Bruma", hint:"Degradé suave en las esquinas"},
  curvas:{name:"Curvas", hint:"Líneas finas tipo mapa"},
  cuaderno:{name:"Cuaderno", hint:"Grilla de puntos"},
  vidrio:{name:"Vidrio", hint:"Paneles translúcidos"},
  plano:{name:"Plano", hint:"Fondo liso, sin textura"},
};
function applyBg(key){
  state.bg = BACKGROUNDS[key] ? key : "plano";
  document.body.classList.forEach(c=>{ if(c.startsWith("bg-")) document.body.classList.remove(c); });
  if(state.bg!=="plano") document.body.classList.add("bg-"+state.bg);
}
function applyDensity(d){ state.density = d==="dense"?"dense":"normal"; document.body.classList.toggle("dense", state.density==="dense"); }
/* colores estables por área y por responsable */
const TAG_COLORS = ["#378ADD","#7F77DD","#1D9E75","#BA7517","#D4537E","#0C447C","#0f8a6e","#b06a3c","#7b4fd0","#c2353a"];
function hashIdx(str,n){ let h=0; for(let i=0;i<str.length;i++) h=(h*31+str.charCodeAt(i))>>>0; return h%n; }
const tagColor = s => TAG_COLORS[hashIdx(s||"",TAG_COLORS.length)];
const ICONS = {
  link:`<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>`,
  clip:`<svg viewBox="0 0 24 24"><path d="m21 11-8.6 8.6a6 6 0 0 1-8.5-8.5l8.6-8.6a4 4 0 0 1 5.7 5.7l-8.6 8.6a2 2 0 0 1-2.8-2.8l8-8"/></svg>`,
};

/* ---------- Secciones operativas ---------- */
// Qué áreas (de Seguimiento de Tareas) agrupa cada sección.
const SECTION_AREAS = {
  admin:["Administración","Contabilidad","Finanzas"],
  calidad:["Calidad"],
  logistica:["Logística","Compras"],
  sistemas:["Sistemas"],
  leex:["LEEX"],
};
const OPS_ENABLED = ["admin","calidad","logistica","sistemas","leex"]; // secciones operativas activas
const REPO_SECTIONS = ["admin","calidad"]; // secciones con pestaña Repositorio
const VENC_TIPO = ["Impuesto","Contrato","Licencia","Seguro","Certificación","Servicio","Pago","Habilitación","Auditoría","Otro"];
const PERIODICIDAD = [["unica","Única vez"],["mensual","Mensual"],["bimestral","Bimestral"],["trimestral","Trimestral"],["cuatrimestral","Cuatrimestral"],["semestral","Semestral"],["anual","Anual"]];
const perLabel = k => (PERIODICIDAD.find(p=>p[0]===k)||["","Única vez"])[1];
const PAGO_ESTADOS = [{key:"pend",label:"Pendiente",cls:"st-sin"},{key:"proc",label:"En proceso",cls:"st-proc"},{key:"comp",label:"Completado",cls:"st-comp"}];
const pagoEstMeta = k => PAGO_ESTADOS.find(s=>s.key===k) || PAGO_ESTADOS[0];
const money = n => (Number(n)||0).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2});
const finUsd = p => { const ars=Number(p&&p.importeArs)||0, tc=Number(p&&p.tc)||0; return tc?ars/tc:0; };
function parseArsNumber(str){
  if(str==null) return 0;
  let s=String(str).trim().replace(/\$/g,"").replace(/\s/g,"");
  if(!s) return 0;
  if(s.includes(",")){ s=s.replace(/\./g,"").replace(",","."); }
  else{ const parts=s.split("."); if(!(parts.length===2&&parts[1].length<=2)) s=s.replace(/\./g,""); }
  const n=parseFloat(s);
  return isNaN(n)?0:n;
}

/* ============================================================
   Estado
   ============================================================ */
const DEFAULTS = {
  areas:["Administración","Contabilidad","Finanzas","Marketing","Calidad","Logística","Compras","Sistemas","LEEX"],
  responsables:["Alejandro","Diego","Leandro","Claudio"],
  finConceptos:["Sueldos","VEP Nacionalización","Comex Pago Exterior","Préstamo"],
  shortcuts:[{ic:"📅",label:"Notion Calendar",url:"#",section:"dashboard"},{ic:"✉️",label:"Correo",url:"#",section:"dashboard"},{ic:"🗂️",label:"Notion",url:"#",section:"dashboard"},{ic:"📊",label:"Odoo",url:"#",section:"dashboard"}],
  theme:"claro",
};
const state = {
  view:"dashboard", taskView:"tabla", scale:1, seq:1,
  sort:{col:"due",dir:"asc"}, group:"", showDone:false,
  objSel:null, objReviewMonth:null, objFilterArea:"", justSavedReview:null,
  secTab:"tareas", vencFilter:{tipo:"",status:""}, reuSel:null, secScEdit:false, reuView:"lista",
  areas:[], responsables:[], objetivos:[], shortcuts:[], theme:"claro", bg:"plano", density:"normal", ui2:false, homeTab:"todo", navAreas:true, lgroup:"due", dwLogAll:false,
  filters:{estado:"",area:"",resp:"",venc:"",q:"",prio:"",mine:"",proy:""},
  tasks:[], vencimientos:[], reuniones:[], documentos:[], bloques:[],
  blocksDate:null, blockPick:null, blkView:"agenda", blkOpen:null, weekReview:null, weekRef:null, wkQ:"", freeOpen:false, wkFold:{}, wkFoldB:{}, wkTrayFold:true,
  foros:[], mesaFiltro:"", mesaTab:"reuniones",
  calUrls:[], calView:"mes", calCursor:null, calEvents:[], calLoading:false, calError:"", calLoaded:false, calEditing:false,
  eventos:[], calLayers:{bloques:true,reuniones:true,vencimientos:true,tareas:true,eventos:true,google:true}, calDaySel:null, evtSel:null,
  cal:{}, calLoaded:false, calLoading:false, calError:null,
  adm:{}, admLoaded:false, admLoading:false, admError:null, admCierreSel:null,
  finPagos:[], finConceptos:[], finTC:0, finFilters:{concepto:"",estado:"",desde:"",hasta:"",q:""}, finGroup:"semana",
};

/* ============================================================
   Helpers
   ============================================================ */
const $ = (s,el=document)=>el.querySelector(s);
const esc = s => (s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = d => d ? new Date(d+"T00:00").toLocaleDateString("es-AR",{day:"2-digit",month:"short"}) : "—";
const today = () => new Date().toISOString().slice(0,10);
function dueClass(d){ if(!d)return""; if(d<today())return"due-over"; const diff=(new Date(d)-new Date(today()))/864e5; return diff<=3?"due-soon":""; }
const daysUntil = d => Math.round((new Date(d+"T00:00")-new Date(today()+"T00:00"))/864e5);
const isOpen = t => t.status!=='comp'&&t.status!=='desc';
function dueBucket(t){ if(!isOpen(t))return 5; if(!t.due)return 4; const n=daysUntil(t.due); if(n<0)return 0; if(n===0)return 1; if(n<=7)return 2; return 3; }
const DUE_BUCKETS=["Vencidas","Hoy","Próximos 7 días","Más adelante","Sin fecha","Cerradas"];
function dueRel(t){
  if(!t.due||!isOpen(t))return "";
  const n=daysUntil(t.due);
  if(n<0)return `Venció hace ${-n} d`;
  if(n===0)return "Vence hoy";
  if(n===1)return "Mañana";
  if(n<=7)return `En ${n} días`;
  return "";
}
const initials = n => n ? n.trim().slice(0,2).toUpperCase() : "?";
const currentYM = () => today().slice(0,7);
const clampMonth = ym => MONTHS.includes(ym) ? ym : MONTHS[MONTHS.length-1];
const CUR = clampMonth(currentYM());
const getObjById = id => state.objetivos.find(o=>o.id===id);
function newObjetivo(tag,name){ return {id:crypto.randomUUID(),tag,name,area:"",owner:"",status:"En curso",indicators:[],plan:[],reviews:[]}; }

let toastTimer=null;
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2200); }

/* ============================================================
   Persistencia (Supabase)
   ============================================================ */
let LEGACY_TASKS=false; // true si la base todavía no tiene las columnas prio/activity (falta correr la migración)
function serTask(t){
  const o={id:t.id,user_id:UID,n:t.n,created:t.created||null,title:t.title||"",status:t.status||"sin",due:t.due||null,area:t.area||null,resp:t.resp||null,obj:t.obj||null,url:t.url||null,file:t.file||null,files:t.files||[],detail:t.detail||null,recur:t.recur||null,cuad:t.cuad||null,subs:t.subs||[]};
  if(PROY_OK){ o.proyecto_id=t.proyecto_id||null; o.fase=t.fase||null; o.proy_meta=t.pmeta||{}; }
if(LEGACY_TASKS){ if(isUrg(t)&&o.status==='sin')o.status='urg'; return o; } // sin migración: guardamos como antes
  o.prio=t.prio||null; o.activity=(t.log||[]).slice(-80); return o;
}
function serObj(o){ return {id:o.id,user_id:UID,tag:o.tag||"",name:o.name||"",area:o.area||null,owner:o.owner||null,status:(o.plan&&o.plan.v===2)?OBJ_EST_DB[objStats(o).est]:(o.status||"En curso"),indicators:o.indicators||[],plan:o.plan||[],reviews:o.reviews||[]}; }
function deTask(r){
  const legacyUrg=r.status==='urg';
  return {id:r.id,n:r.n,proyecto_id:r.proyecto_id||"",fase:r.fase||"",pmeta:r.proy_meta||{},created:r.created||"",title:r.title||"",status:legacyUrg?"sin":(r.status||"sin"),prio:r.prio||(legacyUrg?"alta":""),due:r.due||"",area:r.area||"",resp:r.resp||"",obj:r.obj||"",url:r.url||"",file:r.file||null,files:r.files||[],detail:r.detail||"",recur:r.recur||"",cuad:r.cuad||"",
    subs:(r.subs||[]).map(x=>({t:x.t||"",d:!!x.d,r:x.r||""})),log:Array.isArray(r.activity)?r.activity:[]};
}
function deObj(r){ return {id:r.id,tag:r.tag||"",name:r.name||"",area:r.area||"",owner:r.owner||"",status:r.status||"En curso",indicators:r.indicators||[],plan:r.plan||[],reviews:r.reviews||[]}; }
function serVenc(v){ return {id:v.id,user_id:UID,area:v.area||null,concepto:v.concepto||"",tipo:v.tipo||null,due:v.due||null,periodicidad:v.periodicidad||"unica",resp:v.resp||null,status:v.status||"pend",url:v.url||null,nota:v.nota||null}; }
function deVenc(r){ return {id:r.id,area:r.area||"",concepto:r.concepto||"",tipo:r.tipo||"",due:r.due||"",periodicidad:r.periodicidad||"unica",resp:r.resp||"",status:r.status||"pend",url:r.url||"",nota:r.nota||""}; }
function serFinPago(p){ return {id:p.id,user_id:UID,fecha:p.fecha||null,concepto:p.concepto||null,detalle:p.detalle||null,importe_ars:p.importeArs!=null&&p.importeArs!==""?Number(p.importeArs):null,tc:p.tc!=null&&p.tc!==""?Number(p.tc):null,estado:p.estado||"pend"}; }
function deFinPago(r){ return {id:r.id,fecha:r.fecha||"",concepto:r.concepto||"",detalle:r.detalle||"",importeArs:r.importe_ars!=null?Number(r.importe_ars):0,tc:r.tc!=null?Number(r.tc):0,estado:r.estado||"pend"}; }
function serReu(r){ return {id:r.id,user_id:UID,area:r.area||null,tipo:r.tipo||null,fecha:r.fecha||null,titulo:r.titulo||"",participantes:r.participantes||"",temas:r.m?MINUTA_PFX+JSON.stringify(r.m):(r.temas||""),decisiones:r.m?reuDecTxt(r):(r.decisiones||""),pend:r.pend||"",compromisos:r.compromisos||[],urls:r.urls||[],archivos:r.archivos||[],proxima:r.proxima||null}; }
function deReu(r){ return {id:r.id,area:r.area||"",tipo:r.tipo||"",fecha:r.fecha||"",titulo:r.titulo||"",participantes:r.participantes||"",temas:r.temas||"",decisiones:r.decisiones||"",pend:r.pend||"",compromisos:(r.compromisos||[]).map(c=>({t:c.t||"",done:!!c.done,taskId:c.taskId||null,resp:c.resp||"",due:c.due||"",tema:c.tema||""})),urls:r.urls||[],archivos:r.archivos||[],proxima:r.proxima||""}; }
function serDoc(d){ return {id:d.id,user_id:UID,area:d.area||null,titulo:d.titulo||"",categoria:d.categoria||null,url:d.url||null,files:d.files||[],nota:d.nota||null,fecha:d.fecha||null}; }
function deDoc(r){ return {id:r.id,area:r.area||"",titulo:r.titulo||"",categoria:r.categoria||"",url:r.url||"",files:r.files||[],nota:r.nota||"",fecha:r.fecha||""}; }
function serBloque(b){ return {id:b.id,user_id:UID,fecha:b.fecha||null,nombre:b.nombre||"",inicio:b.inicio||null,fin:b.fin||null,orden:b.orden||0,tareas:b.tareas||[]}; }
function deBloque(r){ return {id:r.id,fecha:r.fecha||"",nombre:r.nombre||"",inicio:r.inicio||"",fin:r.fin||"",orden:r.orden||0,tareas:r.tareas||[]}; }
function serEvento(e){ return {id:e.id,user_id:UID,fecha:e.fecha||null,fin_fecha:e.finFecha||null,inicio:e.inicio||null,fin:e.fin||null,titulo:e.titulo||"",nota:e.nota||null,color:e.color||null}; }
function deEvento(r){ return {id:r.id,fecha:r.fecha||"",finFecha:r.fin_fecha||"",inicio:r.inicio||"",fin:r.fin||"",titulo:r.titulo||"",nota:r.nota||"",color:r.color||""}; }

const timers = {};
function db(){ return sb && UID; }
function scheduleSaveTask(id){ if(!db())return; clearTimeout(timers["t"+id]); timers["t"+id]=setTimeout(()=>saveTaskNow(id),500); }
async function saveTaskNow(id){
  if(!db())return; const t=state.tasks.find(x=>x.id===id); if(!t)return;
  setSaving(true);
  let {error}=await sb.from("tasks").upsert(serTask(t));
  if(error&&!LEGACY_TASKS&&/prio|activity/i.test(error.message)){
    LEGACY_TASKS=true; toast("Falta correr la migración de tareas (prioridad e historial) en Supabase. Se guarda igual, sin historial.");
    ({error}=await sb.from("tasks").upsert(serTask(t)));
  }
  setSaving(false);
  if(error)toast("No se pudo guardar: "+error.message);
}
let savingN=0;
function setSaving(on){ savingN=Math.max(0,savingN+(on?1:-1)); const el=$("#dwSave"); if(el){ el.classList.toggle("busy",savingN>0); el.textContent=savingN>0?"Guardando…":"Guardado"; } }
async function deleteTaskDb(id){ if(!db())return; const {error}=await sb.from("tasks").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }
function scheduleSaveObj(id){ if(!db())return; clearTimeout(timers["o"+id]); timers["o"+id]=setTimeout(()=>saveObjNow(id),500); }
async function saveObjNow(id){ if(!db())return; const o=getObjById(id); if(!o)return; const {error}=await sb.from("objetivos").upsert(serObj(o)); if(error)toast("No se pudo guardar: "+error.message); }
async function deleteObjDb(id){ if(!db())return; const {error}=await sb.from("objetivos").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }
function scheduleSaveSettings(){ if(!db())return; clearTimeout(timers.settings); timers.settings=setTimeout(saveSettingsNow,500); }
async function saveSettingsNow(){ if(!db())return; const {error}=await sb.from("settings").upsert({user_id:UID,areas:state.areas,responsables:state.responsables,shortcuts:state.shortcuts,theme:state.theme,prefs:{blkView:state.blkView,bg:state.bg,density:state.density,ui2:state.ui2,scale:state.scale,navAreas:state.navAreas,foros:state.foros,calUrls:state.calUrls,calLayers:state.calLayers,finConceptos:state.finConceptos,finTC:state.finTC,objRev:state.objRev},updated_at:new Date().toISOString()}); if(error){ if(/prefs/.test(error.message)){ const {error:e2}=await sb.from("settings").upsert({user_id:UID,areas:state.areas,responsables:state.responsables,shortcuts:state.shortcuts,theme:state.theme,updated_at:new Date().toISOString()}); if(e2)toast("No se pudo guardar config: "+e2.message); } else toast("No se pudo guardar config: "+error.message); } }
function getVenc(id){ return state.vencimientos.find(v=>v.id===id); }
function scheduleSaveVenc(id){ if(!db())return; clearTimeout(timers["v"+id]); timers["v"+id]=setTimeout(()=>saveVencNow(id),500); }
async function saveVencNow(id){ if(!db())return; const v=getVenc(id); if(!v)return; const {error}=await sb.from("vencimientos").upsert(serVenc(v)); if(error)toast("No se pudo guardar: "+error.message); }
async function deleteVencDb(id){ if(!db())return; const {error}=await sb.from("vencimientos").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }
function getFinPago(id){ return state.finPagos.find(p=>p.id===id); }
function scheduleSaveFinPago(id){ if(!db())return; clearTimeout(timers["fp"+id]); timers["fp"+id]=setTimeout(()=>saveFinPagoNow(id),500); }
async function saveFinPagoNow(id){ if(!db())return; const p=getFinPago(id); if(!p)return; const {error}=await sb.from("fin_pagos").upsert(serFinPago(p)); if(error)toast("No se pudo guardar: "+error.message); }
async function deleteFinPagoDb(id){ if(!db())return; const {error}=await sb.from("fin_pagos").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }
function getReu(id){ return state.reuniones.find(r=>r.id===id); }
function scheduleSaveReu(id){ if(!db())return; clearTimeout(timers["r"+id]); timers["r"+id]=setTimeout(()=>saveReuNow(id),500); }
async function saveReuNow(id){ if(!db())return; const r=getReu(id); if(!r)return; const {error}=await sb.from("reuniones").upsert(serReu(r)); if(error)toast("No se pudo guardar: "+error.message); }
async function deleteReuDb(id){ if(!db())return; const {error}=await sb.from("reuniones").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }
function getDoc(id){ return state.documentos.find(d=>d.id===id); }
function scheduleSaveDoc(id){ if(!db())return; clearTimeout(timers["d"+id]); timers["d"+id]=setTimeout(()=>saveDocNow(id),500); }
async function saveDocNow(id){ if(!db())return; const d=getDoc(id); if(!d)return; const {error}=await sb.from("documentos").upsert(serDoc(d)); if(error)toast("No se pudo guardar: "+error.message); }
async function deleteDocDb(id){ if(!db())return; const {error}=await sb.from("documentos").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }
function getBloque(id){ return state.bloques.find(b=>b.id===id); }
function scheduleSaveBloque(id){ if(!db())return; clearTimeout(timers["b"+id]); timers["b"+id]=setTimeout(()=>saveBloqueNow(id),500); }
async function saveBloqueNow(id){ if(!db())return; const b=getBloque(id); if(!b)return; const {error}=await sb.from("bloques_dia").upsert(serBloque(b)); if(error)toast("No se pudo guardar: "+error.message); }
async function deleteBloqueDb(id){ if(!db())return; const {error}=await sb.from("bloques_dia").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }
function getEvento(id){ return state.eventos.find(e=>e.id===id); }
function scheduleSaveEvento(id){ if(!db())return; clearTimeout(timers["e"+id]); timers["e"+id]=setTimeout(()=>saveEventoNow(id),500); }
async function saveEventoNow(id){ if(!db())return; const e=getEvento(id); if(!e)return; const {error}=await sb.from("eventos_cal").upsert(serEvento(e)); if(error)toast("No se pudo guardar: "+error.message); }
async function deleteEventoDb(id){ if(!db())return; const {error}=await sb.from("eventos_cal").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }

/* ---------- Storage (bucket "archivos") ---------- */
async function uploadFile(file){
  if(!db()){ toast("Iniciá sesión para subir archivos"); return null; }
  const safe=file.name.replace(/[^\w.\-]+/g,"_");
  const path=`${UID}/${crypto.randomUUID()}-${safe}`;
  const {error}=await sb.storage.from("archivos").upload(path,file,{upsert:false});
  if(error){ toast("Error al subir: "+error.message); return null; }
  return {name:file.name,path};
}
async function openFile(path){
  if(!db())return;
  const {data,error}=await sb.storage.from("archivos").createSignedUrl(path,3600);
  if(error){ toast("No se pudo abrir: "+error.message); return; }
  window.open(data.signedUrl,"_blank");
}
async function removeStorage(path){ if(!db()||!path)return; try{ await sb.storage.from("archivos").remove([path]); }catch(e){} }

async function loadAll(){
  // settings
  let st=null;
  { const {data}=await sb.from("settings").select("*").eq("user_id",UID).maybeSingle(); st=data; }
  if(!st){ state.areas=[...DEFAULTS.areas]; state.responsables=[...DEFAULTS.responsables]; state.finConceptos=[...DEFAULTS.finConceptos]; state.finTC=0; state.shortcuts=DEFAULTS.shortcuts.map(s=>({...s})); state.theme=DEFAULTS.theme; await saveSettingsNow(); }
  else { state.areas=st.areas||[]; state.responsables=st.responsables||[]; state.shortcuts=st.shortcuts||[]; state.theme=st.theme||"bosque"; if(st.prefs&&st.prefs.blkView)state.blkView=st.prefs.blkView; if(st.prefs&&st.prefs.bg)state.bg=st.prefs.bg; if(st.prefs&&st.prefs.density)state.density=st.prefs.density; if(st.prefs&&st.prefs.ui2)state.ui2=true; if(st.prefs&&st.prefs.scale)setScaleTo(st.prefs.scale); if(st.prefs&&st.prefs.navAreas===false)state.navAreas=false; if(st.prefs&&Array.isArray(st.prefs.foros))state.foros=st.prefs.foros; if(st.prefs&&Array.isArray(st.prefs.calUrls))state.calUrls=st.prefs.calUrls; if(st.prefs&&st.prefs.calLayers)state.calLayers={...state.calLayers,...st.prefs.calLayers}; state.finConceptos=(st.prefs&&Array.isArray(st.prefs.finConceptos)&&st.prefs.finConceptos.length)?st.prefs.finConceptos:[...DEFAULTS.finConceptos]; state.finTC=(st.prefs&&typeof st.prefs.finTC==='number')?st.prefs.finTC:0; state.objRev=(st.prefs&&st.prefs.objRev)||{}; }
  // Rediseño 2026: una sola vez pasamos a la paleta nueva y al fondo liso (se puede volver desde Configuración)
  if(!state.ui2){ state.theme=(state.theme==="pizarra")?"oscuro":"claro"; state.bg="plano"; state.ui2=true; scheduleSaveSettings(); }
  applyTheme(state.theme); applyBg(state.bg); applyDensity(state.density);
  // tasks
  { const {data}=await sb.from("tasks").select("*").eq("user_id",UID).order("n",{ascending:true}); state.tasks=(data||[]).map(deTask); }
// proyectos
await loadProyectos();
  // objetivos
  { const {data}=await sb.from("objetivos").select("*").eq("user_id",UID).order("inserted_at",{ascending:true}); state.objetivos=(data||[]).map(deObj); }
  // vencimientos
  { const {data,error}=await sb.from("vencimientos").select("*").eq("user_id",UID).order("due",{ascending:true}); if(error&&/relation|does not exist/i.test(error.message))toast("Falta correr la migración de Vencimientos en Supabase."); state.vencimientos=(data||[]).map(deVenc); }
  // reuniones
  { const {data}=await sb.from("reuniones").select("*").eq("user_id",UID).order("fecha",{ascending:false}); state.reuniones=(data||[]).map(deReu); }
  // documentos
  { const {data,error}=await sb.from("documentos").select("*").eq("user_id",UID).order("inserted_at",{ascending:false}); if(error&&/relation|does not exist/i.test(error.message))toast("Falta correr la migración v3 (Repositorio) en Supabase."); state.documentos=(data||[]).map(deDoc); }
  // bloques del día
  { const {data,error}=await sb.from("bloques_dia").select("*").eq("user_id",UID).order("orden",{ascending:true}); if(error&&/relation|does not exist/i.test(error.message))toast("Falta correr la migración de Bloques del día en Supabase."); state.bloques=(data||[]).map(deBloque); }
  { const {data,error}=await sb.from("eventos_cal").select("*").eq("user_id",UID); if(error&&/relation|does not exist/i.test(error.message))toast("Falta correr la migración del Calendario (eventos_cal) en Supabase."); state.eventos=(data||[]).map(deEvento); }
  // planificación financiera
  { const {data,error}=await sb.from("fin_pagos").select("*").eq("user_id",UID).order("fecha",{ascending:true}); if(error&&/relation|does not exist/i.test(error.message))toast("Falta correr la migración de Planificación Financiera en Supabase."); state.finPagos=(data||[]).map(deFinPago); }
  state.seq = state.tasks.reduce((m,t)=>Math.max(m,t.n||0),0)+1;
}

/* ============================================================
   Navegación / render raíz
   ============================================================ */
function crumbSub(){
  const h=$("#crumb"); if(!h)return;
  const fecha=Cap(new Date().toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"}));
  const open=state.tasks.filter(isOpen), over=open.filter(t=>t.due&&t.due<today()).length;
  let extra="";
  if(state.view==="dashboard") extra=` · ${open.length} pendiente${open.length===1?'':'s'}${over?` · <b>${over} vencida${over===1?'':'s'}</b>`:''}`;
  else if(state.view==="tareas") extra=` · ${open.length} abierta${open.length===1?'':'s'}${over?` · <b>${over} vencida${over===1?'':'s'}</b>`:''}`;
  else if(state.view==="proyectos") extra=proySubtitle();
else { const hoy=open.filter(t=>t.due&&t.due<=today()).length; if(hoy) extra=` · ${hoy} tarea${hoy===1?'':'s'} vencida${hoy===1?'':'s'} o para hoy`; }
  h.insertAdjacentHTML("beforeend",`<small>${fecha}${extra}</small>`);
}
function topActions(){
  const a=$("#topActions"); if(!a)return;
  const nt=`<button class="btn-primary" data-act="addTask" title="Nueva tarea (N)">＋ <span class="lbl">Nueva tarea</span></button>`;
  if(state.view==="dashboard") a.innerHTML=`<button class="btn-ghost" data-act="revSemanal">✓ Revisión semanal</button>${nt}`;
  else if(state.view==="tareas") a.innerHTML=(state.taskView==='tabla'?`<button class="btn-ghost" data-act="exportTasksXlsx">⤓ Exportar a Excel</button>`:'')+nt;
  else if(state.view==="proyectos") a.innerHTML=proyTopActions();
else a.innerHTML="";
  bindContentArea(a);
}
const NAV_IC={
  dashboard:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  objetivos:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  tareas:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
  proyectos:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M8 13h5M8 16.5h8"/>',
mesa:'<path d="M5 21V4h11l-1.6 4L16 12H5"/>',
  calendario:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  admin:'<path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3S9.5 10.5 12 11s4.5 1.3 4.5 3.3-2 3.2-4.5 3.2-4.5-1.3-4.5-3"/>',
  calidad:'<path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.5-4 6-.6z"/>',
  logistica:'<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
  sistemas:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  leex:'<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8l4 4-4 4-4-4z"/>',
  reuniones:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5M14.5 14.3c3 .1 5.5 1.8 5.5 4.7"/>',
  config:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
};
const navIc = id => `<svg viewBox="0 0 24 24">${NAV_IC[id]||'<circle cx="12" cy="12" r="7"/>'}</svg>`;
function navBadges(){
  const b={};
  const over=state.tasks.filter(t=>isOpen(t)&&t.due&&t.due<today()).length; if(over)b.tareas=[over,''];
  try{ const mv=mesaOpenComps().filter(x=>compVencido(x.c)).length; if(mv)b.mesa=[mv,'']; }catch(e){}
  OPS_ENABLED.forEach(id=>{ const areas=SECTION_AREAS[id]||[]; const n=state.tasks.filter(t=>isOpen(t)&&areas.includes(t.area)&&isUrg(t)).length; if(n)b[id]=[n,'o']; });
  return b;
}
const NAV_MAIN=["dashboard","objetivos","proyectos","tareas","reuniones"];
const NAV_AREAS=["admin","calidad","mesa","logistica","sistemas","leex"];
function renderNav(){
  const b=navBadges();
  const item=s=>`<a href="#" class="${state.view===s.id?'active':''}" data-go="${s.id}" title="${esc(s.label)}">${navIc(s.id)}<span>${esc(s.label)}</span>${b[s.id]?`<span class="nbdg ${b[s.id][1]}">${b[s.id][0]}</span>`:''}</a>`;
  const sec=id=>SECTIONS.find(s=>s.id===id);
  const main=NAV_MAIN.map(sec).filter(Boolean), ops=NAV_AREAS.map(sec).filter(Boolean);
  const opsOn=ops.some(s=>s.id===state.view);
  // Menú superior: «Áreas» se despliega como lista desplegable (abierta sólo mientras se usa)
  const open=!!state.navAreasOpen;
  const nb=ops.reduce((n,s)=>n+(b[s.id]&&b[s.id][1]!=='o'?+b[s.id][0]||0:0),0);
  $("#nav").innerHTML = main.map(item).join("")
    + `<div class="ndrop ${open?'open':''}"><button class="ngrp ${open?'open':''} ${opsOn?'active':''}" id="navAreasT" aria-expanded="${open}" aria-haspopup="true">Áreas${nb?`<span class="nbdg">${nb}</span>`:''}<i>›</i></button><div class="nsub" style="${open?'':'display:none'}">${ops.map(item).join("")}</div></div>`;
  $("#nav").querySelectorAll("a[data-go]").forEach(a=>a.onclick=e=>{ e.preventDefault(); state.navAreasOpen=false; go(a.dataset.go); });
  $("#navAreasT").onclick=e=>{ e.stopPropagation(); state.navAreasOpen=!open; renderNav(); };
  const g=$("#goCfg"); if(g)g.classList.toggle("on",state.view==="config");
}
function go(id){ state.view=id; state.objSel=null; state.objRevView=false; state.proySel=null; state.secTab="tareas"; state.reuSel=null; state.secScEdit=false; document.body.classList.remove("nav-open"); if(drawerId)closeTask(true); render(); scrollTopPage(); }
function scrollTopPage(){ const c=$("#content"); if(c)c.scrollTop=0; const m=document.querySelector(".main"); if(m)m.scrollTop=0; }
function setScaleTo(v){ state.scale=Math.min(1.35,Math.max(.82,+v||1)); document.documentElement.style.setProperty("--scale",state.scale.toFixed(2)); document.querySelectorAll("#fsSeg button").forEach(b=>b.classList.toggle("on",Math.abs(+b.dataset.sc-state.scale)<.01)); }
function setScale(dir){ setScaleTo(dir===0?1:state.scale+dir*0.1); }

function render(){
  document.body.className=document.body.className.replace(/\bv-\S+/g,"").trim(); document.body.classList.add("v-"+state.view);
  renderNav();
  const sec=SECTIONS.find(s=>s.id===state.view);
  if(state.view==='config') $("#crumb").innerHTML="Configuración";
  else if(state.view==='dashboard'){ const hh=new Date().getHours(), sal=hh<13?"Buen día":(hh<20?"Buenas tardes":"Buenas noches"); $("#crumb").innerHTML=state.userFirst?`${sal},<br>${esc(state.userFirst)}.`:sal; }
  else if(state.view==='tareas') $("#crumb").innerHTML="Seguimiento de tareas";
else if(state.view==='proyectos') $("#crumb").innerHTML=proyCrumb();
  else if(state.view==='objetivos'&&state.objRevView&&!state.objSel){ $("#crumb").innerHTML=`<span class="crumb">Objetivos / </span>Revisión mensual`; }
  else if(state.view==='objetivos'){ const o=state.objSel?getObjById(state.objSel):null; $("#crumb").innerHTML=o?`<span class="crumb">Objetivos / </span>${esc(o.tag)}`:`Objetivos`; }
  else $("#crumb").innerHTML=`${esc(sec?sec.label:'')}`;
  crumbSub(); topActions();
  const c=$("#content");
  if(state.view==="dashboard") c.innerHTML=viewDashboard();
  else if(state.view==="tareas"){ c.innerHTML=viewTasks(); paintTasks(); }
  else if(state.view==="objetivos") c.innerHTML=state.objSel?objDetail(getObjById(state.objSel)):objList();
  else if(state.view==="proyectos") c.innerHTML=viewProyectos();
else if(state.view==="config") c.innerHTML=viewConfig();
  else if(state.view==="mesa") c.innerHTML=viewMesa();
  else if(state.view==="reuniones") c.innerHTML=viewReunionesAll();
  else if(state.view==="calendario"){ c.innerHTML=viewCalendario(); if(!state.calEditing)paintCalendar(); }
  else if(OPS_ENABLED.includes(state.view)) c.innerHTML=sectionView(state.view);
  else c.innerHTML=viewPlaceholder(sec);
  bindContent();
  c.querySelectorAll('.mn-notas,.og-name').forEach(growTa);
  animateCounters(c);
  syncDock();
}

/* event delegation para el contenido renderizado por innerHTML */
function bindContent(){
  const c=$("#content");
  c.querySelectorAll("[data-act]").forEach(el=>{
    const act=el.dataset.act;
    const handler=ACTIONS[act];
    if(!handler) return;
    const ev = el.dataset.ev || (el.tagName==="SELECT"||el.tagName==="INPUT"||el.tagName==="TEXTAREA" ? "change":"click");
    el["on"+ev]=e=>handler(el,e);
    if(el.dataset.input!==undefined) el.oninput=e=>handler(el,e);
  });
}

/* ============================================================
   DASHBOARD
   ============================================================ */
/* ---------- Inicio ---------- */
const ATT_IC={
  task:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  flag:'<path d="M5 21V4h11l-1.6 4L16 12H5"/>',
  money:'<path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3S9.5 10.5 12 11s4.5 1.3 4.5 3.3-2 3.2-4.5 3.2-4.5-1.3-4.5-3"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const aic = k => `<svg viewBox="0 0 24 24">${ATT_IC[k]}</svg>`;
function relTag(d){ // etiqueta de vencimiento para "Requiere atención"
  const n=daysUntil(d);
  if(n<0) return [`Vencida hace ${-n} día${n===-1?'':'s'}`,''];
  if(n===0) return ["Vence hoy","o"];
  if(n===1) return ["Vence mañana","g"];
  return [`En ${n} días`,"g"];
}
function attentionItems(){
  const t0=today(), items=[];
  state.tasks.filter(isOpen).forEach(t=>{
    const due=t.due, n=due?daysUntil(due):null;
    if(!(isUrg(t)||(due&&n<=7)))return;
    const kind=due&&n<0?'venc':(due&&n===0?'hoy':(due&&n<=7?'prox':'urg'));
    const tag=due?relTag(due):["Urgente · sin fecha",""];
    items.push({kind,sortKey:(due||'9999-12-31')+(isUrg(t)?'0':'1'),type:'task',id:t.id,
      title:t.title,sub:`${taskCode(t)}${t.area?' · '+esc(t.area):''}${t.resp?' · '+esc(t.resp):''}`,urg:isUrg(t),tag,ic:'task',icc:kind==='venc'?'':(kind==='hoy'?'o':'b')});
  });
  try{ mesaOpenComps().forEach(({r,c})=>{ if(!c.due)return; const n=daysUntil(c.due); if(n>7)return;
    items.push({kind:n<0?'venc':(n===0?'hoy':'prox'),sortKey:c.due+'2',type:'reu',id:r.id,title:c.t,sub:`Compromiso · ${esc((foroById(r.tipo)||{}).label||r.titulo||'Mesa Ejecutiva')}${c.resp?' · '+esc(c.resp):''}`,tag:relTag(c.due),ic:'flag',icc:n<0?'':'o'}); }); }catch(e){}
  state.vencimientos.filter(v=>v.status!=='ok'&&v.due).forEach(v=>{ const n=daysUntil(v.due); if(n>7)return; const sec=SECTIONS.find(x=>x.id===v.area);
    items.push({kind:n<0?'venc':(n===0?'hoy':'prox'),sortKey:v.due+'3',type:'venc',id:v.id,area:v.area,title:v.concepto||'(sin concepto)',sub:`Vencimiento · ${esc(v.tipo||'')}${sec?' · '+esc(sec.label):''}`,tag:relTag(v.due),ic:'money',icc:n<0?'':'g'}); });
  return items.sort((a,b)=>a.sortKey<b.sortKey?-1:1);
}
function upcomingDates(){
  const t0=today(), lim=new Date(Date.now()+21*864e5).toISOString().slice(0,10), out=[];
  const secName=id=>{ const s=SECTIONS.find(x=>x.id===id); return s?s.label:''; };
  state.reuniones.forEach(r=>{
    if(r.fecha&&r.fecha>=t0&&r.fecha<=lim) out.push({d:r.fecha,t:r.titulo||((foroById(r.tipo)||{}).label)||'Reunión',s:secName(r.area),k:'Reunión',c:'var(--blue)',go:['reu',r.id,r.area]});
    if(r.proxima&&r.proxima>=t0&&r.proxima<=lim) out.push({d:r.proxima,t:'Seguimiento: '+(r.titulo||((foroById(r.tipo)||{}).label)||'reunión'),s:secName(r.area),k:'Reunión',c:'var(--blue)',go:['reu',r.id,r.area]});
  });
  state.eventos.forEach(e=>{ if(e.fecha&&e.fecha>=t0&&e.fecha<=lim) out.push({d:e.fecha,t:e.titulo||'Evento',s:e.inicio?e.inicio+(e.fin?'–'+e.fin:''):'Todo el día',k:'Evento',c:'var(--accent)',go:['cal']}); });
  state.vencimientos.filter(v=>v.status!=='ok'&&v.due&&v.due>=t0&&v.due<=lim&&daysUntil(v.due)>7).forEach(v=>out.push({d:v.due,t:v.concepto||'Vencimiento',s:secName(v.area),k:'Vence',c:'var(--orange)',go:['venc',v.id,v.area]}));
  state.tasks.filter(t=>isOpen(t)&&t.due&&daysUntil(t.due)>7&&t.due<=lim).forEach(t=>out.push({d:t.due,t:t.title,s:taskCode(t)+(t.area?' · '+t.area:''),k:'Tarea',c:'var(--tx-dim)',go:['task',t.id]}));
  return out.sort((a,b)=>a.d<b.d?-1:1);
}
function kpiBar(parts){ const tot=parts.reduce((n,p)=>n+p[0],0)||1; return `<div class="kbar">${parts.filter(p=>p[0]>0).map(p=>`<i style="width:${p[0]/tot*100}%;background:${p[1]}"></i>`).join("")}</div>`; }
function homeCalendar(){
  const t0=today();
  const base=state.hcalM||t0.slice(0,7); const [y,m]=base.split("-").map(Number);
  const first=new Date(y,m-1,1), off=(first.getDay()+6)%7, days=new Date(y,m,0).getDate();
  const pad=n=>String(n).padStart(2,"0"), iso=d=>`${y}-${pad(m)}-${pad(d)}`;
  const items=d=>{ const o=[];
    state.tasks.filter(t=>isOpen(t)&&t.due===d).forEach(t=>o.push({c:t.due<t0?'var(--red)':'var(--accent)',t:t.title,s:taskCode(t),act:'open',id:t.id}));
    state.reuniones.filter(r=>r.fecha===d||r.proxima===d).forEach(r=>o.push({c:'var(--blue)',t:r.titulo||'Reunión',s:'Reunión',act:'homeReu',id:r.id}));
    state.eventos.filter(e=>e.fecha===d).forEach(e=>o.push({c:'var(--ochre,#d6a84a)',t:e.titulo||'Evento',s:e.inicio?e.inicio+(e.fin?'–'+e.fin:''):'Todo el día',act:'goCard',id:'cal'}));
    state.vencimientos.filter(v=>v.status!=='ok'&&v.due===d).forEach(v=>o.push({c:'var(--orange)',t:v.concepto||'Vencimiento',s:'Vencimiento',act:'homeVenc',id:v.area}));
    return o; };
  const MES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  let cells=""; for(let i=0;i<off;i++) cells+='<span class="hc-d hc-x"></span>';
  for(let d=1; d<=days; d++){ const f=iso(d), it=items(f), sel=(state.hcalSel||t0)===f;
    cells+=`<button class="hc-d${f===t0?' hc-hoy':''}${sel?' hc-sel':''}" data-act="hcalDay" data-id="${f}" aria-label="${d} de ${MES[m-1]}${it.length?', '+it.length+' pendientes':''}"><span>${d}</span><span class="hc-dots">${it.slice(0,4).map(x=>`<i style="background:${x.c}"></i>`).join("")}</span></button>`; }
  const sd=state.hcalSel||t0, list=items(sd), dd=new Date(sd+"T12:00");
  const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  const lis=list.length?list.map(x=>`<button class="hc-it" data-act="${x.act}" data-id="${esc(x.id||'')}"><i style="background:${x.c}"></i><span class="hc-t">${esc(x.t)}</span><span class="hc-s">${esc(x.s||'')}</span></button>`).join(""):`<div class="hc-empty">Nada para este día.</div>`;
  return `<div class="hcard hcal"><div class="hcard-h"><h3>Calendario</h3><div class="hc-nav"><button class="btn-ghost btn-sm" data-act="hcalNav" data-id="-1" aria-label="Mes anterior">‹</button><b>${MES[m-1]} ${y}</b><button class="btn-ghost btn-sm" data-act="hcalNav" data-id="1" aria-label="Mes siguiente">›</button></div></div>
    <div class="hc-grid">${["L","M","M","J","V","S","D"].map(x=>`<span class="hc-w">${x}</span>`).join("")}${cells}</div>
    <div class="hc-day"><div class="hc-dt">${DIAS[dd.getDay()]} ${dd.getDate()}</div>${lis}</div></div>`;
}
function viewDashboard(){
  const open=state.tasks.filter(isOpen), over=open.filter(t=>t.due&&t.due<today()), proc=open.filter(t=>t.status==='proc');
  const pnO=proc.filter(t=>!over.includes(t)).length;
  // objetivos
  const os=state.objetivos, avg=os.length?Math.round(os.reduce((a,o)=>a+objAvance(o),0)/os.length):0;
  // mesa
  let comps=[],mv=0,mt=0,md=0; try{ comps=mesaOpenComps(); mv=comps.filter(x=>compVencido(x.c)).length; mt=mesaReuniones().reduce((n,r)=>n+(r.compromisos||[]).length,0); md=mesaReuniones().reduce((n,r)=>n+(r.compromisos||[]).filter(c=>c.done).length,0); }catch(e){}
  // hoy (bloques)
  const hoyIds=[...new Set(state.bloques.filter(b=>b.fecha===today()).flatMap(b=>b.tareas||[]))];
  const hoyT=hoyIds.map(taskById).filter(Boolean), hoyDone=hoyT.filter(t=>t.status==='comp').length;
  const kpis=`<div class="kpis">
    <button class="kpi" data-act="goCard" data-id="tareas"><div class="kl">Tareas abiertas${over.length?`<span class="kr">${over.length} vencida${over.length===1?'':'s'}</span>`:''}</div><div class="kn" data-count="${open.length}">${open.length}</div>${kpiBar([[over.length,'var(--red)'],[pnO,'var(--orange)'],[open.length-over.length-pnO,'color-mix(in srgb,var(--tx) 22%,transparent)']])}</button>
    <button class="kpi" data-act="goCard" data-id="objetivos"><div class="kl">Objetivos · avance promedio</div><div class="kn">${avg}<small class="ok">% · ${os.length} en seguimiento</small></div>${kpiBar([[avg,avanceColor(avg)],[100-avg,'transparent']])}</button>
    <button class="kpi" data-act="goCard" data-id="mesa"><div class="kl">Compromisos abiertos${mv?`<span class="kr">${mv} vencido${mv===1?'':'s'}</span>`:''}</div><div class="kn">${comps.length}<small class="ok">${mt?`${md} de ${mt} cumplidos`:'Mesa Ejecutiva'}</small></div>${kpiBar([[md,'var(--green)'],[mt-md,'var(--line)']])}</button>
    <button class="kpi" data-act="homeBlocks"><div class="kl">Plan de hoy</div><div class="kn">${hoyDone}<small class="ok">de ${hoyT.length} tarea${hoyT.length===1?'':'s'} en bloques</small></div>${kpiBar([[hoyDone,'var(--accent)'],[hoyT.length-hoyDone||(!hoyT.length?1:0),'var(--line)']])}</button>
  </div>`;
  // requiere atención
  const all=attentionItems();
  const tabs=[["todo","Todo",all],["venc","Vencido",all.filter(i=>i.kind==='venc')],["hoy","Hoy",all.filter(i=>i.kind==='hoy')],["prox","Esta semana",all.filter(i=>i.kind==='prox'||i.kind==='urg')]];
  const cur=tabs.find(t=>t[0]===state.homeTab)||tabs[0];
  const MAX=9, list=cur[2].slice(0,MAX);
  const rows=list.map(i=>{
    const btn=i.type==='task'?`<button class="btn-ghost btn-sm abtn" data-act="open" data-id="${i.id}">Abrir</button><button class="achk" data-act="homeDone" data-id="${i.id}" title="Marcar como completada">${aic('check')}</button>`
      :i.type==='reu'?`<button class="btn-ghost btn-sm abtn" data-act="homeReu" data-id="${i.id}">Ver</button>`
      :`<button class="btn-ghost btn-sm abtn" data-act="homeVenc" data-id="${i.area}">Ver</button>`;
    return `<div class="att"><span class="aic ${i.icc}">${aic(i.ic)}</span><div class="am"><div class="at" title="${esc(i.title)}">${esc(i.title)}</div><div class="as">${i.urg?'<span class="flag">⚑ Urgente</span> · ':''}${i.sub}</div></div><span class="atag ${i.tag[1]}">${i.tag[0]}</span>${btn}</div>`;
  }).join("");
  const more=cur[2].length>MAX?`<button class="hmore" data-act="goCard" data-id="tareas">Ver las ${cur[2].length} en Seguimiento de tareas →</button>`:'';
  const att=`<div class="hcard"><div class="hcard-h"><h3>Requiere atención</h3><div class="seg">${tabs.map(t=>`<button class="${cur[0]===t[0]?'on':''}" data-act="homeTab" data-id="${t[0]}">${t[1]}<b>${t[2].length}</b></button>`).join("")}</div></div>
    ${rows||`<div class="hempty">${cur[0]==='todo'?'🎉 Nada urgente ni por vencer esta semana.':'Nada en esta categoría.'}</div>`}${more}</div>`;
  // próximas fechas
  const up=upcomingDates().slice(0,6);
  const dates=up.map(u=>{ const dd=new Date(u.d+"T00:00"); return `<div class="hdate" ${u.go[0]==='task'?`data-act="open" data-id="${u.go[1]}" style="cursor:pointer"`:''}><div class="dd"><b>${dd.getDate()}</b><span>${esc(dd.toLocaleDateString("es-AR",{month:"short"}).replace('.',''))}</span></div><div class="dm"><b title="${esc(u.t)}">${esc(u.t)}</b><span>${esc(u.s||'')}</span></div><span class="kind" style="color:${u.c};background:color-mix(in srgb,${u.c} 13%,transparent)">${u.k}</span></div>`; }).join("");
  const fechas=`<div class="hcard"><div class="hcard-h"><h3>Próximas fechas</h3></div>${dates?`<div style="padding:6px 0">${dates}</div>`:`<div class="hempty" style="text-align:left;padding:16px 20px">No hay fechas en las próximas 3 semanas.</div>`}</div>`;
  const scs=state.shortcuts.filter(x=>(x.section||"dashboard")==="dashboard");
  const accesos=`<div class="hcard"><div class="hcard-h"><h3>Accesos directos</h3><button class="btn-ghost btn-sm" data-act="goCard" data-id="config">Editar</button></div>${scs.length?`<div class="hsc">${scs.map(x=>`<a href="${esc(x.url||'#')}" target="_blank" rel="noopener"><span>${esc(x.ic)}</span>${esc(x.label)}</a>`).join("")}</div>`:`<div class="hempty" style="text-align:left;padding:14px 20px">Agregá accesos directos desde Configuración.</div>`}</div>`;
  // áreas
  const AC={admin:'#6f93c9',calidad:'#4fa79b',logistica:'#c9953a',sistemas:'#8a7cc4',leex:'#2f4b78'};
  const areas=SECTIONS.filter(x=>OPS_ENABLED.includes(x.id)).map(x=>{
    const ar=SECTION_AREAS[x.id]||[], al=state.tasks.filter(t=>ar.includes(t.area)), done=al.filter(t=>t.status==='comp').length, urg=al.filter(t=>isOpen(t)&&isUrg(t)).length, ov=al.filter(t=>isOpen(t)&&t.due&&t.due<today()).length;
    const pct=al.length?Math.round(done/al.length*100):0;
    return `<button class="acard" data-act="goCard" data-id="${x.id}" style="--ac:${AC[x.id]||'var(--accent)'}"><div class="ah"><span class="aico">${x.ic}</span>${urg?`<span class="aurg">${urg} urgente${urg===1?'':'s'}</span>`:''}</div><b>${esc(x.label)}</b><span class="as">${al.length?`${done} de ${al.length} completadas${ov?` · <span style="color:var(--red-tx);font-weight:600">${ov} vencida${ov===1?'':'s'}</span>`:''}`:'Sin tareas todavía'}</span><div class="abar"><i style="width:${pct}%"></i></div></button>`;
  }).join("");
  return `${kpis}<div class="home-grid">${att}<div class="hside">${homeCalendar()}${fechas}${accesos}</div></div>${homeObjetivos()}${homePospuestas()}${homeProyectos()}<div class="hsec-h">Áreas</div><div class="areas">${areas}</div>`;
}
/* Tareas que se vienen posponiendo (5 veces o más): para decidir si se hacen, se delegan o se descartan */
const POSP_MIN=5;
function homePospuestas(){
  const all=state.tasks.filter(t=>isOpen(t)&&postCount(t)>=POSP_MIN).sort((a,b)=>postCount(b)-postCount(a)||(a.due||"9999").localeCompare(b.due||"9999"));
  if(!all.length) return "";
  const MAX=6, list=state.pospAll?all:all.slice(0,MAX);
  const rows=list.map(t=>{ const n=postCount(t), [dt,dc]=dueTxt(t), meta=[];
    if(isUrg(t)) meta.push('<span class="flag">⚑ Urgente</span>');
    meta.push(taskCode(t)); if(t.area) meta.push(esc(t.area)); if(t.resp) meta.push(esc(t.resp));
    if(dt) meta.push(`<span class="${dc==='r'?'r':''}">${esc(dt)}</span>`);
    return `<div class="pp-row"><div class="pp-n" title="Veces que se pospuso">${n}<small>×</small></div><div class="pp-m"><button class="pp-t" data-act="open" data-id="${t.id}" title="${esc(t.title)}">${esc(t.title)}</button><div class="pp-s">${meta.join(' · ')}</div></div>
<div class="pp-a"><button class="btn-ghost btn-sm" data-act="homePlanHoy" data-id="${t.id}" title="Sumarla al plan de hoy">Hacerla hoy</button><button class="btn-ghost btn-sm" data-act="open" data-id="${t.id}" title="Abrir la ficha para reprogramar o delegar">Reprogramar</button><button class="btn-ghost btn-sm pp-x" data-act="homeDescartar" data-id="${t.id}" title="Pasarla a Descartada (se puede recuperar desde Ver cerradas)">Descartar</button></div></div>`; }).join("");
  const more=all.length>MAX?`<button class="pp-more" data-act="pospAll">${state.pospAll?'Ver menos':`Ver las ${all.length} →`}</button>`:'';
  return `<section class="pp-sec"><div class="pp-h"><div><div class="hsec-h">Para decidir</div><h2 class="big-h">Se vienen posponiendo.</h2></div><p class="pp-txt">${all.length} tarea${all.length===1?'':'s'} pospuesta${all.length===1?'':'s'} ${POSP_MIN} veces o más. Decidí si la hacés, la reprogramás con una fecha real, la delegás o la descartás.</p></div><div class="pp-list">${rows}</div>${more}</section>`;
}
/* Proyectos en marcha: avance real contra el tiempo transcurrido */
function proyRitmo(p,s){
  if(!p.inicio||!p.fin) return null;
  const tot=Math.max(1,daysBetween(p.inicio,p.fin)), pas=Math.min(tot,Math.max(0,daysBetween(p.inicio,today())));
  const esp=Math.round(pas/tot*100);
  if(today()>p.fin&&s.pct<100) return {k:'r',t:'Fuera de plazo',esp};
  if(s.pct+15<esp) return {k:'o',t:'Atrasado',esp};
  return {k:'g',t:'En fecha',esp};
}
function homeProyectos(){
  if(typeof PROY_OK!=="undefined"&&!PROY_OK) return "";
  const ord={"En curso":0,"En preparación":1,"Pausado":2,"Borrador":3};
  const act=state.proyectos.filter(proyActivo).sort((a,b)=>(ord[a.estado]??9)-(ord[b.estado]??9)||(a.fin||"9999").localeCompare(b.fin||"9999"));
  if(!act.length) return "";
  const list=act.slice(0,3);
  const cards=list.map(p=>{ const s=proyStats(p), f=proyFaseActual(p), r=proyRitmo(p,s);
    return `<button class="hp-card" data-act="homeProy" data-id="${p.id}">
<div class="hp-c">${esc([p.code,p.area].filter(Boolean).join(' · ').toUpperCase()||esc(p.estado||''))}</div>
<div class="hp-n">${esc(p.nombre||'(sin nombre)')}</div>
<div class="hp-bar"><i style="width:${s.pct}%"></i>${r?`<b style="left:${r.esp}%" title="Dónde debería estar hoy según las fechas: ${r.esp}%"></b>`:''}</div>
<div class="hp-f"><span>${s.pct}% · ${s.done}/${s.total} tareas</span><span>${f?esc(f.nombre):esc(p.estado||'')}</span></div>
<div class="hp-g">${r?`<span class="hp-r ${r.k}">${r.t}</span>`:''}${s.over?`<span class="hp-r r">${s.over} vencida${s.over===1?'':'s'}</span>`:''}${p.fin?`<span class="hp-d">Cierre ${dmy(p.fin)}</span>`:''}</div>
</button>`; }).join("");
  return `<section class="hp-band"><div class="hp-head"><div><div class="hsec-h">Proyectos</div><h2 class="big-h">En marcha.</h2></div><button class="hp-all" data-act="goCard" data-id="proyectos">Ver ${act.length===1?'el proyecto':`los ${act.length} proyectos`} →</button></div><div class="hp-grid">${cards}</div></section>`;
}
function viewReunionesAll(){
  const t0=today(), areaName=id=>{ const s=SECTIONS.find(x=>x.id===id); return s?s.label:(id||'Sin área'); };
  const fRe=state.reuAllArea||"", q=(state.reuAllQ||"").toLowerCase();
  const all=state.reuniones.filter(r=>(!fRe||r.area===fRe)&&(!q||((r.titulo||'')+' '+reuTxt(r)+' '+(r.participantes||'')).toLowerCase().includes(q)));
  const prox=all.filter(r=>(r.fecha||'')>=t0||(r.proxima&&r.proxima>=t0)).sort((x,y)=>((x.fecha>=t0?x.fecha:x.proxima)||'').localeCompare((y.fecha>=t0?y.fecha:y.proxima)||''));
  const hist=all.filter(r=>!prox.includes(r)).sort((x,y)=>(y.fecha||'').localeCompare(x.fecha||''));
  const row=r=>{ const ab=(r.compromisos||[]).filter(c=>!c.done).length, tot=(r.compromisos||[]).length; const d=r.fecha?new Date(r.fecha+"T12:00"):null;
    const titulo=r.titulo||((foroById(r.tipo)||{}).label)||'Reunión';
    return `<button class="att" data-act="homeReu" data-id="${r.id}" style="width:100%;border:0;background:none;text-align:left;cursor:pointer"><span class="aic reu-d" style="flex-direction:column;line-height:1;width:44px;height:44px"><b style="font-size:1.1em">${d?d.getDate():'–'}</b><small style="font-size:.7em">${d?["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][d.getMonth()]:''}</small></span><div class="am"><div class="at">${esc(titulo)}</div><div class="as">${esc(areaName(r.area))}${r.proxima?` · Próxima: ${esc(r.proxima.split('-').reverse().slice(0,2).join('/'))}`:''}</div></div>${tot?`<span class="tag" style="font-size:.82em;padding:3px 9px;border-radius:20px;background:${ab?'var(--orange-soft)':'var(--green-soft)'};color:${ab?'var(--orange-tx)':'var(--green-tx)'};font-weight:700;white-space:nowrap">${ab?ab+' de '+tot+' compromisos abiertos':'Compromisos cumplidos'}</span>`:''}</button>`; };
  const opts=NAV_AREAS.map(id=>`<option value="${id}" ${fRe===id?'selected':''}>${esc(areaName(id))}</option>`).join("");
  const toolbar=`<div class="toolbar"><select class="inp" data-act="reuAllArea" aria-label="Filtrar por área"><option value="">Todas las áreas</option>${opts}</select><input class="inp" data-act="reuAllQ" data-ev="input" placeholder="Buscar reuniones…" value="${esc(state.reuAllQ||'')}" style="min-width:200px"><div class="spacer"></div><select class="inp" id="reuNewArea" aria-label="Área de la nueva reunión">${NAV_AREAS.map(id=>`<option value="${id}" ${fRe===id?'selected':''}>${esc(areaName(id))}</option>`).join("")}</select><button class="btn-primary" data-act="reuNewAll">＋ Registrar reunión</button></div>`;
  const card=(h,list,empty)=>`<div class="hcard" style="margin-bottom:18px"><div class="hcard-h"><h3>${h}</h3><span style="color:var(--tx-dim);font-weight:600">${list.length}</span></div>${list.length?list.map(row).join(""):`<div class="hempty">${empty}</div>`}</div>`;
  return toolbar+card("Próximas",prox,"No hay reuniones agendadas.")+card("Historial",hist,"Todavía no hay reuniones registradas.");
}
function viewPlaceholder(sec){ return `<div class="placeholder"><div class="pico">${sec?sec.ic:'•'}</div><h2>${esc(sec?sec.label:'')}</h2><p>Esta sección todavía no tiene contenido. La armamos cuando definamos qué necesitás acá.</p></div>`; }
function optionList(arr,sel,empty){ return `<option value="">${empty}</option>`+arr.map(a=>`<option value="${esc(a)}" ${a===sel?'selected':''}>${esc(a)}</option>`).join(""); }

/* ============================================================
   TAREAS
   ============================================================ */
function statusCards(list){
  const c={sin:0,proc:0,urg:0,comp:0};
  list.forEach(t=>{ if(c[t.status]!==undefined)c[t.status]++; }); c.urg=list.filter(t=>isOpen(t)&&isUrg(t)).length;
  const card=(cls,label,n,i)=>`<div class="sumcard ${cls}" style="animation-delay:${i*70}ms"><span class="sc-label">${label}</span><span class="sc-num" data-count="${n}">0</span></div>`;
  return `<div class="sumcards">
    ${card('sc-sin','Sin iniciar',c.sin,0)}
    ${card('sc-proc','En proceso',c.proc,1)}
    ${card('sc-urg','Urgentes',c.urg,2)}
    ${card('sc-comp','Completado',c.comp,3)}
  </div>`;
}
function animateCounters(root){
  const R=root||document;
  const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce){
    R.querySelectorAll("[data-count]").forEach(el=>el.textContent=el.dataset.count);
    R.querySelectorAll(".ar-fg[data-off]").forEach(c=>c.setAttribute("stroke-dashoffset",c.dataset.off));
    return;
  }
  R.querySelectorAll("[data-count]").forEach(el=>{
    const to=parseInt(el.dataset.count,10)||0; if(!to){ el.textContent="0"; return; }
    let start=null; const dur=750;
    const step=ts=>{ if(!start)start=ts; const p=Math.min((ts-start)/dur,1); const e=1-Math.pow(1-p,3); el.textContent=Math.round(to*e); if(p<1)requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  R.querySelectorAll(".ar-fg[data-off]").forEach(c=>{
    requestAnimationFrame(()=>requestAnimationFrame(()=>c.setAttribute("stroke-dashoffset",c.dataset.off)));
  });
}
function viewTasks(){
  const f=state.filters;
  const seg="";
  if(state.taskView==='semana'){
    if(!state.weekRef) state.weekRef=today();
    return `${taskTabs()}<div class="toolbar">
      <div class="spacer"></div>
      <button class="btn-ghost" data-act="wkNav" data-id="prev" title="Semana anterior">‹</button>
      <span style="font-size:.9em;font-weight:600;min-width:150px;text-align:center">${esc(weekLabel())}</span>
      <button class="btn-ghost" data-act="wkNav" data-id="next" title="Semana siguiente">›</button>
      <button class="btn-ghost" data-act="wkNav" data-id="today">Esta semana</button>
      <button class="btn-ghost" data-act="wkFoldAll" data-k="${Object.keys(state.wkFold||{}).some(d=>state.wkFold[d])?'unfold':'fold'}" title="Plegar o desplegar todos los días">${Object.keys(state.wkFold||{}).some(d=>state.wkFold[d])?'⤢ Desplegar todo':'⤡ Plegar todo'}</button>
    </div><div id="taskArea"></div>`;
  }
  if(state.taskView==='bloques'){
    if(!state.blocksDate) state.blocksDate=today();
    const vseg=`<div class="seg vseg" title="Vista de los bloques">${[["agenda","▭","Agenda"],["compacta","≡","Compacta"],["timeline","⌇","Línea horaria"]].map(v=>`<button class="${state.blkView===v[0]?'on':''}" data-act="blkView" data-id="${v[0]}" title="${v[2]}">${v[1]}</button>`).join("")}</div>`;
    return `${taskTabs()}<div class="toolbar">
      ${vseg}
      <div class="spacer"></div>
      <button class="btn-ghost" data-act="blkDay" data-id="prev" title="Día anterior">‹</button>
      <input type="date" class="inp" value="${state.blocksDate}" data-act="blkDate" style="width:auto">
      <button class="btn-ghost" data-act="blkDay" data-id="next" title="Día siguiente">›</button>
      <button class="btn-ghost" data-act="blkDay" data-id="today">Hoy</button>
      ${dayLocked(state.blocksDate)?'':`<button class="btn-ghost" data-act="blkClose" title="Repasar el día y pasar lo pendiente al día siguiente">✓ Cierre del día</button>`}
      <button class="btn-ghost" data-act="blkExportXlsx" title="Descargar el día en Excel">⬇ Excel</button>
      <button class="btn-ghost" data-act="blkExportPdf" title="Descargar el día en PDF">⬇ PDF</button>
      ${dayLocked(state.blocksDate)?'':`<button class="btn-primary" data-act="blkAdd">＋ Nuevo bloque</button>`}
    </div><div id="taskArea"></div>`;
  }
  const opt=(arr,sel)=>arr.map(a=>`<option value="${esc(a[0])}" ${a[0]===sel?'selected':''}>${esc(a[1])}</option>`).join("");
  const sel=(id,label,opts)=>`<select data-act="filter" data-id="${id}" class="${f[id]?'set':''}" aria-label="${label}"><option value="">${label}</option>${opts}</select>`;
  const filters=`<div class="tfilters">
    <div class="fsearch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="taskSearch" placeholder="Buscar texto o código" value="${esc(f.q)}" data-act="filter" data-id="q" data-input title="Atajo: /"></div>
    ${sel("estado","Estado",opt(STATUSES.map(x=>[x.key,x.label]),f.estado))}
    ${sel("area","Área",opt(state.areas.map(x=>[x,x]),f.area))}
${state.proyectos.length?sel("proy","Proyecto",opt(state.proyectos.map(x=>[x.id,(x.code?x.code+" · ":"")+x.nombre]),f.proy)):""}
    ${sel("resp","Responsable",opt(state.responsables.map(x=>[x,x]),f.resp))}
    ${sel("venc","Vencimiento",opt([["over","Vencidas"],["today","Vence hoy"],["week","Próximos 7 días"],["none","Sin fecha"]],f.venc))}
    <button class="fchip red ${f.prio?'on':''}" data-act="fchip" data-k="prio">⚑ Urgentes</button>
    <button class="fchip ${f.mine?'on':''}" data-act="fchip" data-k="mine" title="Asignadas a vos, o con subtareas tuyas pendientes">Mis tareas</button>
    <button class="fchip ${state.showDone?'on':''}" data-act="toggleDone">Ver cerradas</button>
  </div>`;
  return `${taskTabs()}<div id="taskCards">${taskCards(true)}</div>${filters}${state.taskView==='kanban'?'<div class="task-meta" id="taskMeta"></div>':''}<div id="taskArea"></div>`;
}
function taskTabs(){
  const v=state.taskView;
  const gsel=v==='tabla'?`<span class="ut-side">Agrupar<select data-act="lgroup">${[["due","Vencimiento"],["status","Estado"],["area","Área"],["resp","Responsable"],["none","Sin agrupar"]].map(([k,l])=>`<option value="${k}" ${state.lgroup===k?'selected':''}>${l}</option>`).join("")}</select></span>`:'';
  return `<div class="utabs">${[["tabla","Lista"],["kanban","Kanban"],["bloques","Bloques del día"],["semana","Semana"]].map(([k,l])=>`<button class="${v===k?'on':''}" data-act="taskView" data-id="${k}">${l}</button>`).join("")}<span class="sp"></span>${gsel}</div>`;
}
function taskCards(anim){
  const base=filtered(["estado","venc","prio"]);
  const open=base.filter(isOpen), over=open.filter(t=>t.due&&t.due<today());
  const proc=open.filter(t=>t.status==='proc'), procOver=proc.filter(t=>t.due&&t.due<today()).length;
  const urg=open.filter(isUrg).length, nodate=open.filter(t=>!t.due).length;
  const week=open.filter(t=>t.due&&t.due>=today()&&daysUntil(t.due)<=7), hoy=week.filter(t=>t.due===today()).length, planned=week.filter(t=>planBlock(t.id)).length;
  const subsPend=proc.reduce((n,t)=>n+t.subs.filter(x=>!x.d).length,0);
  const comp=base.filter(t=>t.status==='comp'), ym=today().slice(0,7);
  const compMes=comp.filter(t=>(t.log||[]).some(e=>e.k==='done'&&(e.ts||'').slice(0,7)===ym)).length;
  const desc=base.filter(t=>t.status==='desc').length;
  const f=state.filters;
  const mes=MONTHS_ES[+ym.slice(5)-1];
  const card=(k,v,color,label,num,small,foot)=>{ const on=v===''?(!f.estado&&!f.venc):f[k]===v;
    return `<div class="kpi ${on?'on':''} ${!anim?'noanim':''}" role="button" tabindex="0" data-act="cardFilter" data-k="${k}" data-v="${v}" aria-pressed="${on}" title="${on?'Quitar filtro':'Filtrar: '+label.toLowerCase()}"><div class="kl"><span class="sq" style="background:${color}"></span>${label}</div><div class="kn"><span ${anim?`data-count="${num}"`:''}>${anim?0:num}</span>${small}</div><div class="kf">${foot}</div></div>`; };
  return `<div class="kpis">
    ${card("estado","","var(--blue)","Abiertas",open.length,over.length?`<small data-act="cardFilter" data-k="venc" data-v="over" title="Ver solo vencidas" style="cursor:pointer">${over.length} vencida${over.length===1?'':'s'}</small>`:'<small class="ok">al día</small>',`<span><span class="dot" style="background:var(--red)"></span>${urg} urgente${urg===1?'':'s'}</span><span><span class="dot" style="background:var(--gray)"></span>${nodate} sin fecha</span>`)}
    ${card("estado","proc","var(--orange)","En proceso",proc.length,procOver?`<small>${procOver} vencida${procOver===1?'':'s'}</small>`:'',`<span>${subsPend} subtarea${subsPend===1?'':'s'} pendiente${subsPend===1?'':'s'}</span>`)}
    ${card("venc","week","var(--accent)","Próximos 7 días",week.length,'<small class="ok">por vencer</small>',`<span>${hoy} hoy · ${planned} planificada${planned===1?'':'s'} en bloques</span>`)}
    ${card("estado","comp","var(--green)","Completadas",comp.length,compMes?`<small class="ok">· ${compMes} en ${mes}</small>`:'',`<span>${desc} descartada${desc===1?'':'s'}</span>`)}
  </div>`;
}
function taskMetaHTML(shown){
  const f=state.filters; const active=Object.values(f).some(v=>v);
  const hidden=(state.taskView==='tabla'&&!state.showDone&&!f.estado)?filtered().filter(t=>!isOpen(t)).length:0;
  return `<span>${shown} de ${state.tasks.length} tareas${hidden?` · ${hidden} cerrada${hidden===1?'':'s'} oculta${hidden===1?'':'s'}`:''}</span>${active?`<button class="link-btn" data-act="clearFilters">Limpiar filtros</button>`:''}`;
}
function filtered(ignore=[]){
  const f={...state.filters}; ignore.forEach(k=>f[k]="");
  const t0=today(),weekEnd=new Date(Date.now()+7*864e5).toISOString().slice(0,10);
  return state.tasks.filter(t=>{
    if(f.estado&&t.status!==f.estado)return false;
    if(f.area&&t.area!==f.area)return false;
if(f.proy&&t.proyecto_id!==f.proy)return false;
    if(f.obj&&t.obj!==f.obj)return false;
    if(f.resp&&t.resp!==f.resp)return false;
    if(f.prio&&!isUrg(t))return false;
    if(f.mine&&!isMine(t))return false;
    if(f.q){ const q=f.q.trim().toLowerCase(), m=q.match(/^#?(?:t-?)?0*(\d+)$/);
      const txt=t.title.toLowerCase().includes(q)||(t.detail||"").toLowerCase().includes(q)||t.subs.some(x=>(x.t||"").toLowerCase().includes(q));
      if(m){ if(t.n!==+m[1]&&!txt)return false; } else if(!txt)return false; }
    if(f.venc==='over'&&!(t.due&&t.due<t0&&isOpen(t)))return false;
    if(f.venc==='today'&&t.due!==t0)return false;
    if(f.venc==='week'&&!(t.due&&t.due>=t0&&t.due<=weekEnd))return false;
    if(f.venc==='none'&&t.due)return false;
    return true;
  });
}
function isMineName(n){ return !!n&&MY_NAMES.includes(n.trim().toLowerCase()); }
function isMine(t){ return isMineName(t.resp)||t.subs.some(x=>!x.d&&isMineName(x.r)); }
function postCount(t){ return (t.log||[]).filter(e=>e.k==='due+').length+postponed(t); }
function visibleTable(list){ if(state.showDone||state.filters.estado)return list; return list.filter(t=>t.status!=='comp'&&t.status!=='desc'); }
function sortList(list){
  const s=state.sort; if(!s||!s.col)return list; const dir=s.dir==='desc'?-1:1;
  const val=t=>{ switch(s.col){ case 'n':return t.n; case 'created':return t.created; case 'title':return t.title.toLowerCase(); case 'status':return STATUSES.findIndex(x=>x.key===t.status); case 'due':return t.due||'9999-99'; case 'area':return(t.area||'~~~').toLowerCase(); case 'resp':return(t.resp||'~~~').toLowerCase(); case 'obj':return(t.obj||'~~~').toLowerCase(); default:return 0; } };
  const prio=t=>isUrg(t)&&isOpen(t)?0:({proc:1,sin:2,comp:3,desc:4}[t.status]??5);
  return [...list].sort((a,b)=>{ if(s.col==='due'){ const ca=!isOpen(a),cb=!isOpen(b); if(ca!==cb)return ca?1:-1; } const va=val(a),vb=val(b); if(va<vb)return -1*dir; if(va>vb)return 1*dir; return (prio(a)-prio(b))||(a.n-b.n); });
}
function paintTasks(){
  const area=$("#taskArea"); if(!area)return;
  if(state.taskView==='bloques'){ area.innerHTML=bloquesHTML(); bindTaskArea(); wireBloques(); return; }
  if(state.taskView==='semana'){ area.innerHTML=semanaHTML(); bindTaskArea(); wireSemana(); return; }
  const list=filtered();
  refreshSumCards();
  const meta=$("#taskMeta");
  if(state.taskView==='kanban'){ if(meta){ meta.innerHTML=taskMetaHTML(list.length); bindContentArea(meta); } if(!list.length){ state._order=[]; area.innerHTML=`<div class="tlist">${emptyHTML()}</div>`; bindTaskArea(); return; } area.innerHTML=kanbanHTML(list); bindTaskArea(); wireKanban(); return; }
  const tl=visibleTable(list);
  if(!tl.length){ state._order=[]; area.innerHTML=`<div class="tlist">${emptyHTML()}</div>`; bindTaskArea(); return; }
  area.innerHTML=listHTML(tl); bindTaskArea(); wireInlineEdit(area);
}
/* Edición directa en la lista: título (clic), vencimiento (selector de fecha) y estado (desplegable), sin abrir la ficha */
function wireInlineEdit(area){
  area.querySelectorAll(".trow .ied").forEach(el=>{ el.addEventListener("click",e=>e.stopPropagation()); el.addEventListener("keydown",e=>e.stopPropagation()); });
  area.querySelectorAll('[data-ied="status"],[data-ied="due"]').forEach(el=>el.onchange=()=>setField(el.dataset.id,el.dataset.ied,el.value));
  area.querySelectorAll('.tdue-in').forEach(el=>{ const lb=el.parentElement; lb.onclick=e=>{ e.stopPropagation(); e.preventDefault(); try{ el.showPicker(); }catch(_){ el.focus(); } }; });
  area.querySelectorAll('[data-ied="title"]').forEach(el=>el.onclick=e=>{
    e.stopPropagation(); if(el.isContentEditable)return;
    const id=el.dataset.id, t=state.tasks.find(x=>x.id===id); if(!t)return; const orig=t.title;
    el.contentEditable="true"; el.classList.add("editing"); el.focus();
    const r=document.createRange(); r.selectNodeContents(el); const sl=getSelection(); sl.removeAllRanges(); sl.addRange(r);
    let done=false; const finish=save=>{ if(done)return; done=true; el.contentEditable="false"; el.classList.remove("editing");
      const v=el.textContent.replace(/\s+/g," ").trim(); if(save&&v&&v!==orig){ setField(id,"title",v); paintTasks(); } else el.textContent=orig; };
    el.onkeydown=ev=>{ ev.stopPropagation(); if(ev.key==="Enter"){ ev.preventDefault(); finish(true); } else if(ev.key==="Escape"){ ev.preventDefault(); finish(false); } };
    el.onblur=()=>finish(true);
  });
}
function emptyHTML(){
  const f=state.filters, any=Object.values(f).some(v=>v);
  if(f.venc==='over') return `<div class="empty-cta"><span class="big">✅</span><p>No tenés tareas vencidas.</p><button class="btn-ghost" data-act="clearFilters">Ver todas las tareas</button></div>`;
  if(any) return `<div class="empty-cta"><span class="big">🔍</span><p>Ninguna tarea coincide con estos filtros.</p><button class="btn-ghost" data-act="clearFilters">Limpiar filtros</button></div>`;
  if(!state.showDone&&state.tasks.length) return `<div class="empty-cta"><span class="big">🎉</span><p>No queda nada pendiente.</p><button class="btn-ghost" data-act="toggleDone">Ver completadas</button></div>`;
  return `<div class="empty-cta"><span class="big">☑</span><p>Todavía no cargaste ninguna tarea.</p><button class="btn-primary" data-act="addTask">＋ Crear la primera</button></div>`;
}
function bindTaskArea(){
  const area=$("#taskArea"); if(!area)return;
  area.querySelectorAll("[data-act]").forEach(el=>{
    const h=ACTIONS[el.dataset.act]; if(!h)return;
    const ev=el.dataset.ev||(el.tagName==="SELECT"||el.tagName==="INPUT"?"change":"click");
    el["on"+ev]=e=>h(el,e);
  });
}
function dueTxt(t){
  if(!isOpen(t)) return [t.status==='comp'?'Completada':'Descartada','n'];
  if(!t.due) return ['Sin fecha','n'];
  const n=daysUntil(t.due);
  if(n<0) return [`Vencida hace ${-n} d`,'r'];
  if(n===0) return ['Vence hoy','o'];
  if(n===1) return ['Mañana','o'];
  if(n<=7) return [`En ${n} días`,'o'];
  return [fmt(t.due),'n'];
}
function barColor(t){ if(!isOpen(t))return t.status==='comp'?'var(--green)':'var(--gray)'; if(isUrg(t))return 'var(--red)'; return t.status==='proc'?'var(--orange)':'var(--blue)'; }
function trowHTML(t){
  const st=stMeta(t.status), op=isOpen(t), [dt,dc]=dueTxt(t);
  const done=t.subs.filter(x=>x.d).length, tot=t.subs.length, meta=[];
  if(isUrg(t)&&op) meta.push('<span class="flag">⚑ Urgente</span>');
  meta.push(t.area?`<span class="adot" style="background:${tagColor(t.area)}"></span>${esc(t.area)}`:'<span style="color:var(--tx-faint)">Sin área</span>');
  meta.push(t.resp?`<span class="avs" style="background:${tagColor(t.resp)}">${esc((t.resp[0]||'?').toUpperCase())}</span>${esc(t.resp)}`:'<span style="color:var(--tx-faint)">Sin asignar</span>');
  const pjc=proyChip(t); if(pjc) meta.splice(isUrg(t)&&op?1:0,0,pjc);
if(tot) meta.push(`<span class="tprog" title="${done} de ${tot} subtareas"><i><b style="width:${done/tot*100}%"></b></i>${done}/${tot} · ${Math.round(done/tot*100)}%</span>`);
  const nf=(t.files||[]).length+(t.url?1:0); if(nf) meta.push(`<span title="Adjuntos y enlaces">📎 ${nf}</span>`);
  const pp=op?postCount(t):0; if(pp>0) meta.push(`<span class="post" title="Se movió el vencimiento o quedó sin hacer en un bloque planificado">⟲ pospuesta ${pp}×</span>`);
  return `<div class="trow ${drawerId===t.id?'sel':''} ${op?'':'closed'}" data-act="open" data-id="${t.id}" tabindex="0" style="--bc:${barColor(t)}"><span class="tcode">${taskCode(t)}</span><div class="tmain"><div class="ttl"><span class="ttl-t ied" data-ied="title" data-id="${t.id}" title="Clic para editar el título">${esc(t.title)}</span>${t.recur?`<span class="rec" title="Se repite: ${recurLabel(t.recur)}">↻</span>`:''}</div><div class="tmeta">${meta.join('<span class="sepd">·</span>')}</div></div><label class="tdue ${dc} ied" title="Cambiar vencimiento">${dt}<input type="date" class="tdue-in" data-ied="due" data-id="${t.id}" value="${esc(t.due||'')}" aria-label="Vencimiento"></label><select class="tpill ${st.cls} ied" data-ied="status" data-id="${t.id}" title="Cambiar estado" aria-label="Estado">${STATUSES.map(x=>`<option value="${x.key}" ${x.key===t.status?'selected':''}>${x.label}</option>`).join("")}</select></div>`;
}
function listHTML(list){
  const g=state.lgroup||'due';
  const byDue=(a,b)=>(dueBucket(a)-dueBucket(b))||(a.due||'9999').localeCompare(b.due||'9999')||((isUrg(b)?1:0)-(isUrg(a)?1:0))||a.n-b.n;
  let groups=[];
  if(g==='due'){ const m={}; list.forEach(t=>{ const b=dueBucket(t); (m[b]=m[b]||[]).push(t); }); groups=Object.keys(m).sort((a,b)=>a-b).map(b=>[DUE_BUCKETS[b],m[b].sort(byDue),'g'+b]); }
  else if(g==='none') groups=[[null,[...list].sort(byDue),'']];
  else { const key=g==='status'?(t=>stMeta(t.status).label):(t=>t[g]||(g==='area'?'Sin área':'Sin asignar')); const m={}; list.forEach(t=>{ const k=key(t); (m[k]=m[k]||[]).push(t); });
    const ks=Object.keys(m); if(g==='status') ks.sort((a,b)=>STATUSES.findIndex(x=>x.label===a)-STATUSES.findIndex(x=>x.label===b)); else ks.sort((a,b)=>a.localeCompare(b,'es'));
    groups=ks.map(k=>[k,m[k].sort(byDue),'']); }
  state._order=groups.flatMap(x=>x[1].map(t=>t.id));
  const hidden=(!state.showDone&&!state.filters.estado)?filtered().filter(t=>!isOpen(t)).length:0;
  const gl={due:'agrupadas por vencimiento',area:'agrupadas por área',resp:'agrupadas por responsable',status:'agrupadas por estado',none:'ordenadas por vencimiento'}[g];
  const anyF=Object.values(state.filters).some(v=>v);
  const head=`<div class="tl-h"><span><b>${list.length} tarea${list.length===1?'':'s'}</b> · ${gl}${hidden?` · ${hidden} cerrada${hidden===1?'':'s'} oculta${hidden===1?'':'s'}`:''}${anyF?` <button class="fclear" data-act="clearFilters">Limpiar filtros</button>`:''}</span><span class="leg"><span><i style="background:var(--blue)"></i>Sin iniciar</span><span><i style="background:var(--orange)"></i>En proceso</span><span><i style="background:var(--red)"></i>Urgente</span></span></div>`;
  return `<div class="tlist">${head}${groups.map(([name,items,cls])=>(name?`<div class="tgh ${cls}">${esc(name)} <em>${items.length}</em></div>`:'')+items.map(trowHTML).join("")).join("")}</div>`;
}
function kanbanHTML(list){
  const order=[];
  const cols=STATUSES.map(s=>{
    const items=list.filter(t=>t.status===s.key).sort((a,b)=>((isUrg(b)?1:0)-(isUrg(a)?1:0))||(a.due||'9999').localeCompare(b.due||'9999')||a.n-b.n);
    order.push(...items.map(t=>t.id));
    const cards=items.map(t=>{ const done=t.subs.filter(x=>x.d).length,tot=t.subs.length;
      return `<div class="kcard" draggable="true" data-id="${t.id}" data-act="open" style="--bc:${barColor(t)}"><div class="kcode">${taskCode(t)}${isUrg(t)&&isOpen(t)?' · <b style="color:var(--red)">⚑ Urgente</b>':''}</div><div class="kt">${esc(t.title)}${t.recur?' <span class="recur-badge" title="Se repite: '+recurLabel(t.recur)+'">↻</span>':''}</div><div class="kmeta">${t.area?`<span class="tag" style="background:var(--line-2);color:var(--tx-dim)">${esc(t.area)}</span>`:''}${tot?`<span title="subtareas">☑ ${done}/${tot} · ${Math.round(done/tot*100)}%</span>`:''}${t.due?`<span class="${dueClass(t.due)}">📅 ${fmt(t.due)}</span>`:''}${t.resp?`<span class="who" title="${esc(t.resp)}">${initials(t.resp)}</span>`:''}</div></div>`;
    }).join("");
    return `<div class="kcol" data-status="${s.key}"><div class="kcol-h"><span class="${s.cls}" style="padding:2px 8px;border-radius:20px">${s.label}</span><span class="count">${items.length}</span></div>${cards||'<div style="color:var(--tx-faint);font-size:.84em;padding:6px;text-align:center">Sin tareas</div>'}</div>`;
  }).join("");
  state._order=order;
  return `<div class="kanban">${cols}</div>`;
}
function wireKanban(){
  let dragId=null;
  document.querySelectorAll('.kcard').forEach(c=>{ c.addEventListener('dragstart',e=>{ dragId=c.dataset.id; e.dataTransfer.effectAllowed='move'; setTimeout(()=>c.style.opacity='.4',0); }); c.addEventListener('dragend',()=>{ c.style.opacity=''; }); });
  document.querySelectorAll('.kcol').forEach(col=>{ col.addEventListener('dragover',e=>{ e.preventDefault(); col.classList.add('drag-over'); }); col.addEventListener('dragleave',()=>col.classList.remove('drag-over')); col.addEventListener('drop',e=>{ e.preventDefault(); col.classList.remove('drag-over'); const t=state.tasks.find(x=>x.id===dragId); if(t&&t.status!==col.dataset.status){ setField(t.id,'status',col.dataset.status); if(drawerId===t.id)renderDrawer(); } }); });
}
/* ---------- Bloques del día (A timeline + D picker) ---------- */
const BLK_COLORS = ["#534AB7","#1D9E75","#b4760a","#c2353a","#1f7bb6","#0f8a6e","#888780","#7b4fd0"];
function blkColor(i){ return BLK_COLORS[i%BLK_COLORS.length]; }
/* color estable del bloque, según su nombre: el mismo en Semana y en Bloques del día */
function blockColor(b){
  const n=(b&&b.nombre||"").trim().toLowerCase();
  if(!n||n===LOOSE.toLowerCase()) return "#8b94a3";
  let h=0; for(let i=0;i<n.length;i++) h=(h*31+n.charCodeAt(i))>>>0;
  return BLK_COLORS[h%BLK_COLORS.length];
}
const longDate = d => d ? new Date(d+"T00:00").toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"}) : "";
function minutes(hhmm){ if(!hhmm||!/^\d{1,2}:\d{2}$/.test(hhmm))return null; const[h,m]=hhmm.split(":").map(Number); return h*60+m; }
function durLabel(ini,fin){ const a=minutes(ini),b=minutes(fin); if(a==null||b==null||b<=a)return ""; const d=b-a,h=Math.floor(d/60),mm=d%60; return (h?h+"h":"")+(mm?(h?" ":"")+mm+"m":(h?"":"0m")); }
function dayBloques(){ return state.bloques.filter(b=>b.fecha===state.blocksDate).sort((a,b)=>{ const am=minutes(a.inicio),bm=minutes(b.inicio); if(am!=null&&bm!=null&&am!==bm)return am-bm; if(am!=null&&bm==null)return -1; if(am==null&&bm!=null)return 1; return (a.orden||0)-(b.orden||0); }); }
function taskById(id){ return state.tasks.find(t=>t.id===id); }
function blocksOverlap(list){
  const out=new Set();
  for(let i=0;i<list.length;i++) for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j]; const a1=minutes(a.inicio),a2=minutes(a.fin),b1=minutes(b.inicio),b2=minutes(b.fin);
    if(a1==null||a2==null||b1==null||b2==null)continue;
    if(a1<b2&&b1<a2){ out.add(a.id); out.add(b.id); }
  }
  return out;
}
function blkTaskRow(b,id){
  const t=taskById(id);
  if(!t) return `<div class="blk-task" style="opacity:.6"><span style="flex:1;font-size:.86em;color:var(--tx-faint)">Tarea eliminada</span><button class="del" data-act="blkTaskDel" data-b="${b.id}" data-t="${id}" style="opacity:1">🗑</button></div>`;
  const st=stMeta(t.status); const locked=dayLocked(b.fecha); const pp=postponed(t);
  const chk=locked?'':`<input type="checkbox" class="blk-chk" data-act="blkDone" data-id="${t.id}" ${t.status==='comp'?'checked':''} title="Marcar como completada">`;
  return `<div class="blk-task ${t.status==='comp'?'is-done':''}">${chk}<button class="task-title" data-act="open" data-id="${t.id}" style="flex:1;text-align:left">${esc(t.title)}</button>${pp>1?`<span class="wk-pp" title="Ya se planificó ${pp} días y quedó pendiente">↺ ${pp}</span>`:''}${t.area?`<span class="tag" style="background:var(--line-2);color:var(--tx-dim);margin-right:2px">${esc(t.area)}</span>`:''}<select class="status-pill ${st.cls}" data-act="setF" data-id="${t.id}" data-f="status" ${locked?'disabled':''}>${STATUSES.map(s=>`<option value="${s.key}" ${s.key===t.status?'selected':''}>${s.label}</option>`).join("")}</select>${locked?'':`<button class="del" data-act="blkTaskDel" data-b="${b.id}" data-t="${t.id}" title="Quitar del bloque" style="opacity:1">✕</button>`}</div>`;
}
function blkHeadHTML(b,over){
  const dur=durLabel(b.inicio,b.fin);
  if(dayLocked(b.fecha)) return `<div class="blk-head">
    <span class="blk-name-ro">${esc(b.nombre||'Bloque')}</span>
    <span class="blk-time">${b.inicio||b.fin?`${esc(b.inicio||'—')} – ${esc(b.fin||'—')}`:'sin horario'}${dur?`<span class="blk-dur">${dur}</span>`:''}</span>
  </div>`;
  return `<div class="blk-head">
    <input class="blk-name" value="${esc(b.nombre)}" placeholder="Nombre del bloque" data-act="blkF" data-id="${b.id}" data-f="nombre" data-input>
    <span class="blk-time">
      <input type="time" value="${esc(b.inicio)}" data-act="blkF" data-id="${b.id}" data-f="inicio" title="Inicio"> – <input type="time" value="${esc(b.fin)}" data-act="blkF" data-id="${b.id}" data-f="fin" title="Fin">
      ${dur?`<span class="blk-dur">${dur}</span>`:''}
      ${over?`<span class="blk-warn" title="Se superpone con otro bloque">⚠ se pisa</span>`:''}
    </span>
    <button class="del" data-act="blkDel" data-id="${b.id}" title="Eliminar bloque" style="opacity:1">🗑</button>
  </div>`;
}
function blkAgenda(list,overlap){
  return `<div class="blk-timeline">${list.map((b,i)=>{
    const rows=b.tareas.map(id=>blkTaskRow(b,id)).join("");
    return `<div class="blk-card" style="border-left-color:${blockColor(b)}">
      ${blkHeadHTML(b,overlap.has(b.id))}
      <div class="blk-tasks">${rows||'<div style="color:var(--tx-faint);font-size:.84em;padding:4px 2px">Sin tareas todavía.</div>'}</div>
      ${dayLocked(b.fecha)?'':`<button class="blk-addtask" data-act="blkPick" data-id="${b.id}">＋ Agregar tarea desde el seguimiento</button>`}
    </div>`;
  }).join("")}</div>`;
}
function blkCompacta(list,overlap){
  return `<div class="blk-compact">${list.map((b,i)=>{
    const open=state.blkOpen===b.id;
    const dur=durLabel(b.inicio,b.fin);
    const nUrg=b.tareas.filter(id=>{ const t=taskById(id); return t&&isOpen(t)&&isUrg(t); }).length;
    const rangeTxt=(b.inicio||b.fin)?`${b.inicio||'—'}–${b.fin||'—'}`:'sin horario';
    const badge=nUrg?`<span class="blk-warn" style="font-size:.82em">${nUrg} urg</span>`:`<span style="font-size:.82em;color:var(--tx-faint)">${b.tareas.length} tarea${b.tareas.length===1?'':'s'}</span>`;
    const body=open?`<div class="blk-comp-body">${b.tareas.map(id=>blkTaskRow(b,id)).join("")||'<div style="color:var(--tx-faint);font-size:.84em;padding:4px 2px">Sin tareas todavía.</div>'}${dayLocked(b.fecha)?'':`<button class="blk-addtask" data-act="blkPick" data-id="${b.id}">＋ Agregar tarea</button>`}</div>`:'';
    return `<div class="blk-comp-item" style="border-left-color:${blockColor(b)}">
      <div class="blk-comp-head" data-act="blkToggle" data-id="${b.id}">
        <span class="chev">${open?'▾':'▸'}</span>
        <span style="flex:1;font-weight:600;font-size:.92em">${esc(b.nombre||'Bloque')}</span>
        <span style="font-size:.82em;color:var(--tx-dim)">${rangeTxt}</span>
        ${dur?`<span class="blk-dur" style="font-size:.82em">${dur}</span>`:''}
        ${overlap.has(b.id)?`<span class="blk-warn" style="font-size:.82em" title="Se pisa con otro">⚠</span>`:''}
        ${badge}
      </div>
      ${body}
    </div>`;
  }).join("")}</div>`;
}
function blkTimeline(list,overlap){
  const withTime=list.filter(b=>minutes(b.inicio)!=null&&minutes(b.fin)!=null&&minutes(b.fin)>minutes(b.inicio));
  const noTime=list.filter(b=>!(minutes(b.inicio)!=null&&minutes(b.fin)!=null&&minutes(b.fin)>minutes(b.inicio)));
  let startH=8,endH=18;
  if(withTime.length){ const mins=withTime.map(b=>minutes(b.inicio)), maxs=withTime.map(b=>minutes(b.fin));
    startH=Math.min(startH,Math.floor(Math.min(...mins)/60)); endH=Math.max(endH,Math.ceil(Math.max(...maxs)/60)); }
  const total=(endH-startH)*60; const PXH=54; const H=(endH-startH)*PXH;
  const hourLines=[]; for(let h=startH;h<=endH;h++){ const top=((h-startH)*60/total)*H; hourLines.push(`<div class="tl-hour" style="top:${top}px"><span>${String(h).padStart(2,'0')}:00</span></div>`); }
  // "ahora"
  let nowLine="";
  if(state.blocksDate===today()){ const n=new Date(); const nm=n.getHours()*60+n.getMinutes(); if(nm>=startH*60&&nm<=endH*60){ const top=((nm-startH*60)/total)*H; nowLine=`<div class="tl-now" style="top:${top}px"><span>ahora</span></div>`; } }
  const bars=withTime.map((b,i)=>{
    const idx=list.indexOf(b); const col=blkColor(idx);
    const a=minutes(b.inicio),f=minutes(b.fin);
    const top=((a-startH*60)/total)*H, hgt=Math.max(22,((f-a)/total)*H);
    const dur=durLabel(b.inicio,b.fin);
    return `<div class="tl-bar" style="top:${top}px;height:${hgt}px;border-left-color:${col};background:${col}14" data-act="blkToggle" data-id="${b.id}" title="${esc(b.nombre)} · ${b.inicio}–${b.fin}">
      <span class="tl-name">${esc(b.nombre||'Bloque')}</span>
      <span class="tl-meta">${b.inicio}–${b.fin}${dur?' · '+dur:''}${b.tareas.length?' · '+b.tareas.length+' tarea'+(b.tareas.length===1?'':'s'):''}${overlap.has(b.id)?' ⚠':''}</span>
    </div>`;
  }).join("");
  const graph=`<div class="tl-wrap"><div class="tl-grid" style="height:${H}px">${hourLines.join("")}${nowLine}<div class="tl-track">${bars}</div></div></div>`;
  const noTimeHTML=noTime.length?`<div class="tl-notime"><div style="font-size:.78em;color:var(--tx-dim);margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px">Sin horario asignado</div>${blkAgenda(noTime,overlap)}</div>`:"";
  const detail=state.blkOpen?(()=>{ const b=getBloque(state.blkOpen); if(!b||b.fecha!==state.blocksDate)return""; return `<div class="tl-detail">${blkHeadHTML(b,overlap.has(b.id))}<div class="blk-tasks">${b.tareas.map(id=>blkTaskRow(b,id)).join("")||'<div style="color:var(--tx-faint);font-size:.84em;padding:4px 2px">Sin tareas todavía.</div>'}</div>${dayLocked(b.fecha)?'':`<button class="blk-addtask" data-act="blkPick" data-id="${b.id}">＋ Agregar tarea</button>`}</div>`; })():`<div class="tl-hint">Tocá un bloque para ver y editar sus tareas.</div>`;
  return `<div class="tl-layout"><div>${graph}${noTimeHTML}</div><div>${detail}</div></div>`;
}
/* ---------- Planificación: asignaciones vigentes y liberación automática ----------
   Regla: una tarea está "asignada" sólo si figura en un bloque de hoy o de un día futuro.
   Los bloques de días pasados quedan como historial: ya no retienen la tarea. */
const LOOSE = "Sin bloque";
function blocksOn(date){ return state.bloques.filter(b=>b.fecha===date); }
function planBlock(id){ const t0=today(); return state.bloques.find(b=>b.fecha&&b.fecha>=t0&&(b.tareas||[]).includes(id))||null; }
function pastPlanDates(id){ const t0=today(); return [...new Set(state.bloques.filter(b=>b.fecha&&b.fecha<t0&&(b.tareas||[]).includes(id)).map(b=>b.fecha))].sort(); }
function postponed(t){ return isOpen(t)?pastPlanDates(t.id).length:0; }
function isAvailable(t){ return isOpen(t)&&!planBlock(t.id); }
function freedTasks(){ return state.tasks.filter(t=>isAvailable(t)&&pastPlanDates(t.id).length).sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999")); }
function availableTasks(q){
  const s=(q||"").trim().toLowerCase();
  let l=state.tasks.filter(isAvailable);
  if(s) l=l.filter(t=>t.title.toLowerCase().includes(s)||(t.area||"").toLowerCase().includes(s)||(t.resp||"").toLowerCase().includes(s));
  const prio={urg:0,proc:1,sin:2};
  return l.sort((a,b)=>((isUrg(b)?1:0)-(isUrg(a)?1:0))||(a.due||"9999").localeCompare(b.due||"9999")||(prio[a.status]??3)-(prio[b.status]??3)||a.n-b.n);
}
function dayLocked(date){ return (date||state.blocksDate||today()) < today(); }
function looseBlock(date,create){
  let b=state.bloques.find(x=>x.fecha===date&&x.nombre===LOOSE);
  if(!b&&create){ b={id:crypto.randomUUID(),fecha:date,nombre:LOOSE,inicio:"",fin:"",orden:0,tareas:[]}; state.bloques.push(b); saveBloqueNow(b.id); }
  return b||null;
}
function clearAssign(id,onlyDate){
  const t0=today();
  state.bloques.forEach(b=>{
    if(!b.fecha||b.fecha<t0)return;                 // el historial no se toca
    if(onlyDate&&b.fecha!==onlyDate)return;
    const k=(b.tareas||[]).indexOf(id);
    if(k>=0){ b.tareas.splice(k,1); scheduleSaveBloque(b.id); }
  });
}
function assignToDay(id,date,blockId){
  if(!date||date<today())return false;
  const cur=planBlock(id);
  if(cur&&cur.fecha===date&&!blockId)return false;   // ya está ese día
  clearAssign(id);
  const target=blockId?getBloque(blockId):looseBlock(date,true);
  if(!target)return false;
  if(!target.tareas.includes(id)){ target.tareas.push(id); scheduleSaveBloque(target.id); }
  return true;
}

/* ---------- Vista Semana ---------- */
function weekRefDate(){ return new Date((state.weekRef||today())+"T00:00"); }
function weekDays(n){ const s=weekStart(weekRefDate()); return [...Array(n||5)].map((_,i)=>{ const d=new Date(s); d.setDate(d.getDate()+i); return ymd(d); }); }
function weekendDays(){ return weekDays(7).slice(5); }
function weekLabel(){ const d=weekDays(); const a=new Date(d[0]+"T00:00"), b=new Date(d[4]+"T00:00");
  return `${a.getDate()} ${MESES[a.getMonth()].slice(0,3)} – ${b.getDate()} ${MESES[b.getMonth()].slice(0,3)}`; }
function dayPlan(date){
  const out=[];
  blocksOn(date).sort((a,b)=>(minutes(a.inicio)??1e4)-(minutes(b.inicio)??1e4)||(a.orden||0)-(b.orden||0))
    .forEach(b=>(b.tareas||[]).forEach(id=>{ const t=taskById(id); if(t) out.push({t,b}); }));
  return out;
}
function wkCard({t,b},date,locked,inGrp){
  const st=stMeta(t.status);
  const late=t.due&&date>t.due&&isOpen(t);
  const pp=postponed(t);
  const freed=locked&&isOpen(t);
  return `<div class="wk-card ${isOpen(t)?'':'is-done'} ${freed?'is-freed':''}" data-wk="${t.id}" draggable="${locked?'false':'true'}" ${freed?'title="Quedó sin completar: volvió a la bandeja"':''}>
    <button class="wk-title" data-act="open" data-id="${t.id}">${esc(t.title)}</button>
    <div class="wk-meta">
      <span class="status-pill ${st.cls}" style="font-size:.74em;padding:1px 7px">${st.label}</span>
      ${!inGrp&&b.nombre&&b.nombre!==LOOSE?`<span class="wk-blk" title="Bloque: ${esc(b.nombre)}">${esc(b.nombre)}${b.inicio?` · ${esc(b.inicio)}`:''}</span>`:''}
      ${t.due?`<span class="wk-due ${late?'late':''}" title="${late?'La fecha de vencimiento es anterior a este día':'Vence'}">${late?'⚠ ':''}${esc(fmt(t.due))}</span>`:''}
      ${freed?`<span class="wk-pp">liberada</span>`:(pp>1?`<span class="wk-pp" title="Ya se planificó ${pp} días y quedó pendiente">↺ ${pp}</span>`:'')}
    </div>
    ${locked?'':`<button class="wk-x" data-act="wkUnassign" data-t="${t.id}" data-d="${date}" title="Quitar de este día">✕</button>`}
  </div>`;
}
function semanaHTML(){
  const days=weekDays(), t0=today();
  const cols=days.map(d=>{
    const items=dayPlan(d), locked=d<t0;
    const pend=items.filter(x=>isOpen(x.t)).length;
    const dd=new Date(d+"T00:00");
    const bl=blocksOn(d).sort((a,b)=>(minutes(a.inicio)??1e4)-(minutes(b.inicio)??1e4)||(a.orden||0)-(b.orden||0));
    const named=bl.filter(b=>b.nombre!==LOOSE);
    const loose=bl.filter(b=>b.nombre===LOOSE);
    const looseCards=loose.flatMap(b=>(b.tareas||[]).map(id=>{ const t=taskById(id); return t?wkCard({t,b},d,locked):''; })).join("");
    const grupos=named.map(b=>{
      const n=(b.tareas||[]).length;
      const fb=!!state.wkFoldB[b.id];
      const cards=(b.tareas||[]).map(id=>{ const t=taskById(id); return t?wkCard({t,b},d,locked,true):''; }).join("");
      const rango=(b.inicio||b.fin)?`${b.inicio||'—'}${b.fin?'–'+b.fin:''}`:'';
      return `<div class="wk-grp ${fb?'is-fold':''}" data-day="${d}" data-b="${b.id}" style="--blk:${blockColor(b)}">
        <div class="wk-grp-h" title="${esc(b.nombre||'Bloque')}${rango?' · '+esc(rango):''}">
          <button class="wk-fold sm" data-act="wkFoldBlk" data-id="${b.id}" title="${fb?'Desplegar el bloque':'Plegar el bloque'}" aria-expanded="${!fb}">${fb?'▸':'▾'}</button>
          <span class="wk-grp-n" ${locked?'':`data-act="wkBlockEdit" data-id="${b.id}"`}>${esc(b.nombre||'Bloque')}</span>
          ${rango?`<span class="wk-grp-t">${esc(rango)}</span>`:''}
        </div>
        ${fb?`<button class="wk-foldnote sm" data-act="wkFoldBlk" data-id="${b.id}">${n?`${n} tarea${n===1?'':'s'}`:'Sin tareas'}</button>`
            :`<div class="wk-grp-b">${cards||`<div class="wk-empty sm">${locked?'—':'Soltá acá'}</div>`}</div>`}
      </div>`;
    }).join("");
    const sueltas=looseCards?`<div class="wk-loose">${named.length?'<div class="wk-grp-h ro"><span class="wk-grp-n">Sin bloque</span></div>':''}${looseCards}</div>`:'';
    const vacio=(!grupos&&!looseCards)?`<div class="wk-empty">${locked?'—':'Soltá una tarea acá'}</div>`:'';
    const fold=!!state.wkFold[d];
    return `<div class="wk-col ${d===t0?'is-today':''} ${locked?'is-past':''} ${[0,6].includes(dd.getDay())?'is-we':''} ${fold?'is-fold':''}" data-day="${d}">
      <div class="wk-head">
        <button class="wk-fold" data-act="wkFold" data-d="${d}" title="${fold?'Desplegar el día':'Plegar el día'}" aria-expanded="${!fold}">${fold?'▸':'▾'}</button>
        <span class="wk-dow">${DIAS[(dd.getDay()+6)%7]} ${dd.getDate()}</span>
        <span class="wk-n" title="${pend} pendiente(s)">${items.length?pend:''}</span>
        ${locked?'':`<button class="wk-add" data-act="wkBlockNew" data-d="${d}" title="Crear un bloque en este día">＋</button>`}
      </div>
      ${fold?`<button class="wk-foldnote" data-act="wkFold" data-d="${d}">${items.length?`${items.length} tarea${items.length===1?'':'s'} · ${named.length} bloque${named.length===1?'':'s'}`:'Sin tareas'}</button>`
            :`<div class="wk-body">${grupos}${sueltas}${vacio}</div>`}
    </div>`;
  }).join("");
  const we=weekendDays().map(d=>({d,items:dayPlan(d)})).filter(x=>x.items.length);
  const weCol=we.length?`<div class="wk-col is-we" data-day="${we[we.length-1].d}">
    <div class="wk-head"><span class="wk-dow">Fin de semana</span><span class="wk-n">${we.reduce((n,x)=>n+x.items.filter(y=>isOpen(y.t)).length,0)}</span></div>
    <div class="wk-body">${we.map(x=>x.items.map(it=>wkCard(it,x.d,x.d<t0)).join("")).join("")}</div>
  </div>`:'';
  return `<div class="wk-stack"><div class="wk-grid">${cols}${weCol}</div>${trayHTML('semana')}</div>`;
}
function trayHTML(mode){
  const t0=today();
  const avail=availableTasks(state.wkQ);
  const freed=freedTasks().length;
  let opts;
  if(mode==='bloques'){
    const bl=blocksOn(state.blocksDate).sort((a,b)=>(minutes(a.inicio)??1e4)-(minutes(b.inicio)??1e4)||(a.orden||0)-(b.orden||0));
    opts=bl.map(b=>`<option value="${b.id}">${esc(b.nombre||'Bloque')}${b.inicio?` · ${esc(b.inicio)}`:''}</option>`).join("")+`<option value="__loose">Sin bloque</option>`;
  } else {
    opts=weekDays().filter(d=>d>=t0).map(d=>{
      const dd=new Date(d+"T00:00");
      const lbl=(d===t0?'Hoy':Cap(DIAS[(dd.getDay()+6)%7]))+' '+dd.getDate();
      const bl=blocksOn(d).filter(b=>b.nombre!==LOOSE).sort((a,b)=>(minutes(a.inicio)??1e4)-(minutes(b.inicio)??1e4)||(a.orden||0)-(b.orden||0));
      const items=[`<option value="${d}|">Sin bloque</option>`,...bl.map(b=>`<option value="${d}|${b.id}">${esc(b.nombre||'Bloque')}${b.inicio?` · ${esc(b.inicio)}`:''}</option>`)];
      return `<optgroup label="${lbl}">${items.join("")}</optgroup>`;
    }).join("");
  }
  const act=mode==='bloques'?'trayToBlock':'wkAssign';
  const rows=avail.slice(0,60).map(t=>{
    const st=stMeta(t.status), pp=postponed(t);
    return `<div class="wk-tray-row" data-wk="${t.id}" draggable="true">
      <div class="wk-tr-main">
        <button class="wk-title" data-act="open" data-id="${t.id}">${esc(t.title)}</button>
        <div class="wk-meta">
          <span class="status-pill ${st.cls}" style="font-size:.72em;padding:1px 6px">${st.label}</span>
          ${t.area?`<span class="wk-blk">${esc(t.area)}</span>`:''}
          ${t.due?`<span class="wk-due ${t.due<t0?'late':''}">${t.due<t0?'⚠ ':''}${esc(fmt(t.due))}</span>`:''}
          ${pp?`<span class="wk-pp" title="Se liberó de ${pp} día(s) anterior(es)">↺ ${pp}</span>`:''}
        </div>
      </div>
      <select class="wk-to" data-act="${act}" data-t="${t.id}" title="${mode==='bloques'?'Agregar a un bloque de este día':'Planificar para…'}"><option value="">→</option>${opts}</select>
    </div>`;
  }).join("");
  const wide=mode!=='bloques';
  const fold=wide&&state.wkTrayFold;
  return `<div class="wk-tray ${wide?'wide':''} ${fold?'is-fold':''}">
    <div class="wk-tray-h">
      ${wide?`<button class="wk-fold" data-act="wkTrayFold" title="${fold?'Abrir la bandeja':'Cerrar la bandeja'}" aria-expanded="${!fold}">${fold?'▴':'▾'}</button>`:''}
      <button class="wk-tray-t" ${wide?'data-act="wkTrayFold"':''}>Bandeja</button><span class="wk-n">${avail.length}</span>
      <span class="wk-tray-sub inline">${mode==='bloques'?'Arrastrá una tarea a un bloque.':'Tareas sin día asignado; arrastralas a un día o a un bloque.'}${freed?` <b>${freed}</b> se liberaron de días pasados.`:''}</span>
      <input type="search" class="inp tray-q" placeholder="Buscar en la bandeja…" value="${esc(state.wkQ||'')}" data-act="wkSearch" data-input>
    </div>
    ${fold?'':`<div class="wk-tray-body">${rows||'<div class="wk-empty">No hay tareas disponibles.</div>'}</div>`}
    ${!fold&&avail.length>60?`<p class="wk-tray-sub">Se muestran 60 de ${avail.length}. Usá el buscador para filtrar.</p>`:''}
  </div>`;
}
function wireSemana(){
  let drag=null;
  document.querySelectorAll('[data-wk][draggable="true"]').forEach(c=>{
    c.addEventListener('dragstart',e=>{ drag=c.dataset.wk; e.dataTransfer.effectAllowed='move'; setTimeout(()=>c.style.opacity='.4',0); });
    c.addEventListener('dragend',()=>{ c.style.opacity=''; });
  });
  document.querySelectorAll('.wk-col:not(.is-past) .wk-grp').forEach(g=>{
    g.addEventListener('dragover',e=>{ e.preventDefault(); e.stopPropagation(); g.classList.add('drag-over'); });
    g.addEventListener('dragleave',()=>g.classList.remove('drag-over'));
    g.addEventListener('drop',e=>{ e.preventDefault(); e.stopPropagation(); g.classList.remove('drag-over');
      if(!drag)return; assignToDay(drag,g.dataset.day,g.dataset.b); drag=null; paintTasks(); });
  });
  document.querySelectorAll('.wk-col:not(.is-past)').forEach(col=>{
    col.addEventListener('dragover',e=>{ e.preventDefault(); col.classList.add('drag-over'); });
    col.addEventListener('dragleave',()=>col.classList.remove('drag-over'));
    col.addEventListener('drop',e=>{ e.preventDefault(); col.classList.remove('drag-over');
      if(!drag)return; assignToDay(drag,col.dataset.day); drag=null; paintTasks(); });
  });
  const tray=document.querySelector('.wk-tray-body');
  if(tray){
    tray.addEventListener('dragover',e=>{ e.preventDefault(); tray.classList.add('drag-over'); });
    tray.addEventListener('dragleave',()=>tray.classList.remove('drag-over'));
    tray.addEventListener('drop',e=>{ e.preventDefault(); tray.classList.remove('drag-over');
      if(!drag)return; clearAssign(drag); drag=null; paintTasks(); });
  }
}

/* ---------- Bloque: alta y edición en ventana flotante ---------- */
function openBlockModal(date,id){
  const b=id?getBloque(id):null;
  const d=b?b.fecha:date;
  const dd=new Date(d+"T00:00");
  const sug=["Foco","Reuniones","Administrativo","Operativo"];
  openHtmlModal(`<div class="modal-head" style="border-bottom:1px solid var(--line);padding:16px 18px;display:flex;align-items:center;gap:12px">
      <span class="m-title" style="flex:1;font-size:1.1em;font-weight:600">${b?'Editar bloque':'Nuevo bloque'} · ${Cap(DIAS[(dd.getDay()+6)%7])} ${dd.getDate()}</span>
      <button class="modal-close" data-act="cierreClose">✕</button>
    </div>
    <div style="padding:16px 18px">
      <div class="m-field"><label>Nombre</label><input class="inp" id="bmNombre" value="${esc(b?b.nombre:'')}" placeholder="Foco, Reuniones, Administrativo…" list="bmSug"></div>
      <datalist id="bmSug">${sug.map(x=>`<option value="${x}">`).join("")}</datalist>
      <div style="display:flex;gap:10px;margin-top:12px">
        <div class="m-field" style="flex:1"><label>Desde</label><input type="time" class="inp" id="bmIni" value="${esc(b?b.inicio:'')}"></div>
        <div class="m-field" style="flex:1"><label>Hasta</label><input type="time" class="inp" id="bmFin" value="${esc(b?b.fin:'')}"></div>
      </div>
      <p style="font-size:.8em;color:var(--tx-faint);margin:10px 0 0">Después arrastrá tareas de la bandeja al bloque, o usá el selector de cada tarea.</p>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px">
        ${b?`<button class="btn-ghost" data-act="wkBlockDel" data-id="${b.id}" style="margin-right:auto;color:var(--st-urg)">Eliminar</button>`:''}
        <button class="btn-ghost" data-act="cierreClose">Cancelar</button>
        <button class="btn-primary" data-act="wkBlockSave" data-d="${d}" data-id="${b?b.id:''}">${b?'Guardar':'Crear bloque'}</button>
      </div>
    </div>`);
  const n=$("#bmNombre"); if(n){ n.focus(); n.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); ACTIONS.wkBlockSave({dataset:{d,id:b?b.id:''}}); } }; }
}
function saveBlockFromModal(d,id){
  const nombre=($("#bmNombre")?.value||"").trim()||"Bloque";
  const inicio=$("#bmIni")?.value||"", fin=$("#bmFin")?.value||"";
  if(nombre===LOOSE){ toast('Ese nombre está reservado. Elegí otro.'); return; }
  let b=id?getBloque(id):null;
  if(b){ b.nombre=nombre; b.inicio=inicio; b.fin=fin; }
  else{
    const maxOrden=state.bloques.filter(x=>x.fecha===d).reduce((m,x)=>Math.max(m,x.orden||0),0);
    b={id:crypto.randomUUID(),fecha:d,nombre,inicio,fin,orden:maxOrden+1,tareas:[]};
    state.bloques.push(b);
  }
  saveBloqueNow(b.id); closeModal(); paintTasks();
}

/* ---------- Tareas liberadas ---------- */
function openLiberadas(){
  const list=freedTasks(), t0=today();
  const blocks=blocksOn(t0).sort((a,b)=>(minutes(a.inicio)??1e4)-(minutes(b.inicio)??1e4));
  const opts=`<option value="">Planificar para hoy…</option>`+blocks.map(b=>`<option value="${b.id}">${esc(b.nombre||'Bloque')}${b.inicio?` · ${esc(b.inicio)}`:''}</option>`).join("")+`<option value="__loose">Hoy, sin bloque</option>`;
  const rows=list.map(t=>{
    const ds=pastPlanDates(t.id), st=stMeta(t.status);
    return `<div class="cierre-row">
      <span style="flex:1">${esc(t.title)}</span>
      <span class="status-pill ${st.cls}" style="font-size:.74em">${st.label}</span>
      <span class="wk-pp" title="Días en los que estuvo planificada">↺ ${ds.length} · último ${esc(fmt(ds[ds.length-1]))}</span>
      <select class="inp" style="width:auto;font-size:.82em" data-act="freeAssign" data-t="${t.id}">${opts}</select>
    </div>`;
  }).join("");
  openHtmlModal(`<div class="modal-head" style="border-bottom:1px solid var(--line);padding:16px 18px;display:flex;align-items:center;gap:12px">
      <span class="m-title" style="flex:1;font-size:1.12em;font-weight:600">Tareas liberadas</span>
      <button class="modal-close" data-act="cierreClose">✕</button>
    </div>
    <div style="padding:16px 18px">
      <p style="font-size:.88em;color:var(--tx-dim);margin:0 0 12px">Quedaron sin completar en días que ya pasaron, así que volvieron a estar disponibles. Podés planificarlas para hoy o dejarlas en la bandeja de la vista Semana.</p>
      ${rows?`<div class="cierre-list">${rows}</div>`:'<div class="empty" style="padding:24px">No hay tareas liberadas.</div>'}
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px"><button class="btn-ghost" data-act="cierreClose">Cerrar</button></div>
    </div>`);
}

function bloquesHTML(){
  const list=dayBloques();
  const overlap=blocksOverlap(list);
  let nTasks=0,nUrg=0,planMin=0;
  list.forEach(b=>{ nTasks+=b.tareas.length; b.tareas.forEach(id=>{ const t=taskById(id); if(t&&isOpen(t)&&isUrg(t))nUrg++; }); const a=minutes(b.inicio),f=minutes(b.fin); if(a!=null&&f!=null&&f>a)planMin+=f-a; });
  const planH=Math.floor(planMin/60),planM=planMin%60;
  const planTxt=planMin?(planH?planH+"h ":"")+(planM?planM+"m":(planH?"":"0m")):"—";
  const overload=planMin>360;
  const locked=dayLocked(state.blocksDate);
  const nFree=freedTasks().length;
  const aviso=(!locked&&nFree)?`<div class="blk-freed">
    <span>${nFree===1?'<b>1</b> tarea volvió a estar disponible':`<b>${nFree}</b> tareas volvieron a estar disponibles`}: ${nFree===1?'quedó':'quedaron'} sin completar en días que ya pasaron.</span>
    <button class="btn-ghost" data-act="blkFreed">Ver y planificar</button>
    <button class="btn-ghost" data-act="taskView" data-id="semana">Abrir Semana</button>
  </div>`:'';
  const resumen=`<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:baseline;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--line)">
    <span style="font-size:1.05em;font-weight:600">${esc(Cap(longDate(state.blocksDate)))}</span>
    <span style="font-size:.86em;color:var(--tx-dim)"><b>${list.length}</b> bloque${list.length===1?'':'s'} · <b>${nTasks}</b> tarea${nTasks===1?'':'s'}${nUrg?` · <b style="color:var(--st-urg)">${nUrg}</b> urgente${nUrg===1?'':'s'}`:''} · <b${overload?' style="color:var(--st-proc)"':''}>${planTxt}</b> planificado${overload?' <span title="Más de 6h de foco planificadas — cuidá no sobrecargar el día">⚠</span>':''}</span>
    ${locked?`<span class="blk-ro">Día cerrado · solo lectura</span>`:''}
    ${list.length&&!locked?`<button class="btn-ghost" data-act="blkCopyPrev" style="margin-left:auto;font-size:.82em">⎘ Copiar bloques de ayer</button>`:''}
  </div>${aviso}`;

  if(!list.length){
    if(locked) return `${resumen}<div class="table-wrap"><div class="empty" style="padding:30px 20px">Este día no tuvo bloques.</div></div>`;
    return `${resumen}<div class="table-wrap"><div class="empty" style="padding:30px 20px">No hay bloques para este día.<br><br><button class="btn-primary" data-act="blkAdd">＋ Crear el primer bloque</button> &nbsp; <button class="btn-ghost" data-act="blkCopyPrev">⎘ Copiar bloques de ayer</button></div></div>`;
  }

  let body;
  if(state.blkView==='compacta') body=blkCompacta(list,overlap);
  else if(state.blkView==='timeline') body=blkTimeline(list,overlap);
  else body=blkAgenda(list,overlap);

  const withTray=locked?body:`<div class="wk-layout blk-layout"><div>${body}</div>${trayHTML('bloques')}</div>`;
  return `${resumen}${withTray}${state.blockPick?pickPanelHTML():''}`;
}
function pickPanelHTML(){
  const b=getBloque(state.blockPick); if(!b)return"";
  const q=(state._blkQ||"").toLowerCase();
  let list=state.tasks.filter(isAvailable);
  if(q) list=list.filter(t=>t.title.toLowerCase().includes(q)||(t.area||"").toLowerCase().includes(q));
  list=list.slice(0,40);
  const rows=list.map(t=>{ const st=stMeta(t.status); return `<div class="pick-row" data-act="blkPickAdd" data-b="${b.id}" data-t="${t.id}"><span style="flex:1">${esc(t.title)}</span>${t.area?`<span class="tag" style="background:var(--line-2);color:var(--tx-dim)">${esc(t.area)}</span>`:''}<span class="status-pill ${st.cls}" style="cursor:pointer">${st.label}</span></div>`; }).join("");
  return `<div class="overlay show" id="blkOverlay"><div class="modal" id="blkModal" style="max-width:560px">
    <div class="modal-head"><span class="m-title" style="flex:1;font-size:1.12em;font-weight:600">Agregar tarea a “${esc(b.nombre||'bloque')}”</span><button class="modal-close" data-act="blkPickCancel">✕</button></div>
    <div style="padding:16px 18px">
      <input type="search" id="blkPickSearch" placeholder="Buscar tarea del seguimiento…" value="${esc(state._blkQ||'')}" data-act="blkPickSearch" data-input class="inp" style="width:100%;margin:0 0 12px">
      <div class="pick-list">${rows||'<div class="empty" style="padding:18px">No hay tareas que coincidan. Las completadas y descartadas no se muestran.</div>'}</div>
      <p style="font-size:.78em;color:var(--tx-faint);margin:12px 0 0">El estado de cada tarea se maneja desde el seguimiento — acá solo la sumás al bloque.</p>
    </div>
  </div></div>`;
}
function wireBloques(){
  if(dayLocked(state.blocksDate)){ const ov=$("#blkOverlay"); if(ov) ov.onclick=e=>{ if(e.target.id==='blkOverlay'){ state.blockPick=null; paintTasks(); } }; return; }
  let dragTask=null;
  document.querySelectorAll('.wk-tray-row[data-wk]').forEach(c=>{
    c.addEventListener('dragstart',e=>{ dragTask=c.dataset.wk; e.dataTransfer.effectAllowed='move'; setTimeout(()=>c.style.opacity='.4',0); });
    c.addEventListener('dragend',()=>{ c.style.opacity=''; });
  });
  const tray=document.querySelector('.wk-tray-body');
  if(tray){
    tray.addEventListener('dragover',e=>{ e.preventDefault(); tray.classList.add('drag-over'); });
    tray.addEventListener('dragleave',()=>tray.classList.remove('drag-over'));
    tray.addEventListener('drop',e=>{ e.preventDefault(); tray.classList.remove('drag-over'); if(!dragTask)return; clearAssign(dragTask); dragTask=null; paintTasks(); });
  }
  document.querySelectorAll('.blk-task').forEach(c=>{
    const sel=c.querySelector('[data-act="open"]'); if(!sel)return;
    c.setAttribute('draggable','true');
    c.addEventListener('dragstart',e=>{ dragTask=sel.dataset.id; e.dataTransfer.effectAllowed='move'; setTimeout(()=>c.style.opacity='.4',0); });
    c.addEventListener('dragend',()=>{ c.style.opacity=''; });
  });
  const cards=[...document.querySelectorAll('.blk-card')]; const list=dayBloques();
  cards.forEach((card,idx)=>{
    card.addEventListener('dragover',e=>{ e.preventDefault(); card.classList.add('drag-over'); });
    card.addEventListener('dragleave',()=>card.classList.remove('drag-over'));
    card.addEventListener('drop',e=>{ e.preventDefault(); card.classList.remove('drag-over');
      if(!dragTask)return; const target=list[idx]; if(!target||target.tareas.includes(dragTask)){ dragTask=null; return; }
      assignToDay(dragTask,state.blocksDate,target.id); dragTask=null; paintTasks();
    });
  });
  const ov=$("#blkOverlay"); if(ov) ov.onclick=e=>{ if(e.target.id==='blkOverlay'){ state.blockPick=null; state._blkQ=""; paintTasks(); } };
  const s=$("#blkPickSearch"); if(s){ s.focus(); s.setSelectionRange(s.value.length,s.value.length); }
}
function addBloque(){
  if(!state.blocksDate) state.blocksDate=today();
  const maxOrden=state.bloques.filter(b=>b.fecha===state.blocksDate).reduce((m,b)=>Math.max(m,b.orden||0),0);
  const b={id:crypto.randomUUID(),fecha:state.blocksDate,nombre:"Nuevo bloque",inicio:"",fin:"",orden:maxOrden+1,tareas:[]};
  state.bloques.push(b); saveBloqueNow(b.id); paintTasks();
}
function copyPrevBloques(){
  if(!state.blocksDate) state.blocksDate=today();
  if(state.bloques.some(b=>b.fecha===state.blocksDate)){ if(!confirm("Este día ya tiene bloques. ¿Agregar igualmente los del día anterior?"))return; }
  const prev=new Date(state.blocksDate+"T00:00"); prev.setDate(prev.getDate()-1); const pd=prev.toISOString().slice(0,10);
  const src=state.bloques.filter(b=>b.fecha===pd);
  if(!src.length){ toast("El día anterior no tiene bloques para copiar."); return; }
  src.forEach(b=>{ const nb={id:crypto.randomUUID(),fecha:state.blocksDate,nombre:b.nombre,inicio:b.inicio,fin:b.fin,orden:b.orden,tareas:[...b.tareas]}; state.bloques.push(nb); saveBloqueNow(nb.id); });
  toast(`Se copiaron ${src.length} bloque${src.length===1?'':'s'} de ayer.`); paintTasks();
}

/* ---------- Exportar el día (Excel + PDF) ---------- */
function dayExportData(){
  const list=dayBloques();
  const fmtRange=b=>{ const i=(b.inicio||"").trim(),f=(b.fin||"").trim(); if(i&&f)return i+" – "+f; if(i)return "desde "+i; if(f)return "hasta "+f; return ""; };
  return list.map(b=>({
    nombre:b.nombre||"Bloque",
    horario:fmtRange(b),
    tareas:(b.tareas||[]).map(id=>{
      const t=taskById(id); if(!t)return null;
      return { title:t.title||"", area:t.area||"", resp:t.resp||"", status:stMeta(t.status).label,
               subs:(t.subs||[]).map(s=>({t:s.t||"",d:!!s.d})) };
    }).filter(Boolean)
  }));
}
function dlBlob(content,mime,filename){
  const blob=new Blob([content],{type:mime}); const url=URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=url; a.download=filename; document.body.appendChild(a); a.click();
  setTimeout(()=>{ document.body.removeChild(a); URL.revokeObjectURL(url); },200);
}
function exportDiaXlsx(){
  const data=dayExportData();
  if(!data.length){ toast("No hay bloques para exportar en este día."); return; }
  const xesc=s=>(s||"").toString().replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const cell=(v,style)=>`<Cell${style?` ss:StyleID="${style}"`:""}><Data ss:Type="String">${xesc(v)}</Data></Cell>`;
  const row=cells=>`<Row>${cells}</Row>`;
  let rows="";
  rows+=row(cell(longDate(state.blocksDate),"sTitle"));
  rows+=row("");
  data.forEach(b=>{
    rows+=row(cell(b.nombre,"sBlock")+cell(b.horario,"sBlock"));
    rows+=row(cell("Tarea","sHead")+cell("Área","sHead")+cell("Responsable","sHead")+cell("Estado","sHead"));
    if(!b.tareas.length){ rows+=row(cell("(sin tareas)","sMuted")); }
    b.tareas.forEach(t=>{
      rows+=row(cell(t.title)+cell(t.area)+cell(t.resp)+cell(t.status));
      t.subs.forEach(s=>{ rows+=row(cell((s.d?"☑ ":"☐ ")+"    · "+s.t,"sSub")); });
    });
    rows+=row("");
  });
  const xml=`<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles>
<Style ss:ID="sTitle"><Font ss:Bold="1" ss:Size="14"/></Style>
<Style ss:ID="sBlock"><Font ss:Bold="1" ss:Size="11" ss:Color="#FFFFFF"/><Interior ss:Color="#4C5BD4" ss:Pattern="Solid"/></Style>
<Style ss:ID="sHead"><Font ss:Bold="1"/><Interior ss:Color="#ECEEFB" ss:Pattern="Solid"/></Style>
<Style ss:ID="sSub"><Font ss:Color="#6B7280"/></Style>
<Style ss:ID="sMuted"><Font ss:Italic="1" ss:Color="#9AA1AC"/></Style>
</Styles>
<Worksheet ss:Name="Día">
<Table>
<Column ss:Width="320"/><Column ss:Width="140"/><Column ss:Width="120"/><Column ss:Width="100"/>
${rows}
</Table>
</Worksheet>
</Workbook>`;
  dlBlob(xml,"application/vnd.ms-excel","Dia_"+state.blocksDate+".xls");
  toast("Excel descargado.");
}
function exportDiaPdf(){
  const data=dayExportData();
  if(!data.length){ toast("No hay bloques para exportar en este día."); return; }
  const e=esc;
  const blocksHtml=data.map(b=>{
    const tareas=b.tareas.length?b.tareas.map(t=>{
      const subs=t.subs.length?`<ul class="subs">${t.subs.map(s=>`<li class="${s.d?'done':''}">${s.d?'☑':'☐'} ${e(s.t)}</li>`).join("")}</ul>`:"";
      const meta=[t.area,t.resp,t.status].filter(Boolean).map(e).join(" · ");
      return `<div class="task"><div class="tt">${e(t.title)}</div>${meta?`<div class="tm">${meta}</div>`:""}${subs}</div>`;
    }).join(""):`<div class="empty">Sin tareas.</div>`;
    return `<section class="blk"><div class="bh"><span class="bn">${e(b.nombre)}</span>${b.horario?`<span class="br">${e(b.horario)}</span>`:""}</div>${tareas}</section>`;
  }).join("");
  const html=`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Día ${e(state.blocksDate)}</title>
<style>
  *{box-sizing:border-box;} body{font-family:-apple-system,"Segoe UI",Arial,sans-serif;color:#1f2430;margin:32px;line-height:1.45;}
  h1{font-size:20px;margin:0 0 4px;text-transform:capitalize;} .sub{color:#6b7280;font-size:12px;margin:0 0 20px;}
  .blk{border:1px solid #e4e7eb;border-radius:8px;margin-bottom:14px;overflow:hidden;page-break-inside:avoid;}
  .bh{background:#4c5bd4;color:#fff;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;}
  .bn{font-weight:600;font-size:13px;} .br{font-size:12px;opacity:.9;}
  .task{padding:8px 12px;border-top:1px solid #eef0f3;} .task:first-of-type{border-top:0;}
  .tt{font-weight:600;font-size:13px;} .tm{color:#6b7280;font-size:11px;margin-top:2px;}
  .subs{margin:6px 0 0;padding-left:14px;list-style:none;} .subs li{font-size:12px;color:#4b5563;margin:2px 0;}
  .subs li.done{color:#9aa1ac;text-decoration:line-through;}
  .empty{padding:8px 12px;color:#9aa1ac;font-size:12px;font-style:italic;}
  @media print{body{margin:14mm;} @page{margin:12mm;}}
</style></head><body>
<h1>${e(longDate(state.blocksDate))}</h1>
<p class="sub">${data.length} bloque${data.length===1?'':'s'} · ${data.reduce((n,b)=>n+b.tareas.length,0)} tarea(s)</p>
${blocksHtml}
<script>window.onload=function(){setTimeout(function(){window.print();},250);};<\/script>
</body></html>`;
  const w=window.open("","_blank");
  if(!w){ toast("Permití las ventanas emergentes para exportar el PDF."); return; }
  w.document.open(); w.document.write(html); w.document.close();
  toast("Se abrió la vista de impresión — elegí “Guardar como PDF”.");
}

/* ---------- Modal genérico (reutiliza #overlay/#modal) ---------- */
function openHtmlModal(html){
  $("#modal").innerHTML=html;
  $("#modal").querySelectorAll("[data-act]").forEach(el=>{
    const h=ACTIONS[el.dataset.act]; if(!h)return;
    const ev=el.dataset.ev||(el.tagName==="SELECT"||el.tagName==="INPUT"||el.tagName==="TEXTAREA"?"change":"click");
    el["on"+ev]=e=>h(el,e);
    if(el.dataset.input!==undefined) el.oninput=e=>h(el,e);
  });
  $("#overlay").classList.add("show");
}

/* ---------- Cierre del día ---------- */
function nextDay(dstr){ const d=new Date(dstr+"T00:00"); d.setDate(d.getDate()+1); return d.toISOString().slice(0,10); }
function openCierreDia(){
  const list=dayBloques();
  const items=[]; // {block, task}
  list.forEach(b=>b.tareas.forEach(id=>{ const t=taskById(id); if(t&&t.status!=='comp'&&t.status!=='desc')items.push({b,t}); }));
  const nd=nextDay(state.blocksDate);
  const done=list.reduce((n,b)=>n+b.tareas.filter(id=>{ const t=taskById(id); return t&&t.status==='comp'; }).length,0);
  const totalTasks=list.reduce((n,b)=>n+b.tareas.length,0);
  const body = !items.length
    ? `<div class="empty" style="padding:24px">${totalTasks?'¡Bien! No quedaron tareas pendientes en los bloques de hoy.':'Los bloques de hoy no tienen tareas.'}</div>`
    : `<p style="font-size:.88em;color:var(--tx-dim);margin:0 0 12px">Estas tareas quedaron sin completar. Podés pasarlas a los bloques equivalentes de mañana (${esc(fmt(nd))}). Se crea el bloque en el día siguiente si no existe; las tareas conservan su estado.</p>
       <div class="cierre-list">${items.map(({b,t})=>{ const st=stMeta(t.status); return `<div class="cierre-row"><span style="flex:1">${esc(t.title)}</span><span class="tag" style="background:var(--line-2);color:var(--tx-dim)">${esc(b.nombre||'bloque')}</span><span class="status-pill ${st.cls}">${st.label}</span></div>`; }).join("")}</div>`;
  openHtmlModal(`<div class="modal-head" style="border-bottom:1px solid var(--line);padding:16px 18px;display:flex;align-items:center;gap:12px">
      <span class="m-title" style="flex:1;font-size:1.12em;font-weight:600">Cierre del día · <span style="text-transform:capitalize">${esc(longDate(state.blocksDate))}</span></span>
      <button class="modal-close" data-act="cierreClose">✕</button>
    </div>
    <div style="padding:16px 18px">
      <div style="display:flex;gap:16px;margin-bottom:14px;font-size:.86em;color:var(--tx-dim)"><span><b>${done}</b>/${totalTasks} completadas</span><span><b style="color:var(--st-proc)">${items.length}</b> pendiente${items.length===1?'':'s'}</span></div>
      ${body}
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px">
        <button class="btn-ghost" data-act="cierreClose">Cerrar</button>
        ${items.length?`<button class="btn-primary" data-act="cierreMove">→ Pasar ${items.length} tarea${items.length===1?'':'s'} a mañana</button>`:''}
      </div>
    </div>`);
}
function cierreMoverPendientes(){
  const list=dayBloques(); const nd=nextDay(state.blocksDate);
  let moved=0;
  list.forEach(b=>{
    const pend=b.tareas.filter(id=>{ const t=taskById(id); return t&&t.status!=='comp'&&t.status!=='desc'; });
    if(!pend.length)return;
    let target=state.bloques.find(x=>x.fecha===nd&&x.nombre===b.nombre);
    if(!target){ const maxOrden=state.bloques.filter(x=>x.fecha===nd).reduce((m,x)=>Math.max(m,x.orden||0),0); target={id:crypto.randomUUID(),fecha:nd,nombre:b.nombre,inicio:b.inicio,fin:b.fin,orden:maxOrden+1,tareas:[]}; state.bloques.push(target); }
    pend.forEach(id=>{ if(!target.tareas.includes(id)){ target.tareas.push(id); moved++; } });
    // se van del bloque de hoy (la tarea sigue viva en el seguimiento)
    b.tareas=b.tareas.filter(id=>!pend.includes(id));
    saveBloqueNow(target.id); saveBloqueNow(b.id);
  });
  closeModal();
  toast(moved?`Se pasaron ${moved} tarea${moved===1?'':'s'} a ${fmt(nd)}.`:"No había pendientes para pasar.");
}

/* ---------- Revisión semanal guiada (GTD) ---------- */
function openRevisionSemanal(){
  const t0=today();
  const weekEnd=new Date(Date.now()+7*864e5).toISOString().slice(0,10);
  const old=new Date(Date.now()-14*864e5).toISOString().slice(0,10);
  // datos que conectan secciones ya existentes (sin crear datos nuevos)
  const cur=t0.slice(0,7);
  const objSinRev=state.objetivos.filter(o=>!(o.reviews||[]).some(r=>r.month===cur));
  const tareasViejas=state.tasks.filter(t=>t.status!=='comp'&&t.status!=='desc'&&t.created&&t.created<old);
  const urgentes=state.tasks.filter(t=>isOpen(t)&&isUrg(t));
  const vencProx=state.vencimientos.filter(v=>v.status!=='ok'&&v.due&&v.due>=t0&&v.due<=weekEnd);
  const vencidas=state.vencimientos.filter(v=>v.status!=='ok'&&v.due&&v.due<t0);
  const sinBloque=(()=>{ // tareas urgentes/proc de hoy no asignadas a ningún bloque de hoy
    const hoy=state.bloques.filter(b=>b.fecha===t0); const asignadas=new Set(); hoy.forEach(b=>b.tareas.forEach(id=>asignadas.add(id)));
    return state.tasks.filter(t=>isOpen(t)&&(isUrg(t)||t.status==='proc')&&!asignadas.has(t.id));
  })();
  const check=(icon,titulo,n,detalle,ok)=>`<div class="rev-item ${ok?'ok':''}">
      <span class="rev-ic">${ok?'✓':icon}</span>
      <div style="flex:1"><div style="font-weight:600;font-size:.94em">${titulo}</div><div style="font-size:.82em;color:var(--tx-dim)">${detalle}</div></div>
      <span class="rev-n ${ok?'':'warn'}">${n}</span>
    </div>`;
  const html=`<div class="modal-head" style="border-bottom:1px solid var(--line);padding:16px 18px;display:flex;align-items:center;gap:12px">
      <span class="m-title" style="flex:1;font-size:1.12em;font-weight:600">Revisión semanal</span>
      <button class="modal-close" data-act="cierreClose">✕</button>
    </div>
    <div style="padding:16px 18px">
      <p style="font-size:.85em;color:var(--tx-dim);margin:0 0 14px">Un repaso rápido para arrancar la semana con todo bajo control. No se crea nada nuevo: son señales de las secciones que ya usás.</p>
      <div class="rev-list">
        ${check('◎','Objetivos al día',objSinRev.length,objSinRev.length?`${objSinRev.length} objetivo${objSinRev.length===1?'':'s'} sin revisión este mes`:'Todos tienen revisión del mes',objSinRev.length===0)}
        ${check('☑','Tareas viejas sin tocar',tareasViejas.length,tareasViejas.length?`${tareasViejas.length} tarea${tareasViejas.length===1?'':'s'} creada${tareasViejas.length===1?'':'s'} hace +2 semanas y sin cerrar`:'Nada estancado',tareasViejas.length===0)}
        ${check('◆','Urgentes abiertas',urgentes.length,urgentes.length?`${urgentes.length} marcada${urgentes.length===1?'':'s'} como urgente`:'Sin urgentes pendientes',urgentes.length===0)}
        ${check('⚠','Vencimientos próximos',vencProx.length+vencidas.length,vencidas.length?`${vencidas.length} vencida${vencidas.length===1?'':'s'}${vencProx.length?` · ${vencProx.length} esta semana`:''}`:(vencProx.length?`${vencProx.length} esta semana`:'Nada a la vista'),vencProx.length+vencidas.length===0)}
        ${check('🗓','Foco de hoy sin planificar',sinBloque.length,sinBloque.length?`${sinBloque.length} tarea${sinBloque.length===1?'':'s'} urgente/en proceso fuera de los bloques de hoy`:'Lo importante está en bloques',sinBloque.length===0)}
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px">
        <button class="btn-primary" data-act="cierreClose">Listo</button>
      </div>
    </div>`;
  openHtmlModal(html);
}


/* ---------- Matriz de Eisenhower ---------- */
function spawnRecurrence(t){ const nt={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:t.prio||"",log:[logEntry("new","Creada por la recurrencia de "+taskCode(t))],title:t.title,status:'sin',due:nextDue(t.due||today(),t.recur),area:t.area,resp:t.resp,obj:t.obj,url:t.url,file:null,detail:t.detail,recur:t.recur,subs:t.subs.map(s=>({t:s.t,d:false,r:s.r||""}))}; state.tasks.unshift(nt); saveTaskNow(nt.id); }
function refreshSumCards(){
  const tc=$("#taskCards");
  if(tc){ if(state.taskView==='bloques'||state.taskView==='semana')return; tc.innerHTML=taskCards(false); bindContentArea(tc); return; }
  const wrap=document.querySelector(".sumcards"); if(!wrap)return;
  if(state.taskView==='bloques'||state.taskView==='semana')return;
  const c={sin:0,proc:0,urg:0,comp:0};
  filtered().forEach(t=>{ if(c[t.status]!==undefined)c[t.status]++; }); c.urg=filtered().filter(t=>isOpen(t)&&isUrg(t)).length;
  const order=[["sc-sin",c.sin],["sc-proc",c.proc],["sc-urg",c.urg],["sc-comp",c.comp]];
  order.forEach(([cls,n])=>{ const el=wrap.querySelector("."+cls+" .sc-num"); if(el){ el.textContent=n; el.dataset.count=n; } });
}
function syncFilterSelects(){ document.querySelectorAll('.tfilters [data-act="filter"],.filters [data-act="filter"]').forEach(el=>{ el.value=state.filters[el.dataset.id]||""; if(el.tagName==='SELECT')el.classList.toggle('set',!!el.value); }); }
function refreshTasks(){ if(state.view==='tareas'){ paintTasks(); refreshSumCards(); } else render(); }
const QUIET_FIELDS=['title','detail','url'];
function setField(id,field,val){
  const t=state.tasks.find(x=>x.id===id); if(!t)return; const prev=t[field];
  if((prev||"")===(val||""))return;
  t[field]=val; logChange(t,field,prev,val);
  if(field==='status'&&val==='comp'&&t.recur&&prev!=='comp')spawnRecurrence(t);
  scheduleSaveTask(id); refreshTasks();
  if(drawerId===id&&!QUIET_FIELDS.includes(field))renderDrawer(true);
  if(!QUIET_FIELDS.includes(field))renderNav();
}
function logEntry(k,tx){ return {ts:new Date().toISOString(),k,tx}; }
function logT(t,k,tx){ t.log=t.log||[]; t.log.push(logEntry(k,tx)); if(t.log.length>80)t.log=t.log.slice(-80); }
const fmtD = d => d ? new Date(d+"T00:00").toLocaleDateString("es-AR",{day:"numeric",month:"numeric",year:"numeric"}) : "—";
function logChange(t,f,a,b){
  const lbl=k=>stMeta(k).label;
  if(f==='status') logT(t,b==='comp'?'done':'status',`Estado: ${lbl(a)} → ${lbl(b)}`);
  else if(f==='due'){ if(a&&b&&b>a) logT(t,'due+',`Vencimiento pospuesto: ${fmtD(a)} → ${fmtD(b)}`); else logT(t,'due',`Vencimiento: ${a?fmtD(a):'sin fecha'} → ${b?fmtD(b):'sin fecha'}`); }
  else if(f==='prio') logT(t,'urg',b==='alta'?'Marcada como urgente':'Se quitó la urgencia');
  else if(f==='resp') logT(t,'data',`Responsable: ${a||'sin asignar'} → ${b||'sin asignar'}`);
  else if(f==='area') logT(t,'data',`Área: ${a||'sin área'} → ${b||'sin área'}`);
  else if(f==='obj') logT(t,'data',`Objetivo: ${a||'ninguno'} → ${b||'ninguno'}`);
  else if(logProyChange(t,f,a,b)){}
else if(f==='recur') logT(t,'data',`Recurrencia: ${recurLabel(a)||'no se repite'} → ${recurLabel(b)||'no se repite'}`);
}
function addTask(){ const t={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:"",log:[logEntry("new","Tarea creada")],title:"Nueva tarea",status:"sin",due:"",area:"",resp:"",obj:"",url:"",file:null,detail:"",recur:"",subs:[]}; state.tasks.unshift(t); saveTaskNow(t.id); paintTasks(); openTask(t.id); setTimeout(()=>{ const i=$("#dwTitle"); if(i){ i.focus(); i.select(); } },240); }
function newTaskForObj(tag){ const t={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:"",log:[logEntry("new","Tarea creada")],title:"Nueva tarea",status:"sin",due:"",area:"",resp:"",obj:tag,url:"",file:null,detail:"",recur:"",subs:[]}; state.tasks.unshift(t); saveTaskNow(t.id); openModal(t.id); }

/* ---------- MODAL TAREA ---------- */
let modalId=null, drawerId=null;
const DW_IC={
  link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  del:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
};
const dwIc = k => `<svg viewBox="0 0 24 24">${DW_IC[k]}</svg>`;
function syncDock(){
  const dock=!!drawerId&&state.view==='tareas'&&state.taskView==='tabla'&&window.innerWidth>1100;
  document.body.classList.toggle('dock',dock);
  const sc=$("#drawerScrim"); if(sc) sc.classList.toggle('show',(!!drawerId&&!dock)||document.body.classList.contains('nav-open'));
}
function openModal(id){ openTask(id); }
function openTask(id){
  const t=taskById(id); if(!t)return;
  const same=drawerId===id; drawerId=id;
  renderDrawer(same);
  $("#drawer").classList.add("show"); syncDock();
  const code="#"+taskCode(t); if(location.hash!==code) history.replaceState(null,"",code);
  document.querySelectorAll('.trow').forEach(r=>r.classList.toggle('sel',r.dataset.id===id));
  const row=document.querySelector(`.trow[data-id="${id}"]`); if(row) row.scrollIntoView({block:'nearest'});
}
function closeTask(silent){
  drawerId=null; const d=$("#drawer"); if(d)d.classList.remove("show"); syncDock();
  if(location.hash) history.replaceState(null,"",location.pathname+location.search);
  document.querySelectorAll('.trow.sel').forEach(r=>r.classList.remove('sel'));
}
function checkHash(){
  const m=(location.hash||"").match(/^#T-?0*(\d+)$/i); if(!m)return;
  const t=state.tasks.find(x=>x.n===+m[1]); if(!t){ toast("No encontré la tarea "+location.hash.slice(1)); return; }
  if(drawerId===t.id)return;
  if(state.view!=='tareas'){ state.view='tareas'; if(!['tabla','kanban'].includes(state.taskView))state.taskView='tabla'; render(); }
  openTask(t.id);
}
function addDays(d,n){ const x=new Date(d+"T00:00"); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); }
const EV_CLS={status:'status',done:'done','due+':'duep',urg:'urg',sub:'done'};
function renderDrawer(keepScroll){
  const t=taskById(drawerId), el=$("#drawer"); if(!el)return; if(!t){ closeTask(); return; }
  const oldBody=el.querySelector('.dw-body'), sc=keepScroll&&oldBody?oldBody.scrollTop:0;
  const st=stMeta(t.status), op=isOpen(t), code=taskCode(t);
  const ci=t.status==='sin'?0:t.status==='proc'?1:t.status==='comp'?2:-1;
  const steps=[['sin','Sin iniciar'],['proc','En proceso'],['comp','Completada']];
  // chips
  const chips=[`<span class="dchip ${st.cls}">${st.label}</span>`];
  if(isUrg(t)&&op) chips.push('<span class="dchip urg">⚑ Urgente</span>');
  if(op&&t.due){ const n=daysUntil(t.due);
    chips.push(n<0?`<span class="dchip red">Vencida hace ${-n} día${n===-1?'':'s'} · ${fmt(t.due)}</span>`:n===0?'<span class="dchip org">Vence hoy</span>':n<=7?`<span class="dchip org">Vence en ${n} día${n===1?'':'s'}</span>`:`<span class="dchip gray">Vence el ${fmt(t.due)}</span>`); }
  else if(op) chips.push('<span class="dchip gray">Sin fecha</span>');
  const dueMoves=(t.log||[]).filter(e=>e.k==='due+').length, replan=postponed(t);
  if(op&&dueMoves+replan>0) chips.push(`<span class="dchip org" title="${dueMoves} vez/veces se movió el vencimiento hacia adelante · ${replan} día(s) planificada en un bloque sin terminarse">⟲ Pospuesta ${dueMoves+replan} ${dueMoves+replan===1?'vez':'veces'}</span>`);
  // acciones rápidas
  let quick='';
  if(op){
    const n=t.due?daysUntil(t.due):null, pb=planBlock(t.id), plannedToday=pb&&pb.fecha===today();
    const note=n!==null&&n<0?'la tarea está vencida':n===0?'vence hoy':'';
    quick=`<div class="dsec"><h4>Acciones rápidas${note?` <small>${note}</small>`:''}</h4><div class="dquick">
      <button class="dq" data-dw="q" data-q="1" title="Si está vencida, cuenta desde hoy">+1 día</button><button class="dq" data-dw="q" data-q="7">+1 semana</button><button class="dq" data-dw="q" data-q="pick">Elegir fecha…</button>
      ${plannedToday?'':`<button class="dq" data-dw="q" data-q="plan">＋ Sumar al plan de hoy</button>`}
      <button class="dq ${isUrg(t)?'red':''}" data-dw="q" data-q="urg">⚑ ${isUrg(t)?'Quitar urgente':'Marcar urgente'}</button></div></div>`;
  }
  // datos
  const pb=planBlock(t.id);
  const planTxt=pb?`${pb.fecha===today()?'Hoy':fmt(pb.fecha)} · ${esc(pb.nombre&&pb.nombre!==LOOSE?pb.nombre:'Sin bloque')}${pb.inicio?' '+esc(pb.inicio):''}`:'';
  const selDv=(f,opts,val,empty)=>`<select class="dv ${val?'':'empty'}" data-df="${f}">${opts}</select>`;
  const over=op&&t.due&&t.due<today();
  const datos=`<div class="dsec"><h4>Datos <small>clic en un campo para editarlo</small></h4><div class="dgrid">
    <div class="df"><label>Área</label>${selDv('area',optionList(state.areas,t.area,'— sin área —'),t.area)}</div>
    <div class="df"><label>Responsable</label>${selDv('resp',optionList(state.responsables,t.resp,'— sin asignar —'),t.resp)}</div>
    <div class="df"><label>Vencimiento</label><input type="date" id="dwDue" class="dv ${t.due?'':'empty'} ${over?'red':''}" data-df="due" value="${esc(t.due||'')}"></div>
    <div class="df"><label>Prioridad</label><select class="dv ${isUrg(t)?'red':'empty'}" data-df="prio"><option value="">Normal</option><option value="alta" ${isUrg(t)?'selected':''}>⚑ Urgente</option></select></div>
    <div class="df"><label>Objetivo</label>${selDv('obj',`<option value="">— ninguno —</option>${state.objetivos.map(o=>`<option value="${esc(o.tag)}" ${o.tag===t.obj?'selected':''}>${esc(o.tag)} · ${esc(o.name)}</option>`).join("")}`,t.obj)}</div>
    ${proyDrawerFields(t)}
<div class="df"><label>Recurrencia</label>${selDv('recur',RECUR.map(r=>`<option value="${r[0]}" ${r[0]===(t.recur||'')?'selected':''}>${r[1]}</option>`).join(""),t.recur)}</div>
    <div class="df"><label>Creada</label><div class="dv-static">${t.created?fmtD(t.created):'—'}</div></div>
    <div class="df"><label>Planificada</label><div class="dv-static ${planTxt?'':'empty'}">${planTxt||'Sin planificar'}</div></div>
  </div></div>`;
  // subtareas
  const dn=t.subs.filter(x=>x.d).length;
  const respOpts=r=>`<option value="">Asignar</option>${state.responsables.map(n=>`<option value="${esc(n)}" ${n===r?'selected':''}>${esc(n)}</option>`).join("")}`;
  const subs=`<div class="dsec"><h4>Subtareas <small>${t.subs.length?`${dn} de ${t.subs.length} listas · ${Math.round(dn/t.subs.length*100)}%`:''}</small></h4>
    ${t.subs.length?`<div class="dpbar"><b style="width:${dn/t.subs.length*100}%"></b></div>`:''}
    ${t.subs.map((x,i)=>`<div class="dsub ${x.d?'done':''}"><input type="checkbox" ${x.d?'checked':''} data-sub="chk" data-i="${i}" aria-label="Completar subtarea"><input class="dsx" value="${esc(x.t)}" data-sub="txt" data-i="${i}"><select class="dsr ${x.r?'set':''}" data-sub="resp" data-i="${i}" title="Responsable de la subtarea">${respOpts(x.r)}</select><button class="dsdel" data-sub="del" data-i="${i}" title="Borrar subtarea">✕</button></div>`).join("")}
    <div class="dsadd"><span>＋</span><input id="dwNewSub" placeholder="Agregar subtarea y Enter…"></div></div>`;
  // detalle
  const detail=`<div class="dsec"><h4>Detalle</h4><textarea class="ddetail" id="dwDetail" placeholder="Notas, contexto, pasos…">${esc(t.detail)}</textarea></div>`;
  // adjuntos
  const ext=n=>((n||"").split(".").pop()||"").slice(0,4).toUpperCase();
  const files=`<div class="dsec"><h4>Adjuntos y enlaces</h4><div class="dfiles">
    ${(t.files||[]).map((f,i)=>`<span class="dfile"><span class="ext">${esc(ext(f.name))}</span><button data-dw="fopen" data-i="${i}" title="Abrir">${esc(f.name)}</button><button class="x" data-dw="fdel" data-i="${i}" title="Quitar">✕</button></span>`).join("")}
    ${t.url?`<span class="dfile">🔗 <a href="${esc(t.url)}" target="_blank" rel="noopener" title="${esc(t.url)}">${esc(t.url.replace(/^https?:\/\//,'').slice(0,40))}</a><button class="x" data-dw="udel" title="Quitar enlace">✕</button></span>`:''}
    <label class="dfile add">＋ Subir archivo<input type="file" id="dwFile" style="display:none" accept=".pdf,.xlsx,.xls,.doc,.docx,image/*"></label><span id="dwFileBusy" class="dsave busy" style="display:none">Subiendo…</span>
  </div>${t.url?'':`<input class="inp durl" id="dwUrl" type="url" placeholder="Pegá un enlace (Notion, Drive, Odoo…) y Enter">`}</div>`;
  // historial
  const log=[...(t.log||[])].sort((a,b)=>(b.ts||'').localeCompare(a.ts||''));
  const shown=state.dwLogAll?log:log.slice(0,6);
  const hasNew=log.some(e=>e.k==='new');
  const acts=`<div class="dsec"><h4>Actividad <small>${log.length?log.length+' cambio'+(log.length===1?'':'s'):''}</small></h4><div class="dtl">
    ${shown.map(e=>`<div class="dev ${EV_CLS[e.k]||''}">${esc(e.tx)}<small>${e.ts?fmt(e.ts.slice(0,10)):''}</small></div>`).join("")}
    ${!hasNew&&(state.dwLogAll||log.length<=6)?`<div class="dev">Tarea creada<small>${t.created?fmt(t.created):''}</small></div>`:''}
    ${!log.length?'<div class="dev" style="color:var(--tx-faint)">Desde ahora se registran los cambios de estado, fechas, responsables y subtareas.</div>':''}
  </div>${log.length>6?`<button class="dmore" data-dw="logall">${state.dwLogAll?'Ver menos':'Ver todo el historial ('+log.length+')'}</button>`:''}</div>`;
  const next=t.status==='sin'?['proc','Comenzar tarea','Pasar a En proceso']:t.status==='proc'?['comp','Marcar completada','Pasar a Completada']:['sin','Reabrir','Volver a Sin iniciar'];
  el.innerHTML=`<div class="dw-h"><div class="dw-top"><span class="dw-code">${code}${t.area?' · '+esc(t.area):''}</span><span class="dw-ic">
      <button data-dw="link" title="Copiar enlace a esta tarea">${dwIc('link')}</button><button data-dw="dup" title="Duplicar">${dwIc('dup')}</button><button class="danger" data-dw="del" title="Eliminar">${dwIc('del')}</button><button data-dw="close" title="Cerrar (Esc)">${dwIc('x')}</button></span></div>
    <textarea class="dw-title" id="dwTitle" rows="1" placeholder="Título de la tarea">${esc(t.title)}</textarea>
    <div class="dw-chips">${chips.join("")}</div></div>
    <div class="dw-steps"><div class="ln"><b style="width:${Math.max(0,ci)*50}%"></b></div>${steps.map(([k,l],i)=>`<button class="dstep ${ci>i?'done':''} ${ci===i?'cur':''}" data-dw="status" data-v="${k}" title="Pasar a ${l}"><span class="c">${ci>i?'✓':i+1}</span>${l}</button>`).join("")}</div>
    <div class="dw-body">${quick}${datos}${subs}${detail}${files}${acts}</div>
    <div class="dw-f"><span class="dsave ${savingN>0?'busy':''}" id="dwSave">${savingN>0?'Guardando…':'Guardado'}</span><span class="dkeys" title="↑ ↓ cambian de tarea · Esc cierra · U marca urgente"><kbd>↑</kbd><kbd>↓</kbd> <kbd>Esc</kbd></span><span class="grow"></span>
      ${op?'<button class="btn-ghost btn-sm" data-dw="discard">Descartar</button>':''}<button class="btn-primary btn-sm" data-dw="status" data-v="${next[0]}" title="${next[2]}">${next[1]}</button></div>`;
  const body=el.querySelector('.dw-body'); if(sc)body.scrollTop=sc;
  wireDrawer(t); wireProyDrawer(t);
}
function wireDrawer(t){
  const id=t.id, el=$("#drawer"), set=(f,v)=>setField(id,f,v);
  const title=$("#dwTitle"); const fit=()=>{ title.style.height="auto"; title.style.height=title.scrollHeight+"px"; };
  fit(); title.oninput=()=>{ set("title",title.value.replace(/\n/g," ")); fit(); };
  title.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); title.blur(); } };
  $("#dwDetail").oninput=e=>set("detail",e.target.value);
  const u=$("#dwUrl"); if(u) u.onchange=e=>{ const v=e.target.value.trim(); if(!v)return; set("url",/^https?:\/\//i.test(v)?v:"https://"+v); logT(t,'data','Enlace agregado'); renderDrawer(true); };
  el.querySelectorAll("[data-df]").forEach(x=>x.onchange=()=>set(x.dataset.df,x.value));
  el.querySelectorAll("[data-dw]").forEach(x=>x.onclick=async ev=>{
    const k=x.dataset.dw;
    if(k==='close') closeTask();
    else if(k==='status') set("status",x.dataset.v);
    else if(k==='discard') set("status","desc");
    else if(k==='udel'){ set("url",""); logT(t,'data','Enlace quitado'); renderDrawer(true); }
    else if(k==='logall'){ state.dwLogAll=!state.dwLogAll; renderDrawer(true); }
    else if(k==='link'){ const url=location.origin+location.pathname+"#"+taskCode(t); try{ await navigator.clipboard.writeText(url); toast("Enlace copiado: "+taskCode(t)); }catch(e){ prompt("Copiá el enlace:",url); } }
    else if(k==='dup'){ const nt={...JSON.parse(JSON.stringify(t)),id:crypto.randomUUID(),n:state.seq++,created:today(),title:t.title+" (copia)",status:"sin",subs:t.subs.map(x=>({t:x.t,d:false,r:x.r||""})),files:[],log:[logEntry("new","Duplicada de "+taskCode(t))]};
      state.tasks.unshift(nt); saveTaskNow(nt.id); refreshTasks(); openTask(nt.id); toast("Tarea duplicada: "+taskCode(nt)); }
    else if(k==='del'){ if(!confirm(`¿Eliminar ${taskCode(t)} “${t.title}”? No se puede deshacer.`))return;
      const ord=state._order||[], i=ord.indexOf(id); state.tasks=state.tasks.filter(x=>x.id!==id); deleteTaskDb(id); closeTask(); refreshTasks(); renderNav(); toast("Tarea eliminada"); }
    else if(k==='q'){ const q=x.dataset.q;
      if(q==='1'||q==='7'){ const base=t.due&&t.due>=today()?t.due:today(); set("due",addDays(base,+q)); }
      else if(q==='pick'){ const d=$("#dwDue"); if(d){ d.focus(); try{ d.showPicker(); }catch(e){} } }
      else if(q==='plan'){ if(assignToDay(id,today())){ logT(t,'data','Sumada al plan de hoy'); scheduleSaveTask(id); toast("Sumada al plan de hoy"); } else toast("Ya estaba en el plan de hoy"); renderDrawer(true); refreshTasks(); }
      else if(q==='urg') set("prio",isUrg(t)?"":"alta"); }
    else if(k==='fopen'){ const f=t.files[+x.dataset.i]; if(f&&f.path)openFile(f.path); }
    else if(k==='fdel'){ const i=+x.dataset.i, f=t.files[i]; if(!f||!confirm(`¿Quitar “${f.name}”?`))return; if(f.path)await removeStorage(f.path); t.files.splice(i,1); logT(t,'data','Adjunto quitado: '+f.name); scheduleSaveTask(id); renderDrawer(true); refreshTasks(); }
  });
  el.querySelectorAll("[data-sub]").forEach(x=>{
    const i=+x.dataset.i, kind=x.dataset.sub;
    if(kind==="chk") x.onchange=()=>{ const sb_=t.subs[i]; sb_.d=!sb_.d; if(sb_.d)logT(t,'sub','Subtarea completada: '+sb_.t); scheduleSaveTask(id); renderDrawer(true); refreshTasks(); };
    if(kind==="txt") x.oninput=()=>{ t.subs[i].t=x.value; scheduleSaveTask(id); };
    if(kind==="resp") x.onchange=()=>{ const sb_=t.subs[i], prev=sb_.r; sb_.r=x.value; logT(t,'data',`Subtarea “${sb_.t}”: responsable ${prev||'sin asignar'} → ${x.value||'sin asignar'}`); scheduleSaveTask(id); renderDrawer(true); refreshTasks(); };
    if(kind==="del") x.onclick=()=>{ t.subs.splice(i,1); scheduleSaveTask(id); renderDrawer(true); refreshTasks(); };
  });
  $("#dwNewSub").onkeydown=e=>{ if(e.key==='Enter'){ const v=e.target.value.trim(); if(!v)return; t.subs.push({t:v,d:false,r:""}); logT(t,'data','Subtarea agregada: '+v); scheduleSaveTask(id); renderDrawer(true); refreshTasks(); setTimeout(()=>{ const n=$("#dwNewSub"); if(n)n.focus(); },10); } };
  $("#dwFile").onchange=async e=>{ const f=e.target.files[0]; if(!f)return; const busy=$("#dwFileBusy"); if(busy)busy.style.display="inline-flex"; const up=await uploadFile(f); if(busy)busy.style.display="none"; if(up){ t.files=t.files||[]; t.files.push(up); logT(t,'data','Adjunto agregado: '+up.name); scheduleSaveTask(id); renderDrawer(true); refreshTasks(); } };
}
function exportTasksXlsx(){
  const list=visibleTable(filtered()).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||a.n-b.n);
  if(!list.length){ toast("No hay tareas para exportar con estos filtros."); return; }
  const xe=v=>(v==null?"":String(v)).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const cell=(v,st)=>`<Cell${st?` ss:StyleID="${st}"`:''}><Data ss:Type="String">${xe(v)}</Data></Cell>`;
  const head=["Código","Tarea","Estado","Prioridad","Vence","Área","Responsable","Subtareas","Pospuesta","Creada"];
  const rows=list.map(t=>`<Row>${[taskCode(t),t.title,stMeta(t.status).label,isUrg(t)?"Urgente":"Normal",t.due?fmtD(t.due):"",t.area,t.resp,t.subs.length?t.subs.filter(x=>x.d).length+"/"+t.subs.length:"",postCount(t)||"",t.created?fmtD(t.created):""].map(v=>cell(v)).join("")}</Row>`).join("");
  const xml=`<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0F6E6A" ss:Pattern="Solid"/></Style></Styles><Worksheet ss:Name="Tareas"><Table><Column ss:Width="70"/><Column ss:Width="340"/><Column ss:Width="90"/><Column ss:Width="70"/><Column ss:Width="80"/><Column ss:Width="110"/><Column ss:Width="110"/><Column ss:Width="70"/><Column ss:Width="70"/><Column ss:Width="80"/><Row>${head.map(h=>cell(h,"h")).join("")}</Row>${rows}</Table></Worksheet></Workbook>`;
  dlBlob(xml,"application/vnd.ms-excel","Tareas_"+today()+".xls"); toast("Excel descargado ("+list.length+" tareas).");
}
function closeModal(){ $("#overlay").classList.remove("show"); modalId=null; if(state.view==='tareas')paintTasks(); else render(); }

/* ============================================================
   OBJETIVOS
   ============================================================ */
/* objAvance: ver OBJETIVOS (acciones por mes) al final */
function objStatusBadge(s){ const m=OBJ_STATUS.find(x=>x[0]===s)||OBJ_STATUS[0]; return `<span style="display:inline-flex;align-items:center;gap:6px;background:${m[2]};color:${m[1]};border-radius:20px;padding:3px 10px;font-size:.92em;font-weight:600"><span style="width:7px;height:7px;border-radius:50%;background:currentColor"></span>${s}</span>`; }
function avanceColor(p){ return p>=75?"#1D9E75":(p>=40?"#BA7517":(p>0?"#D85A30":"#b4b2a9")); }
function avanceRing(p){
  const r=18, C=2*Math.PI*r, off=C*(1-Math.max(0,Math.min(100,p))/100), col=avanceColor(p);
  return `<div class="aring" title="${p}% de avance">
    <svg viewBox="0 0 44 44" width="44" height="44" role="img" aria-label="Avance ${p}%">
      <circle class="ar-bg" cx="22" cy="22" r="${r}" fill="none" stroke-width="4"></circle>
      <circle class="ar-fg" cx="22" cy="22" r="${r}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"
        stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" data-off="${off.toFixed(1)}" transform="rotate(-90 22 22)"></circle>
    </svg>
    <span class="ar-num" style="color:${col}"><b data-count="${p}">0</b><i>%</i></span>
  </div>`;
}

function indicatorsSection(o){
  const rows=o.indicators.map((ind,i)=>`<tr>
    <td><input value="${esc(ind.name)}" data-act="ind" data-i="${i}" data-f="name" placeholder="Nombre del indicador"></td>
    <td><input value="${esc(ind.unit)}" data-act="ind" data-i="${i}" data-f="unit" placeholder="$, %, u…" style="text-align:center"></td>
    <td><input value="${esc(ind.base)}" data-act="ind" data-i="${i}" data-f="base" placeholder="—" style="text-align:center"></td>
    <td><input value="${esc(ind.target)}" data-act="ind" data-i="${i}" data-f="target" placeholder="—" style="text-align:center"></td>
    <td><input value="${esc(ind.current)}" data-act="ind" data-i="${i}" data-f="current" placeholder="—" style="text-align:center"></td>
    <td class="del-c"><button class="row-del" data-act="delInd" data-i="${i}">🗑</button></td></tr>`).join("");
  return `<div class="scard"><h3>Indicadores y resultados</h3>
    <table class="mini-grid"><thead><tr><th>Indicador</th><th>Unidad</th><th>Línea base</th><th>Meta</th><th>Resultado actual</th><th></th></tr></thead>
    <tbody>${rows||'<tr><td colspan="6" style="padding:10px;color:var(--tx-faint);text-align:center;border:1px solid var(--line)">Sin indicadores todavía.</td></tr>'}</tbody></table>
    <button class="btn-ghost add-row" data-act="addInd">＋ Agregar indicador</button></div>`;
}
function planSection(o){
  const heads=MONTHS.map(m=>`<th class="${m===CUR?'cur':''}">${shortM(m)}</th>`).join("");
  const rows=o.plan.map((a,i)=>{
    const cells=MONTHS.map(m=>{ const v=a.months[m]||""; const st=PLAN_STATES[v]; return `<td class="mcell ${m===CUR?'cur':''}" style="background:${st.bg}" title="${shortM(m)} · ${planTitle(v)}" data-act="cycle" data-i="${i}" data-m="${m}">${st.mk}</td>`; }).join("");
    return `<tr><td class="plan-name"><input value="${esc(a.name)}" data-act="planName" data-i="${i}" placeholder="Acción o etapa"></td><td class="plan-resp"><select data-act="planResp" data-i="${i}">${optionList(state.responsables,a.resp,"—")}</select></td>${cells}<td class="del-c"><button class="row-del" data-act="delPlan" data-i="${i}">🗑</button></td></tr>`;
  }).join("");
  return `<div class="scard"><h3>Plan de acción <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--tx-faint)">— clic en cada celda: pendiente → en proceso → cumplido</span></h3>
    <div style="overflow-x:auto"><table class="plan-grid"><thead><tr><th class="plan-name">Acción / etapa</th><th class="plan-resp">Resp.</th>${heads}<th></th></tr></thead>
    <tbody>${rows||'<tr><td colspan="'+(MONTHS.length+3)+'" style="padding:10px;color:var(--tx-faint);text-align:center">Sin acciones todavía.</td></tr>'}</tbody></table></div>
    <div class="legend"><span><i style="background:#fde9c8"></i>Pendiente</span><span><i style="background:#cfe0fb"></i>En proceso</span><span><i style="background:#c7ebd3"></i>Cumplido</span><span><i style="background:transparent"></i>No programado</span></div>
    <button class="btn-ghost add-row" data-act="addPlan">＋ Agregar acción</button></div>`;
}
function linkedTasksSection(o){
  const linked=state.tasks.filter(t=>t.obj===o.tag);
  const rows=linked.map(t=>{ const st=stMeta(t.status); return `<div class="lt-row"><button class="lt-title" data-act="open" data-id="${t.id}">${esc(t.title)}</button><span class="status-pill ${st.cls}" style="cursor:default">${st.label}</span></div>`; }).join("");
  return `<div class="scard"><h3>Tareas vinculadas <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--tx-faint)">— ${linked.length} con la etiqueta ${esc(o.tag)}</span></h3>
    ${rows||'<p style="color:var(--tx-faint);font-size:.86em;margin:0 0 10px">Todavía no hay tareas con esta etiqueta.</p>'}
    <button class="btn-ghost add-row" data-act="newTaskObj" data-id="${o.tag}">＋ Nueva tarea para este objetivo</button></div>`;
}
function reviewFormData(o,ym){
  const ex=o.reviews.find(r=>r.month===ym); if(ex)return ex;
  const linked=state.tasks.filter(t=>t.obj===o.tag);
  return { month:ym, estado:o.status||"En curso", logros:linked.filter(t=>t.status==='comp').map(t=>'• '+t.title).join("\n"), problemas:"", ejecucion:linked.filter(t=>t.status==='proc').map(t=>'• '+t.title).join("\n"), proximo:"", fecha:"", respProximo:"", decisiones:"", hechaPor:"" };
}
function reviewSection(o){
  const ym=state.objReviewMonth||CUR; const d=reviewFormData(o,ym); const saved=state.justSavedReview===ym;
  const monthOpts=MONTHS.map(m=>`<option value="${m}" ${m===ym?'selected':''}>${monthLabel(m)}${o.reviews.find(r=>r.month===m)?'  ✓':''}</option>`).join("");
  const hist=[...o.reviews].sort((a,b)=>a.month<b.month?1:-1).map(r=>`<div class="hist-row ${r.month===ym?'active':''}" data-act="loadRev" data-m="${r.month}"><b>${monthLabel(r.month)}</b><span class="hsnip">${esc(r.decisiones||r.proximo||r.logros||'—')}</span><button class="row-del" data-act="delRev" data-m="${r.month}">🗑</button></div>`).join("");
  return `<div class="scard"><h3>Revisión por la dirección</h3>
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px"><label style="font-size:.8em;color:var(--tx-dim);font-weight:600">Mes</label><select class="inp" style="min-width:190px" data-act="revMonth">${monthOpts}</select></div>
    <div class="m-field" style="margin-bottom:12px"><label>Estado actual</label><select id="rv_estado" class="inp" style="width:100%">${OBJ_STATUS.map(s=>`<option ${s[0]===d.estado?'selected':''}>${s[0]}</option>`).join("")}</select></div>
    <div class="m-field" style="margin-bottom:12px"><label>✅ Logros y avances confirmados</label><textarea id="rv_logros" class="m-detail" placeholder="Describir qué fue completado y está funcionando correctamente">${esc(d.logros)}</textarea></div>
    <div class="m-field" style="margin-bottom:12px"><label>⚠️ Problemas y desvíos detectados</label><textarea id="rv_problemas" class="m-detail" placeholder="Describir obstáculos, retrasos o resultados que difieren del plan">${esc(d.problemas)}</textarea></div>
    <div class="m-field" style="margin-bottom:12px"><label>🔄 En ejecución actualmente</label><textarea id="rv_ejecucion" class="m-detail" placeholder="Describir las acciones que están en curso en este momento">${esc(d.ejecucion)}</textarea></div>
    <div class="m-field" style="margin-bottom:12px"><label>▶️ Próximo paso concreto</label><textarea id="rv_proximo" class="m-detail" style="min-height:54px" placeholder="Definir la siguiente acción puntual">${esc(d.proximo)}</textarea></div>
    <div class="m-grid" style="margin-bottom:12px"><div class="m-field"><label>Fecha compromiso</label><input id="rv_fecha" type="date" class="inp" style="width:100%" value="${esc(d.fecha)}"></div><div class="m-field"><label>Responsable del próximo paso</label><select id="rv_respProximo" class="inp" style="width:100%">${optionList(state.responsables,d.respProximo,"— Sin asignar —")}</select></div></div>
    <div class="m-field" style="margin-bottom:12px"><label>📌 Decisiones tomadas</label><textarea id="rv_decisiones" class="m-detail" placeholder="Decisiones acordadas en la revisión">${esc(d.decisiones)}</textarea></div>
    <div class="m-field" style="margin-bottom:14px"><label>Hecha por</label><select id="rv_hechaPor" class="inp" style="width:100%">${optionList(state.responsables,d.hechaPor,"— Sin asignar —")}</select></div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn-primary" data-act="saveRev">Guardar revisión</button><button class="btn-ghost" data-act="taskFromNext">＋ Crear tarea del próximo paso</button>${saved?'<span style="color:var(--st-comp);font-size:.86em;font-weight:600">Guardada ✓</span>':''}</div>
    ${o.reviews.length?`<h4 style="font-size:.74em;text-transform:uppercase;letter-spacing:.5px;color:var(--tx-dim);margin:18px 0 10px">Historial de revisiones (${o.reviews.length})</h4>${hist}`:''}
  </div>`;
}

/* ============================================================
   SECCIONES OPERATIVAS (Administración, Calidad, …)
   ============================================================ */
function sectionShortcuts(secId){
  const items=state.shortcuts.map((s,gi)=>({s,gi})).filter(x=>(x.s.section||"dashboard")===secId);
  const strip = items.length
    ? `<div class="shortcuts" style="margin-bottom:10px">${items.map(({s})=>`<a class="sc-btn" href="${esc(s.url||'#')}" target="_blank"><span class="ic">${esc(s.ic)}</span>${esc(s.label)}</a>`).join("")}</div>`
    : `<p style="color:var(--tx-faint);font-size:.82em;margin:0 0 10px">Sin accesos directos en esta sección todavía.</p>`;
  const toggle=`<button class="btn-ghost ${state.secScEdit?'on':''}" style="font-size:.78em;padding:4px 10px" data-act="secScEdit">${state.secScEdit?'✓ Listo':'✎ Administrar accesos'}</button>`;
  let editor="";
  if(state.secScEdit){
    const rows=items.map(({s,gi})=>`<div class="sc-edit"><input class="inp" style="width:46px;text-align:center" value="${esc(s.ic)}" data-act="scF" data-i="${gi}" data-f="ic"><input class="inp" style="flex:0 0 150px" value="${esc(s.label)}" data-act="scF" data-i="${gi}" data-f="label" placeholder="Nombre"><input class="inp" style="flex:1;min-width:120px" value="${esc(s.url)}" data-act="scF" data-i="${gi}" data-f="url" placeholder="https://…"><button class="row-del" data-act="scDel" data-i="${gi}">🗑</button></div>`).join("");
    editor=`<div class="scard" style="margin:0 0 14px;padding:13px 15px">${rows||'<p style="color:var(--tx-faint);font-size:.84em;margin:0 0 8px">Sin accesos. Agregá el primero.</p>'}<button class="btn-ghost add-row" data-act="scAddSec" data-id="${secId}">＋ Agregar acceso a esta sección</button></div>`;
  }
  return `<div style="display:flex;align-items:flex-start;gap:10px;margin-bottom:14px"><div style="flex:1">${strip}${editor}</div>${toggle}</div>`;
}
function sectionView(secId){
  const tab=state.secTab;
  const repoTab = REPO_SECTIONS.includes(secId) ? `<button class="${tab==='repo'?'on':''}" data-act="secTab" data-id="repo">📁 Repositorio</button>` : '';
  const sgcTab = secId==='calidad' ? `<button class="${tab==='sgc'?'on':''}" data-act="secTab" data-id="sgc">✦ Sistema de Calidad</button>` : '';
  const cierTab = secId==='admin' ? `<button class="${tab==='cierres'?'on':''}" data-act="secTab" data-id="cierres">$ Cierres contables</button>` : '';
  const finTab = secId==='admin' ? `<button class="${tab==='fin'?'on':''}" data-act="secTab" data-id="fin">💰 Planificación Financiera</button>` : '';
  const tabs=`<div class="seg"><button class="${tab==='tareas'?'on':''}" data-act="secTab" data-id="tareas">☑ Tareas del área</button><button class="${tab==='venc'?'on':''}" data-act="secTab" data-id="venc">⏰ Vencimientos</button><button class="${tab==='reu'?'on':''}" data-act="secTab" data-id="reu">🗓 Reuniones</button>${repoTab}${sgcTab}${cierTab}${finTab}</div>`;
  let body;
  if(tab==='venc') body=sectionVenc(secId);
  else if(tab==='reu') body=sectionReuniones(secId);
  else if(tab==='repo' && REPO_SECTIONS.includes(secId)) body=sectionRepo(secId);
  else if(tab==='sgc' && secId==='calidad') body=sectionSGC();
  else if(tab==='cierres' && secId==='admin') body=sectionCierres();
  else if(tab==='fin' && secId==='admin') body=sectionFinanzas();
  else body=sectionTasks(secId);
  return `${sectionShortcuts(secId)}<div class="toolbar">${tabs}</div>${body}`;
}

/* ---------- Tareas del área ---------- */
function sectionTasks(secId){
  const areas=SECTION_AREAS[secId]||[];
  const allInArea=state.tasks.filter(t=>areas.includes(t.area));
  let list=allInArea;
  if(!state.showDone) list=list.filter(t=>t.status!=='comp'&&t.status!=='desc');
  list=[...list].sort((a,b)=>(a.due||'9999-99-99')<(b.due||'9999-99-99')?-1:1);
  const rows=list.map(t=>{ const st=stMeta(t.status); return `<tr>
    <td class="num">${t.n}</td>
    <td><button class="task-title" data-act="open" data-id="${t.id}">${isUrg(t)&&isOpen(t)?'<span style="color:var(--red)" title="Urgente">⚑</span> ':''}<span style="color:var(--tx-faint);font-size:.86em">${taskCode(t)}</span> ${esc(t.title)}</button></td>
    <td><select class="status-pill ${st.cls}" data-act="setF" data-id="${t.id}" data-f="status">${STATUSES.map(s=>`<option value="${s.key}" ${s.key===t.status?'selected':''}>${s.label}</option>`).join("")}</select></td>
    <td class="date ${dueClass(t.due)}">${fmt(t.due)}</td>
    <td><select class="cell-edit" data-act="setF" data-id="${t.id}" data-f="area">${optionList(state.areas,t.area,"—")}</select></td>
    <td><select class="cell-edit" data-act="setF" data-id="${t.id}" data-f="resp">${optionList(state.responsables,t.resp,"—")}</select></td>
    <td>${t.obj?`<span class="tag">${esc(t.obj)}</span>`:'<span style="color:var(--tx-faint)">—</span>'}</td></tr>`; }).join("");
  return `${statusCards(allInArea)}<div style="display:flex;gap:10px;margin-bottom:12px;align-items:center;flex-wrap:wrap">
      <span style="font-size:.82em;color:var(--tx-faint)">Áreas incluidas: ${areas.map(esc).join(' · ')}</span>
      <div style="flex:1"></div>
      <button class="btn-ghost ${state.showDone?'on':''}" data-act="toggleDone">${state.showDone?'Ocultar':'Ver'} completadas</button>
      <button class="btn-primary" data-act="addTaskSec" data-id="${secId}">＋ Nueva tarea</button>
    </div>
    <div class="table-wrap"><table class="tasks" style="min-width:780px"><thead><tr><th>N°</th><th>Tarea</th><th>Estado</th><th>Vence</th><th>Área</th><th>Responsable</th><th>Objetivo</th></tr></thead>
    <tbody>${rows||'<tr><td colspan="7"><div class="empty">No hay tareas en estas áreas. Creá una, o asigná una de estas áreas a tus tareas en Seguimiento.</div></td></tr>'}</tbody></table></div>`;
}
function addTaskForSection(secId){ const areas=SECTION_AREAS[secId]||[]; const t={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:"",log:[logEntry("new","Tarea creada")],title:"Nueva tarea",status:"sin",due:"",area:areas[0]||"",resp:"",obj:"",url:"",file:null,detail:"",recur:"",subs:[]}; state.tasks.unshift(t); saveTaskNow(t.id); render(); openModal(t.id); }

/* ---------- Vencimientos ---------- */
function nextVencDate(due,per){ const d=due?new Date(due+"T00:00"):new Date(); switch(per){ case 'mensual':d.setMonth(d.getMonth()+1);break; case 'bimestral':d.setMonth(d.getMonth()+2);break; case 'trimestral':d.setMonth(d.getMonth()+3);break; case 'cuatrimestral':d.setMonth(d.getMonth()+4);break; case 'semestral':d.setMonth(d.getMonth()+6);break; case 'anual':d.setFullYear(d.getFullYear()+1);break; default:return null; } return d.toISOString().slice(0,10); }
function addVenc(secId){ const v={id:crypto.randomUUID(),area:secId,concepto:"",tipo:"Impuesto",due:"",periodicidad:"mensual",resp:"",status:"pend",url:"",nota:""}; state.vencimientos.push(v); saveVencNow(v.id); render(); }
function toggleVenc(id){ const v=getVenc(id); if(!v)return;
  if(v.status!=='ok'){ v.status='ok';
    if(v.periodicidad&&v.periodicidad!=='unica'){ const nd=nextVencDate(v.due,v.periodicidad); if(nd){ const nv={id:crypto.randomUUID(),area:v.area,concepto:v.concepto,tipo:v.tipo,due:nd,periodicidad:v.periodicidad,resp:v.resp,status:'pend',url:v.url,nota:v.nota}; state.vencimientos.push(nv); saveVencNow(nv.id); toast("Próximo vencimiento generado: "+fmt(nd)); } }
  } else v.status='pend';
  scheduleSaveVenc(id); render();
}
function vencRow(v){
  const dueCls=v.status==='ok'?'':dueClass(v.due);
  const estado=v.status==='ok'
    ? `<button class="status-pill st-comp" data-act="vencToggle" data-id="${v.id}">Cumplido</button>`
    : `<button class="status-pill st-proc" data-act="vencToggle" data-id="${v.id}">Pendiente</button>`;
  return `<tr>
    <td><input class="cell-edit" style="min-width:160px" value="${esc(v.concepto)}" data-act="vencF" data-id="${v.id}" data-f="concepto" placeholder="Qué vence"></td>
    <td><select class="cell-edit" data-act="vencF" data-id="${v.id}" data-f="tipo">${VENC_TIPO.map(t=>`<option ${t===v.tipo?'selected':''}>${t}</option>`).join("")}</select></td>
    <td><input type="date" class="cell-edit ${dueCls}" value="${esc(v.due)}" data-act="vencF" data-id="${v.id}" data-f="due"></td>
    <td><select class="cell-edit" data-act="vencF" data-id="${v.id}" data-f="periodicidad">${PERIODICIDAD.map(p=>`<option value="${p[0]}" ${p[0]===v.periodicidad?'selected':''}>${p[1]}</option>`).join("")}</select></td>
    <td><select class="cell-edit" data-act="vencF" data-id="${v.id}" data-f="resp">${optionList(state.responsables,v.resp,"—")}</select></td>
    <td><input class="cell-edit" style="min-width:150px" value="${esc(v.nota)}" data-act="vencF" data-id="${v.id}" data-f="nota" placeholder="Nota / link"></td>
    <td style="text-align:center">${estado}</td>
    <td style="text-align:center;white-space:nowrap">${v.due&&v.status!=='ok'?`<a class="row-gcal" href="${esc(gcalLink({title:"Vence: "+(v.concepto||'—'),dstr:v.due,details:(v.tipo?v.tipo:'')+(v.nota?" · "+v.nota:'')}))}" target="_blank" rel="noopener" title="Agendar en Google Calendar">🗓</a> `:''}<button class="row-del" data-act="vencDel" data-id="${v.id}">🗑</button></td></tr>`;
}
function sectionVenc(secId){
  const all=state.vencimientos.filter(v=>v.area===secId);
  const f=state.vencFilter;
  let list=all.filter(v=>(!f.tipo||v.tipo===f.tipo)&&(!f.status||v.status===f.status));
  list=[...list].sort((a,b)=>{ const av=a.status==='ok'?1:0,bv=b.status==='ok'?1:0; if(av!==bv)return av-bv; return (a.due||'9999-99-99')<(b.due||'9999-99-99')?-1:1; });
  const t0=today(), in30=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
  const nVenc=all.filter(v=>v.status!=='ok'&&v.due&&v.due<t0).length;
  const nProx=all.filter(v=>v.status!=='ok'&&v.due&&v.due>=t0&&v.due<=in30).length;
  const chip=(txt,bg,fg)=>`<span style="background:${bg};color:${fg};border-radius:20px;padding:3px 11px;font-size:.84em;font-weight:600">${txt}</span>`;
  const rows=list.map(vencRow).join("");
  return `<div style="display:flex;gap:9px;align-items:center;margin-bottom:13px;flex-wrap:wrap">
      ${chip(nVenc+' vencidas','#fdecec','#c2353a')}${chip(nProx+' en 30 días','#fdf3e2','#b4760a')}${chip(all.length+' en total','var(--line-2)','var(--tx-dim)')}
      <div style="flex:1"></div>
      <select class="inp" data-act="vencFilter" data-id="tipo"><option value="">Todos los tipos</option>${VENC_TIPO.map(t=>`<option ${f.tipo===t?'selected':''}>${t}</option>`).join("")}</select>
      <select class="inp" data-act="vencFilter" data-id="status"><option value="">Todos</option><option value="pend" ${f.status==='pend'?'selected':''}>Pendientes</option><option value="ok" ${f.status==='ok'?'selected':''}>Cumplidos</option></select>
      <button class="btn-primary" data-act="vencAdd" data-id="${secId}">＋ Nuevo vencimiento</button>
    </div>
    <div class="table-wrap"><table class="tasks" style="min-width:920px"><thead><tr><th>Concepto</th><th>Tipo</th><th>Vence</th><th>Periodicidad</th><th>Responsable</th><th>Nota / link</th><th style="text-align:center">Estado</th><th></th></tr></thead>
    <tbody>${rows||'<tr><td colspan="8"><div class="empty">Sin vencimientos cargados. Agregá impuestos, contratos, licencias, seguros, certificaciones…</div></td></tr>'}</tbody></table></div>
    <p style="color:var(--tx-faint);font-size:.8em;margin-top:10px">Al marcar como <b>Cumplido</b> uno que se repite, se genera solo el próximo con la fecha corrida.</p>`;
}

/* ---------- Reuniones ---------- */
function addReunion(secId){ const r={id:crypto.randomUUID(),area:secId,fecha:today(),titulo:"",participantes:"",temas:"",decisiones:"",pend:"",compromisos:[],urls:[],archivos:[],proxima:""}; if(secId==="mesa"){ const f=foroById("mesa")||foros()[0]; if(f){ r.tipo=f.id; r.titulo=f.label; } } reuM(r); const n=minFromPrev(r); state.reuniones.unshift(r); saveReuNow(r.id); state.reuSel=r.id; render(); if(n)toast(`Orden del día: se cargaron ${n} tema${n===1?'':'s'} pendientes de la reunión anterior`); }
function readReuForm(r){ if(r&&r.area==='mesa')return readMesaForm(r); const g=id=>{const e=$("#"+id);return e?e.value:undefined;}; const map={reu_titulo:'titulo',reu_fecha:'fecha',reu_part:'participantes',reu_temas:'temas',reu_dec:'decisiones',reu_prox:'proxima'}; for(const[el,fld] of Object.entries(map)){ const v=g(el); if(v!==undefined)r[fld]=v; } }
function taskFromCompromiso(i){ const r=getReu(state.reuSel); if(!r)return; const c=r.compromisos[i]; if(!c||!c.t.trim()){toast("Escribí el compromiso primero");return;} if(r.area==='mesa'&&!(c.resp&&MY_NAMES.some(n=>c.resp.toLowerCase().includes(n)))){toast("Solo podés crear tareas de tus propios compromisos.");return;} if(c.taskId&&state.tasks.some(t=>t.id===c.taskId)){toast("Ya existe la tarea de este compromiso.");return;} const areas=SECTION_AREAS[r.area]||[]; const foro=r.area==='mesa'?(foroById(r.tipo)||{}).label:''; const t={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:"",log:[logEntry("new","Creada desde un compromiso de reunión")],title:c.t.trim(),status:"sin",due:c.due||"",area:areas[0]||"",resp:c.resp||"",obj:"",url:"",file:null,detail:"Compromiso de reunión: "+(r.titulo||fmt(r.fecha))+(foro?" ("+foro+")":""),recur:"",subs:[],cuad:""}; state.tasks.unshift(t); saveTaskNow(t.id); c.taskId=t.id; readReuForm(r); scheduleSaveReu(r.id); render(); toast("Tarea creada en Seguimiento"); }
function sectionReuniones(secId){
  if(state.reuSel) return reunionEditor(secId,getReu(state.reuSel));
  const list=state.reuniones.filter(r=>r.area===secId).sort((a,b)=>(a.fecha||'')<(b.fecha||'')?1:-1);
  const view=state.reuView||"lista";
  const toolbar=`<div class="toolbar"><div class="seg"><button class="${view==='lista'?'on':''}" data-act="reuView" data-id="lista">▤ Lista</button><button class="${view==='cards'?'on':''}" data-act="reuView" data-id="cards">▦ Tarjetas</button></div><div class="spacer"></div><button class="btn-primary" data-act="reuNew" data-id="${secId}">＋ Registrar reunión</button></div>`;
  if(!list.length) return `${toolbar}<div class="table-wrap"><div class="empty">Todavía no registraste reuniones en esta área.</div></div>`;
  if(view==='cards'){
    const cards=list.map(r=>{ const nC=r.compromisos.length,nD=r.compromisos.filter(c=>c.done).length;
      return `<button class="card" style="min-height:auto" data-act="reuOpen" data-id="${r.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:8px"><h4>${esc(r.titulo||'(sin título)')}</h4><span style="font-size:.82em;color:var(--tx-dim);white-space:nowrap">${r.fecha?fmt(r.fecha):'—'}</span></div>
        <div class="stat" style="margin-top:2px">${r.participantes?esc(r.participantes):'<span style="color:var(--tx-faint)">Sin participantes</span>'}</div>
        ${nC?`<div style="font-size:.82em;color:var(--tx-dim)">☑ ${nD}/${nC} compromisos</div>`:''}</button>`;
    }).join("");
    return `${toolbar}<div class="cards">${cards}</div>`;
  }
  const rows=list.map(r=>{ const nC=r.compromisos.length,nD=r.compromisos.filter(c=>c.done).length;
    return `<tr>
      <td class="date" style="white-space:nowrap">${r.fecha?fmt(r.fecha):'—'}</td>
      <td><button class="task-title" data-act="reuOpen" data-id="${r.id}">${esc(r.titulo||'(sin título)')}</button></td>
      <td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.participantes?esc(r.participantes):'<span style="color:var(--tx-faint)">—</span>'}</td>
      <td style="text-align:center">${nC?`${nD}/${nC}`:'<span style="color:var(--tx-faint)">—</span>'}</td>
      <td class="date" style="white-space:nowrap">${r.proxima?fmt(r.proxima):'<span style="color:var(--tx-faint)">—</span>'}</td></tr>`;
  }).join("");
  return `${toolbar}<div class="table-wrap"><table class="tasks" style="min-width:720px"><thead><tr><th>Fecha</th><th>Reunión</th><th>Participantes</th><th style="text-align:center">Compromisos</th><th>Próxima</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function reunionEditor(secId,r){
  if(!r){ state.reuSel=null; return sectionReuniones(secId); }
  return reuEditor(r,'reuBack','Volver a reuniones');
  const comps=r.compromisos.map((c,i)=>`<div class="sub ${c.done?'done':''}"><input type="checkbox" ${c.done?'checked':''} data-act="reuCompChk" data-i="${i}"><input class="sx" value="${esc(c.t)}" data-act="reuCompTxt" data-i="${i}"><button class="btn-ghost" style="padding:2px 8px;font-size:.76em" data-act="reuCompTask" data-i="${i}" title="Crear tarea en Seguimiento">${c.taskId?'✓ tarea':'＋ tarea'}</button><button class="del" data-act="reuCompDel" data-i="${i}" style="opacity:1">🗑</button></div>`).join("");
  return `<button class="btn-ghost" data-act="reuBack" style="margin-bottom:14px">← Volver a reuniones</button>
  <div class="scard">
    <div class="m-grid" style="grid-template-columns:1fr 170px">
      <div class="m-field"><label>Título / motivo</label><input id="reu_titulo" value="${esc(r.titulo)}" data-act="reuF" data-f="titulo" placeholder="Ej. Revisión semanal de operaciones"></div>
      <div class="m-field"><label>Fecha</label><input id="reu_fecha" type="date" value="${esc(r.fecha)}" data-act="reuF" data-f="fecha"></div>
    </div>
    <div class="m-field" style="margin-top:11px"><label>Participantes</label><input id="reu_part" value="${esc(r.participantes)}" data-act="reuF" data-f="participantes" placeholder="Nombres separados por coma"></div>
    <div class="m-field" style="margin-top:11px"><label>Temas tratados</label><textarea id="reu_temas" class="m-detail" data-act="reuF" data-f="temas" placeholder="Orden del día / lo conversado">${esc(r.temas)}</textarea></div>
    <div class="m-field" style="margin-top:11px"><label>Decisiones</label><textarea id="reu_dec" class="m-detail" data-act="reuF" data-f="decisiones" placeholder="Qué se decidió">${esc(r.decisiones)}</textarea></div>
    <div style="margin-top:14px"><div class="m-block-h"><span>Compromisos / acciones</span><span class="sub-prog">${r.compromisos.filter(c=>c.done).length}/${r.compromisos.length}</span></div>
      <div class="subs">${comps||'<p style="color:var(--tx-faint);font-size:.84em;margin:0">Sin compromisos. Agregá abajo.</p>'}</div>
      <div class="sub-add"><input id="reu_newcomp" placeholder="Agregar compromiso y Enter…" data-act="reuCompAdd" data-ev="keydown"></div>
      <p style="color:var(--tx-faint);font-size:.78em;margin:6px 0 0">“＋ tarea” crea una tarea en Seguimiento, en el área de esta sección.</p></div>
    <div style="margin-top:14px"><div class="m-block-h"><span>Referencias (links)</span></div>
      <div class="subs">${(r.urls||[]).map((u,i)=>`<div class="sub"><span style="font-size:.95em">🔗</span><a class="sx" href="${esc(u.url)}" target="_blank" style="color:var(--accent);text-decoration:underline;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.label||u.url)}</a><button class="del" data-act="reuUrlDel" data-i="${i}" style="opacity:1">🗑</button></div>`).join("")||'<p style="color:var(--tx-faint);font-size:.84em;margin:0">Sin links. Pegá uno abajo.</p>'}</div>
      <div class="sub-add"><input id="reu_newurl" placeholder="Pegá una URL y Enter (Drive, Notion, etc.)…" data-act="reuUrlAdd" data-ev="keydown"></div></div>
    <div style="margin-top:14px"><div class="m-block-h"><span>Adjuntos (acta, minuta, PDF…)</span></div>
      <div class="attach-row" style="flex-wrap:wrap">${(r.archivos||[]).map((f,i)=>`<span class="file-pill">📎 <button class="lnk" data-act="reuFileOpen" data-i="${i}" style="border:0;background:none;color:var(--accent);cursor:pointer;font:inherit;padding:0;text-decoration:underline">${esc(f.name)}</button> <button class="del" data-act="reuFileDel" data-i="${i}" style="opacity:1">✕</button></span>`).join("")}<label class="btn-ghost" style="cursor:pointer">＋ Subir archivo<input type="file" id="reu_file" data-act="reuFileUp" style="display:none" accept=".pdf,.xlsx,.xls,.doc,.docx,image/*"></label><span id="reu_busy" style="font-size:.8em;color:var(--tx-faint);display:none">Subiendo…</span></div></div>
    <div class="m-field" style="margin-top:14px;max-width:200px"><label>Próxima reunión</label><input id="reu_prox" type="date" value="${esc(r.proxima)}" data-act="reuF" data-f="proxima"></div>
    <div class="modal-foot" style="margin:16px -18px -16px;border-radius:0"><button class="link-danger" data-act="reuDel" data-id="${r.id}">Eliminar reunión</button><button class="btn-primary" data-act="reuBack">Listo</button></div>
  </div>`;
}

/* ---------- Agendar en Google (link prellenado, sin OAuth) ---------- */
function gcalPad(n){ return String(n).padStart(2,"0"); }
function gcalDate(dstr,timeStr){
  // dstr: 'YYYY-MM-DD'. timeStr opcional 'HH:MM'. Devuelve rango dates= para el link.
  if(!dstr) return "";
  const clean=dstr.replace(/-/g,"");
  if(timeStr && /^\d{1,2}:\d{2}$/.test(timeStr)){
    const [h,m]=timeStr.split(":").map(Number);
    const startD=new Date(dstr+"T00:00"); startD.setHours(h,m,0,0);
    const endD=new Date(startD.getTime()+60*60*1000);
    const f=x=>x.getFullYear()+gcalPad(x.getMonth()+1)+gcalPad(x.getDate())+"T"+gcalPad(x.getHours())+gcalPad(x.getMinutes())+"00";
    return f(startD)+"/"+f(endD);
  }
  // todo el día: la fecha de fin es el día siguiente (regla de Google)
  const d=new Date(dstr+"T00:00"); d.setDate(d.getDate()+1);
  const next=d.getFullYear()+gcalPad(d.getMonth()+1)+gcalPad(d.getDate());
  return clean+"/"+next;
}
function gcalLink({title,dstr,time,details,location}){
  const p=new URLSearchParams();
  p.set("action","TEMPLATE");
  p.set("text",title||"Evento");
  const dr=gcalDate(dstr,time); if(dr)p.set("dates",dr);
  if(details)p.set("details",details);
  if(location)p.set("location",location);
  return "https://calendar.google.com/calendar/render?"+p.toString();
}
function gcalBtn(opts,label){
  const href=gcalLink(opts);
  return `<a class="gcal-btn" href="${esc(href)}" target="_blank" rel="noopener" title="Abre Google Calendar con el evento prellenado"><span class="gcal-ic">🗓</span>${esc(label||"Agendar en Google")}</a>`;
}

/* ---------- Calendario (Google ICS, solo lectura vía proxy) ---------- */
const ICS_PROXY = "/api/ics-proxy";
function calToday(){ return new Date(today()+"T00:00"); }
function calCursorDate(){ return state.calCursor?new Date(state.calCursor+"T00:00"):calToday(); }
function ymd(d){ return d.toISOString().slice(0,10); }
function unfold(text){ return text.replace(/\r\n/g,"\n").replace(/\r/g,"\n").replace(/\n[ \t]/g,""); }
function icsUnescape(v){ return (v||"").replace(/\\n/gi,"\n").replace(/\\,/g,",").replace(/\\;/g,";").replace(/\\\\/g,"\\"); }
function parseIcsDate(val,params){
  // val: 20260708 o 20260708T140000Z o 20260708T140000
  const allDay=/^\d{8}$/.test(val);
  if(allDay){ const y=+val.slice(0,4),m=+val.slice(4,6)-1,d=+val.slice(6,8); return {date:new Date(y,m,d),allDay:true}; }
  const mt=val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
  if(!mt)return null;
  const [_,Y,Mo,D,H,Mi,S,Z]=mt;
  if(Z){ return {date:new Date(Date.UTC(+Y,+Mo-1,+D,+H,+Mi,+S)),allDay:false}; }
  return {date:new Date(+Y,+Mo-1,+D,+H,+Mi,+S),allDay:false}; // hora local (aprox, sin TZID estricto)
}
function parseIcs(text,calIdx){
  const out=[]; const lines=unfold(text).split("\n");
  let cur=null;
  for(const ln of lines){
    if(ln==="BEGIN:VEVENT"){ cur={}; continue; }
    if(ln==="END:VEVENT"){ if(cur&&cur.start){ out.push(finishEvent(cur,calIdx)); } cur=null; continue; }
    if(!cur)continue;
    const ci=ln.indexOf(":"); if(ci<0)continue;
    let key=ln.slice(0,ci), val=ln.slice(ci+1);
    const semi=key.indexOf(";"); let params={};
    if(semi>=0){ key.slice(semi+1).split(";").forEach(kv=>{ const [k,v]=kv.split("="); params[k]=v; }); key=key.slice(0,semi); }
    key=key.toUpperCase();
    if(key==="SUMMARY")cur.summary=icsUnescape(val);
    else if(key==="LOCATION")cur.location=icsUnescape(val);
    else if(key==="DTSTART")cur.start=parseIcsDate(val,params);
    else if(key==="DTEND")cur.end=parseIcsDate(val,params);
    else if(key==="RRULE")cur.rrule=val;
  }
  return out;
}
function finishEvent(cur,calIdx){
  return { title:cur.summary||"(sin título)", loc:cur.location||"", start:cur.start.date, end:cur.end?cur.end.date:cur.start.date, allDay:cur.start.allDay, rrule:cur.rrule||"", cal:calIdx };
}
// Expande recurrencias simples (DAILY/WEEKLY/MONTHLY, sin excepciones) dentro del rango visible.
function expandRecurring(ev,rangeStart,rangeEnd){
  if(!ev.rrule) return withinRange(ev,rangeStart,rangeEnd)?[ev]:[];
  const p={}; ev.rrule.split(";").forEach(kv=>{ const[k,v]=kv.split("="); p[k]=v; });
  const freq=p.FREQ; if(!["DAILY","WEEKLY","MONTHLY"].includes(freq)) return withinRange(ev,rangeStart,rangeEnd)?[ev]:[];
  const interval=Math.max(1,+(p.INTERVAL||1));
  const until=p.UNTIL?parseIcsDate(p.UNTIL.replace(/Z$/,"Z"),{})?.date:null;
  const count=p.COUNT?+p.COUNT:null;
  const dur=ev.end-ev.start;
  const out=[]; let d=new Date(ev.start); let n=0; let guard=0;
  while(guard++<800){
    if(d>rangeEnd)break;
    if(until&&d>until)break;
    if(count&&n>=count)break;
    if(d>=rangeStart && d<=rangeEnd){ out.push({...ev,start:new Date(d),end:new Date(d.getTime()+dur),rrule:""}); }
    n++;
    if(freq==="DAILY")d.setDate(d.getDate()+interval);
    else if(freq==="WEEKLY")d.setDate(d.getDate()+7*interval);
    else d.setMonth(d.getMonth()+interval);
  }
  return out;
}
function withinRange(ev,a,b){ return ev.end>=a && ev.start<=b; }
async function loadCalendar(force){
  if(!state.calUrls.length){ state.calEvents=[]; state.calLoaded=true; return; }
  if(state.calLoading)return;
  state.calLoading=true; state.calError=""; if(state.view==='calendario')paintCalendar();
  const all=[];
  try{
    for(let i=0;i<state.calUrls.length;i++){
      const u=state.calUrls[i]; if(!u.trim())continue;
      const res=await fetch(ICS_PROXY,{ method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({url:u.trim()}) });
      if(!res.ok){ let msg="Error "+res.status; try{ const j=await res.json(); if(j.error)msg=j.error; }catch{} throw new Error(msg); }
      const txt=await res.text();
      all.push(...parseIcs(txt,i));
    }
    state.calEvents=all; state.calLoaded=true;
  }catch(e){
    state.calError=String(e.message||e);
  }finally{
    state.calLoading=false; if(state.view==='calendario')paintCalendar();
  }
}
const CAL_COLORS=["#185FA5","#0F6E56","#993556","#BA7517","#534AB7"];
function calColor(i){ return CAL_COLORS[i%CAL_COLORS.length]; }
function hhmm(d){ return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }
const LAYERS=[
  {key:"bloques",     label:"Bloques del día", color:"#534AB7"},
  {key:"reuniones",   label:"Reuniones",       color:"#993556"},
  {key:"vencimientos",label:"Vencimientos",    color:"#BA7517"},
  {key:"tareas",      label:"Tareas c/fecha",  color:"#1D9E75"},
  {key:"eventos",     label:"Eventos propios", color:"#0C447C"},
  {key:"google",      label:"Google Calendar", color:"#185FA5"},
];
function layerMeta(k){ return LAYERS.find(l=>l.key===k)||{color:"#888",label:k}; }
function dOnly(dstr){ return new Date(dstr+"T00:00"); }
// Reúne todas las capas activas en un rango, como items normalizados.
function calItems(a,b){
  const L=state.calLayers; const out=[];
  const push=(dstr,o)=>{ if(!dstr)return; const d=dOnly(dstr); if(d<a||d>b)return; out.push({date:d,key:dstr,allDay:!o.time,...o}); };
  if(L.bloques) state.bloques.forEach(bl=>{ if(bl.fecha){ const n=(bl.tareas||[]).length; push(bl.fecha,{layer:"bloques",color:"#534AB7",time:bl.inicio||"",title:(bl.nombre||"Bloque")+(n?` · ${n} tarea${n===1?'':'s'}`:""),ref:{t:"bloque",id:bl.id}}); } });
  if(L.reuniones) state.reuniones.forEach(r=>{ if(r.fecha)push(r.fecha,{layer:"reuniones",color:"#993556",time:"",title:r.titulo||"Reunión",ref:{t:"reu",id:r.id,area:r.area}}); if(r.proxima)push(r.proxima,{layer:"reuniones",color:"#C4708D",time:"",title:"Próx: "+(r.titulo||"Reunión"),ref:{t:"reu",id:r.id,area:r.area}}); });
  if(L.vencimientos) state.vencimientos.forEach(v=>{ if(v.due&&v.status!=='ok')push(v.due,{layer:"vencimientos",color:"#BA7517",time:"",title:"Vence: "+(v.concepto||"—"),ref:{t:"venc",id:v.id,area:v.area}}); });
  if(L.tareas) state.tasks.forEach(t=>{ if(t.due&&!["comp","desc"].includes(t.status))push(t.due,{layer:"tareas",color:"#1D9E75",time:"",title:t.title||"Tarea",ref:{t:"task",id:t.id}}); });
  if(L.eventos) state.eventos.forEach(e=>{ if(e.fecha)push(e.fecha,{layer:"eventos",color:e.color||"#0C447C",time:e.inicio||"",title:e.titulo||"Evento",ref:{t:"evt",id:e.id}}); });
  if(L.google) state.calEvents.forEach(ev=>{ expandRecurring(ev,a,b).forEach(x=>{ out.push({date:new Date(x.start.getFullYear(),x.start.getMonth(),x.start.getDate()),key:ymd(x.start),allDay:x.allDay,layer:"google",color:"#185FA5",time:x.allDay?"":hhmm(x.start),title:x.title,loc:x.loc||"",ref:{t:"google"}}); }); });
  return out.sort((x,y)=>{ if(x.date-y.date)return x.date-y.date; const xt=x.time||"99:99", yt=y.time||"99:99"; return xt<yt?-1:(xt>yt?1:0); });
}
function itemsByDay(a,b){ const m={}; calItems(a,b).forEach(it=>{ (m[ymd(it.date)]=m[ymd(it.date)]||[]).push(it); }); return m; }
function viewCalendario(){
  if(state.calEditing) return calConnectHTML();
  if(state.calLayers.google && state.calUrls.length && !state.calLoaded && !state.calLoading){ setTimeout(()=>loadCalendar(),0); }
  const seg=`<div class="seg">${[["mes","Mes"],["semana","Semana"],["agenda","Agenda"]].map(v=>`<button class="${state.calView===v[0]?'on':''}" data-act="calView" data-id="${v[0]}">${v[1]}</button>`).join("")}</div>`;
  const nav=`<button class="btn-ghost" data-act="calNav" data-id="prev">‹</button><button class="btn-ghost" data-act="calNav" data-id="today">Hoy</button><button class="btn-ghost" data-act="calNav" data-id="next">›</button>`;
  const toolbar=`<div class="toolbar">${seg}<div class="spacer"></div><span id="calTitle" style="font-size:1.02em;font-weight:600;text-transform:capitalize;margin-right:6px"></span>${nav}<button class="btn-primary" data-act="evtNew">＋ Evento</button>${state.calLayers.google?`<button class="btn-ghost" data-act="calRefresh" title="Actualizar desde Google">⟳</button>`:''}<button class="btn-ghost" data-act="calSettings" title="Conectar Google">⚙</button></div>`;
  return `${toolbar}${calLayerBar()}<div id="calArea"></div>`;
}
function calLayerBar(){
  return `<div class="cal-layers">${LAYERS.map(l=>{
    const on=state.calLayers[l.key]!==false;
    const isG=l.key==="google";
    const lab=isG&&!state.calUrls.length?l.label+" (sin conectar)":l.label;
    return `<button class="cal-lchip ${on?'on':''}" data-act="calLayer" data-id="${l.key}" style="--lc:${l.color}"><span class="cal-ldot"></span>${esc(lab)}</button>`;
  }).join("")}</div>`;
}
function calConnectHTML(){
  return `<div class="scard" style="max-width:560px;margin:20px auto">
    ${state.calUrls.length?'<button class="btn-ghost" data-act="calCancelEdit" style="margin-bottom:12px">← Volver al calendario</button>':''}
    <h3 style="font-size:1em;color:var(--tx);text-transform:none;letter-spacing:0;margin:0 0 6px">Conectar Google Calendar</h3>
    <p style="font-size:.86em;color:var(--tx-dim);margin:0 0 14px">Pegá la <b>dirección secreta en formato iCal</b> de tu calendario de Google (una por línea si tenés varios). La encontrás en Google Calendar → Configuración del calendario → Integrar calendario → “Dirección secreta en formato iCal”. Es opcional: el calendario funciona igual con tus datos internos.</p>
    <textarea id="calUrlInput" class="m-detail" placeholder="https://calendar.google.com/calendar/ical/…/basic.ics" style="min-height:90px">${esc(state.calUrls.join("\n"))}</textarea>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">
      ${state.calUrls.length?`<button class="btn-ghost" data-act="calCancelEdit">Cancelar</button>`:''}
      <button class="btn-primary" data-act="calSave">Guardar y conectar</button>
    </div>
  </div>`;
}
function paintCalendar(){
  const area=$("#calArea"); if(!area)return;
  const tEl=$("#calTitle");
  if(state.calLayers.google && state.calLoading){ area.innerHTML=`<div class="table-wrap"><div class="empty" style="padding:30px">Cargando eventos de Google…</div></div>`; return; }
  if(state.calLayers.google && state.calError){ area.innerHTML=`<div class="cal-err">No se pudieron traer los eventos de Google: ${esc(state.calError)} <button class="btn-ghost" data-act="calRefresh">Reintentar</button> <button class="btn-ghost" data-act="calSettings">Revisar</button></div>`; }
  else if(area.querySelector(".cal-err")){ area.innerHTML=""; }
  const errBanner=(state.calLayers.google&&state.calError)?`<div class="cal-err">Google: ${esc(state.calError)} <button class="btn-ghost" data-act="calRefresh">Reintentar</button></div>`:"";
  if(state.calView==="mes"){ if(tEl)tEl.textContent=monthTitle(calCursorDate()); area.innerHTML=errBanner+calMonthHTML()+calDayPanel(); }
  else if(state.calView==="semana"){ if(tEl)tEl.textContent=weekTitle(calCursorDate()); area.innerHTML=errBanner+calWeekHTML()+calDayPanel(); }
  else { if(tEl)tEl.textContent=""; area.innerHTML=errBanner+calAgendaHTML(); }
  bindContentArea(area);
}
function bindContentArea(area){ area.querySelectorAll("[data-act]").forEach(el=>{ const h=ACTIONS[el.dataset.act]; if(!h)return; const ev=el.dataset.ev||(el.tagName==="SELECT"||el.tagName==="INPUT"||el.tagName==="TEXTAREA"?"change":"click"); el["on"+ev]=e=>h(el,e); }); }
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIAS=["lun","mar","mié","jue","vie","sáb","dom"];
function monthTitle(d){ return MESES[d.getMonth()]+" "+d.getFullYear(); }
function weekTitle(d){ const s=weekStart(d); const e=new Date(s); e.setDate(e.getDate()+6); return `${s.getDate()} ${MESES[s.getMonth()].slice(0,3)} – ${e.getDate()} ${MESES[e.getMonth()].slice(0,3)}`; }
function weekStart(d){ const x=new Date(d); const dow=(x.getDay()+6)%7; x.setDate(x.getDate()-dow); x.setHours(0,0,0,0); return x; }
function evChip(it){
  const t=it.allDay?"":(it.time?it.time+" ":"");
  return `<div class="cal-ev" style="--ec:${it.color}" title="${esc((t||'')+it.title)}"><span class="cal-ev-t">${esc(t)}${esc(it.title)}</span></div>`;
}
function calMonthHTML(){
  const cur=calCursorDate();
  const first=new Date(cur.getFullYear(),cur.getMonth(),1);
  const gridStart=weekStart(first);
  const gridEnd=new Date(gridStart); gridEnd.setDate(gridEnd.getDate()+41); gridEnd.setHours(23,59,59);
  const byDay=itemsByDay(gridStart,gridEnd);
  const t0=ymd(calToday());
  let cells="";
  for(let i=0;i<42;i++){
    const d=new Date(gridStart); d.setDate(d.getDate()+i);
    const k=ymd(d); const inMonth=d.getMonth()===cur.getMonth(); const isToday=k===t0; const isSel=k===state.calDaySel;
    const dayEvs=(byDay[k]||[]);
    const shown=dayEvs.slice(0,3).map(evChip).join("");
    const more=dayEvs.length>3?`<div class="cal-more">+${dayEvs.length-3} más</div>`:"";
    cells+=`<div class="cal-cell${inMonth?'':' out'}${isToday?' today':''}${isSel?' sel':''}" data-act="calDay" data-id="${k}"><div class="cal-daynum">${d.getDate()}</div>${shown}${more}</div>`;
  }
  const heads=DIAS.map(x=>`<div class="cal-dh">${x}</div>`).join("");
  return `<div class="cal-month"><div class="cal-heads">${heads}</div><div class="cal-grid">${cells}</div></div>`;
}
function calWeekHTML(){
  const s=weekStart(calCursorDate());
  const e=new Date(s); e.setDate(e.getDate()+7);
  const byDay=itemsByDay(s,e);
  const t0=ymd(calToday());
  let cols="";
  for(let i=0;i<7;i++){
    const d=new Date(s); d.setDate(d.getDate()+i); const k=ymd(d);
    const dayEvs=byDay[k]||[];
    const items=dayEvs.length?dayEvs.map(evChip).join(""):`<div class="cal-empty-day">—</div>`;
    cols+=`<div class="cal-wcol${k===t0?' today':''}${k===state.calDaySel?' sel':''}" data-act="calDay" data-id="${k}"><div class="cal-wh">${DIAS[i]} ${d.getDate()}</div><div class="cal-wbody">${items}</div></div>`;
  }
  return `<div class="cal-week">${cols}</div>`;
}
function calAgendaHTML(){
  const s=calToday(); const e=new Date(s); e.setDate(e.getDate()+30);
  const byDay=itemsByDay(s,e);
  const keys=Object.keys(byDay).sort();
  if(!keys.length) return `<div class="table-wrap"><div class="empty" style="padding:28px">No hay nada agendado en los próximos 30 días.</div></div>`;
  const rows=keys.map(k=>{
    const d=new Date(k+"T00:00");
    const items=byDay[k].map(it=>`<div class="cal-ag-ev" ${it.ref?`data-act="calGo" data-t="${it.ref.t}" data-id="${it.ref.id||''}" data-area="${it.ref.area||''}"`:''}><span class="cal-ag-time">${it.allDay?'—':it.time}</span><span class="cal-ev-dot" style="--ec:${it.color}"></span><span class="cal-ag-t">${esc(it.title)}</span><span class="cal-ag-layer">${layerMeta(it.layer).label}</span></div>`).join("");
    return `<div class="cal-ag-day"><div class="cal-ag-date">${DIAS[(d.getDay()+6)%7]} ${d.getDate()} ${MESES[d.getMonth()].slice(0,3)}</div><div class="cal-ag-list">${items}</div></div>`;
  }).join("");
  return `<div class="cal-agenda">${rows}</div>`;
}
function calDayPanel(){
  if(!state.calDaySel)return "";
  const d=dOnly(state.calDaySel);
  const items=(itemsByDay(d,d)[state.calDaySel]||[]);
  const title=`${DIAS[(d.getDay()+6)%7]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  const rows=items.length?items.map(it=>`<div class="cal-dp-ev" ${it.ref?`data-act="calGo" data-t="${it.ref.t}" data-id="${it.ref.id||''}" data-area="${it.ref.area||''}"`:''}>
      <span class="cal-ev-dot" style="--ec:${it.color}"></span>
      <span class="cal-dp-time">${it.allDay?'todo el día':it.time}</span>
      <span class="cal-dp-t">${esc(it.title)}</span>
      <span class="cal-dp-layer">${layerMeta(it.layer).label}</span>
    </div>`).join(""):`<p style="color:var(--tx-faint);font-size:.86em;margin:6px 0">Nada agendado este día.</p>`;
  return `<div class="cal-daypanel">
    <div class="cal-dp-head"><span style="font-weight:600;text-transform:capitalize">${title}</span><div class="spacer"></div><button class="btn-primary" data-act="evtNew" data-id="${state.calDaySel}">＋ Evento este día</button><button class="cal-dp-x" data-act="calDayClose">✕</button></div>
    <div class="cal-dp-list">${rows}</div>
  </div>`;
}
function openEventoEditor(id){
  const e=id?getEvento(id):null;
  const isNew=!e;
  const ev=e||{id:crypto.randomUUID(),fecha:state.calDaySel||today(),inicio:"",fin:"",titulo:"",nota:"",color:"#0C447C"};
  const COLS=["#0C447C","#0F6E56","#993556","#BA7517","#534AB7","#5F5E5A"];
  state.evtSel=ev.id; state._evtDraft=ev; state._evtNew=isNew;
  const swatches=COLS.map(c=>`<button class="evt-sw ${ev.color===c?'on':''}" data-act="evtColor" data-c="${c}" style="background:${c}"></button>`).join("");
  openHtmlModal(`<div class="m-head"><h3>${isNew?'Nuevo evento':'Editar evento'}</h3><button class="m-x" data-act="evtClose">✕</button></div>
    <div class="m-body">
      <div class="m-field"><label>Título</label><input id="evt_tit" value="${esc(ev.titulo)}" data-act="evtF" data-f="titulo" placeholder="Ej. Almuerzo con proveedor"></div>
      <div class="m-grid" style="grid-template-columns:1fr 110px 110px;margin-top:11px">
        <div class="m-field"><label>Fecha</label><input id="evt_fec" type="date" value="${esc(ev.fecha)}" data-act="evtF" data-f="fecha"></div>
        <div class="m-field"><label>Desde (opc.)</label><input id="evt_ini" type="time" value="${esc(ev.inicio)}" data-act="evtF" data-f="inicio"></div>
        <div class="m-field"><label>Hasta (opc.)</label><input id="evt_fin" type="time" value="${esc(ev.fin)}" data-act="evtF" data-f="fin"></div>
      </div>
      <div class="m-field" style="margin-top:11px"><label>Nota</label><textarea id="evt_nota" class="m-detail" data-act="evtF" data-f="nota" placeholder="Detalle opcional">${esc(ev.nota)}</textarea></div>
      <div class="m-field" style="margin-top:11px"><label>Color</label><div class="evt-sws">${swatches}</div></div>
      ${ev.fecha?`<a class="gcal-btn" style="margin-top:12px" href="${esc(gcalLink({title:ev.titulo||'Evento',dstr:ev.fecha,time:ev.inicio,details:ev.nota}))}" target="_blank" rel="noopener"><span class="gcal-ic">🗓</span>Agendar también en Google</a>`:''}
    </div>
    <div class="modal-foot">${isNew?'<span></span>':`<button class="link-danger" data-act="evtDel" data-id="${ev.id}">Eliminar</button>`}<button class="btn-primary" data-act="evtSave">Guardar</button></div>`);
}
function calShift(dir){
  const d=calCursorDate();
  if(dir==="today"){ state.calCursor=null; }
  else{ const s=dir==="next"?1:-1;
    if(state.calView==="mes")d.setMonth(d.getMonth()+s);
    else if(state.calView==="semana")d.setDate(d.getDate()+7*s);
    else d.setDate(d.getDate()+30*s);
    state.calCursor=ymd(d);
  }
  paintCalendar();
}

/* ---------- Mesa Ejecutiva ---------- */
function mesaReuniones(){ return state.reuniones.filter(r=>r.area==='mesa'); }
function compAbierto(c){ return !c.done && (c.t||"").trim(); }
function compVencido(c){ return compAbierto(c) && c.due && c.due < today(); }
function mesaOpenComps(){
  const out=[];
  mesaReuniones().forEach(r=>(r.compromisos||[]).forEach((c,i)=>{ if(compAbierto(c)) out.push({r,c,i}); }));
  return out.sort((a,b)=>{ const ad=a.c.due||"9999-99-99", bd=b.c.due||"9999-99-99"; return ad<bd?-1:(ad>bd?1:0); });
}
function partList(r){ return (r.participantes||"").split(",").map(s=>s.trim()).filter(Boolean); }
function viewMesa(){
  if(state.reuSel && getReu(state.reuSel) && getReu(state.reuSel).area==='mesa') return mesaEditor(getReu(state.reuSel));
  const abiertos=mesaOpenComps();
  const venc=abiertos.filter(x=>compVencido(x.c)).length;
  const pendTemas=mesaReuniones().filter(r=>(r.pend||"").trim()).length;
  const tabs=`<div class="seg"><button class="${state.mesaTab==='reuniones'?'on':''}" data-act="mesaTab" data-id="reuniones">▤ Reuniones</button><button class="${state.mesaTab==='comp'?'on':''}" data-act="mesaTab" data-id="comp">☑ Compromisos abiertos${abiertos.length?` (${abiertos.length})`:''}</button></div>`;
  const head=`<div class="mesa-head">
    <div><p class="mh-t">Mesa Ejecutiva</p>
    <p class="mh-s"><b>${abiertos.length}</b> compromiso${abiertos.length===1?'':'s'} abierto${abiertos.length===1?'':'s'}${venc?` · <b style="color:var(--st-urg)">${venc}</b> vencido${venc===1?'':'s'}`:''}${pendTemas?` · <b>${pendTemas}</b> reunión${pendTemas===1?'':'es'} con temas para la próxima`:''}</p></div>
  </div>`;
  if(state.mesaTab==='comp') return `${head}<div class="toolbar">${tabs}</div>${mesaCompsView(abiertos)}`;
  const fs=foros();
  const chips=`<div class="mesa-chips"><button class="mchip ${!state.mesaFiltro?'on':''}" data-act="mesaFiltro" data-id="">Todas</button>${fs.map(f=>`<button class="mchip ${state.mesaFiltro===f.id?'on':''}" data-act="mesaFiltro" data-id="${esc(f.id)}" style="--mc:${f.col}">${esc(f.label)}</button>`).join("")}</div>`;
  let list=mesaReuniones();
  if(state.mesaFiltro) list=list.filter(r=>r.tipo===state.mesaFiltro);
  list=list.sort((a,b)=>(a.fecha||'')<(b.fecha||'')?1:-1);
  const nuevo=`<div class="spacer"></div><select class="inp" id="mesaNewTipo" style="width:auto">${fs.map(f=>`<option value="${esc(f.id)}">${esc(f.label)}</option>`).join("")}</select><button class="btn-primary" data-act="mesaNew">＋ Nueva reunión</button>`;
  const rows=list.map(r=>{
    const f=foroById(r.tipo); const col=f?f.col:"#888780";
    const comps=r.compromisos||[]; const ab=comps.filter(compAbierto).length; const vz=comps.filter(compVencido).length;
    const badge=vz?`<span class="mbadge red">${vz} vencido${vz===1?'':'s'}</span>`:(ab?`<span class="mbadge amber">${ab} abierto${ab===1?'':'s'}</span>`:`<span class="mbadge green">cerrada</span>`);
    return `<button class="mesa-row" data-act="reuOpen" data-id="${r.id}" style="border-left-color:${col}">
      <div class="mr-main">
        <span class="mr-tipo" style="color:${col}">${esc(f?f.label:'—')}</span>
        <span class="mr-tit">${esc(r.titulo||'(sin título)')}</span>
      </div>
      <span class="mr-part">${partList(r).length?esc(partList(r).join(", ")):'<span style="color:var(--tx-faint)">sin participantes</span>'}</span>
      <span class="mr-date">${r.fecha?fmt(r.fecha):'—'}</span>
      ${badge}
    </button>`;
  }).join("");
  const body=list.length?`<div class="mesa-list">${rows}</div>`:`<div class="table-wrap"><div class="empty" style="padding:28px">No hay reuniones registradas${state.mesaFiltro?' en este foro':''}. Creá la primera.</div></div>`;
  return `${head}<div class="toolbar">${tabs}${nuevo}</div>${chips}${body}`;
}
function mesaCompsView(abiertos){
  if(!abiertos.length) return `<div class="table-wrap"><div class="empty" style="padding:28px">No hay compromisos abiertos. Todo cerrado.</div></div>`;
  const rows=abiertos.map(({r,c,i})=>{
    const f=foroById(r.tipo); const col=f?f.col:"#888780";
    const vz=compVencido(c);
    const due=c.due?`<span class="mbadge ${vz?'red':'gray'}">${fmt(c.due)}</span>`:`<span style="color:var(--tx-faint);font-size:.8em">sin fecha</span>`;
    return `<tr>
      <td><span class="mr-tipo" style="color:${col}">${esc(f?f.label:'—')}</span></td>
      <td><button class="task-title" data-act="reuOpen" data-id="${r.id}">${esc(c.t)}</button></td>
      <td>${c.resp?esc(c.resp):'<span style="color:var(--tx-faint)">—</span>'}</td>
      <td>${due}</td>
      <td class="date" style="white-space:nowrap">${r.fecha?fmt(r.fecha):'—'}</td>
    </tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="tasks" style="min-width:720px"><thead><tr><th>Foro</th><th>Compromiso</th><th>Responsable</th><th>Vence</th><th>Reunión</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function mesaEditor(r){
  return reuEditor(r,'mesaBack','Volver a Mesa Ejecutiva');
  const fs=foros();
  const sel=new Set(partList(r));
  const people=state.responsables||[];
  const chips=people.length?people.map(p=>`<button class="pchip ${sel.has(p)?'on':''}" data-act="mesaPart" data-p="${esc(p)}">${esc(p)}</button>`).join(""):'<span style="color:var(--tx-faint);font-size:.84em">No hay responsables cargados. Agregalos en Configuración.</span>';
  const comps=(r.compromisos||[]).map((c,i)=>{
    const vz=compVencido(c);
    const mine=c.resp && MY_NAMES.some(n=>c.resp.toLowerCase().includes(n));
    return `<div class="mcomp ${c.done?'done':''}">
      <input type="checkbox" ${c.done?'checked':''} data-act="reuCompChk" data-i="${i}">
      <input class="mc-t" value="${esc(c.t)}" data-act="reuCompTxt" data-i="${i}" placeholder="Compromiso…">
      <select class="mc-r" data-act="mesaCompResp" data-i="${i}"><option value="">— responsable —</option>${people.map(p=>`<option ${c.resp===p?'selected':''}>${esc(p)}</option>`).join("")}</select>
      <input class="mc-d ${vz?'over':''}" type="date" value="${esc(c.due||'')}" data-act="mesaCompDue" data-i="${i}" title="Vencimiento">
      ${mine?`<button class="btn-ghost mc-task" data-act="reuCompTask" data-i="${i}" title="Crear tarea en Seguimiento">${c.taskId?'✓ tarea':'＋ tarea'}</button>`:`<span class="mc-note" title="Solo se crean tareas de tus propios compromisos">—</span>`}
      <button class="del" data-act="reuCompDel" data-i="${i}" style="opacity:1">🗑</button>
    </div>`;
  }).join("");
  const nD=(r.compromisos||[]).filter(c=>c.done).length, nC=(r.compromisos||[]).length;
  return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px"><button class="btn-ghost" data-act="mesaBack">← Volver a Mesa Ejecutiva</button><div class="spacer"></div>${gcalBtn({title:r.titulo||(foroById(r.tipo)||{}).label||"Reunión",dstr:r.fecha,details:(r.temas?"Temas: "+r.temas:"")+(r.participantes?"\nParticipantes: "+r.participantes:"")},"Agendar esta reunión")}</div>
  <div class="scard">
    <div class="m-grid" style="grid-template-columns:170px 1fr 170px">
      <div class="m-field"><label>Foro</label><select id="reu_tipo" data-act="reuF" data-f="tipo">${fs.map(f=>`<option value="${esc(f.id)}" ${r.tipo===f.id?'selected':''}>${esc(f.label)}</option>`).join("")}</select></div>
      <div class="m-field"><label>Título / motivo</label><input id="reu_titulo" value="${esc(r.titulo)}" data-act="reuF" data-f="titulo" placeholder="Ej. Mesa semana 27"></div>
      <div class="m-field"><label>Fecha</label><input id="reu_fecha" type="date" value="${esc(r.fecha)}" data-act="reuF" data-f="fecha"></div>
    </div>
    <div class="m-field" style="margin-top:11px"><label>Participantes</label><div class="pchips">${chips}</div><input type="hidden" id="reu_part" value="${esc(r.participantes)}"></div>
    <div class="m-field" style="margin-top:11px"><label>Temas tratados</label><textarea id="reu_temas" class="m-detail" data-act="reuF" data-f="temas" placeholder="Orden del día / lo conversado">${esc(r.temas)}</textarea></div>
    <div class="m-field" style="margin-top:11px"><label>Decisiones</label><textarea id="reu_dec" class="m-detail" data-act="reuF" data-f="decisiones" placeholder="Qué se decidió (una por línea)">${esc(r.decisiones)}</textarea></div>

    <div style="margin-top:14px"><div class="m-block-h"><span>Compromisos</span><span class="sub-prog">${nD}/${nC}</span></div>
      <div class="mcomps">${comps||'<p style="color:var(--tx-faint);font-size:.84em;margin:0">Sin compromisos. Agregá abajo.</p>'}</div>
      <div class="sub-add"><input id="reu_newcomp" placeholder="Agregar compromiso y Enter…" data-act="reuCompAdd" data-ev="keydown"></div>
      <p style="color:var(--tx-faint);font-size:.78em;margin:6px 0 0">Solo los compromisos a tu nombre pueden convertirse en tarea de Seguimiento.</p></div>

    <div class="m-field" style="margin-top:14px"><label>Para la próxima reunión</label><textarea id="reu_pend" class="m-detail" data-act="reuF" data-f="pend" placeholder="Temas que quedaron pendientes">${esc(r.pend||'')}</textarea></div>

    <div style="margin-top:14px"><div class="m-block-h"><span>Referencias (links)</span></div>
      <div class="subs">${(r.urls||[]).map((u,i)=>`<div class="sub"><span style="font-size:.95em">🔗</span><a class="sx" href="${esc(u.url)}" target="_blank" style="color:var(--accent);text-decoration:underline;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.label||u.url)}</a><button class="del" data-act="reuUrlDel" data-i="${i}" style="opacity:1">🗑</button></div>`).join("")||'<p style="color:var(--tx-faint);font-size:.84em;margin:0">Sin links.</p>'}</div>
      <div class="sub-add"><input id="reu_newurl" placeholder="Pegá una URL y Enter…" data-act="reuUrlAdd" data-ev="keydown"></div></div>

    <div style="margin-top:14px"><div class="m-block-h"><span>Adjuntos (acta, minuta, PDF…)</span></div>
      <div class="attach-row" style="flex-wrap:wrap">${(r.archivos||[]).map((f,i)=>`<span class="file-pill">📎 <button class="lnk" data-act="reuFileOpen" data-i="${i}" style="border:0;background:none;color:var(--accent);cursor:pointer;font:inherit;padding:0;text-decoration:underline">${esc(f.name)}</button> <button class="del" data-act="reuFileDel" data-i="${i}" style="opacity:1">✕</button></span>`).join("")}<label class="btn-ghost" style="cursor:pointer">＋ Subir archivo<input type="file" id="reu_file" data-act="reuFileUp" style="display:none" accept=".pdf,.xlsx,.xls,.doc,.docx,image/*"></label><span id="reu_busy" style="font-size:.8em;color:var(--tx-faint);display:none">Subiendo…</span></div></div>

    <div style="display:flex;align-items:flex-end;gap:10px;margin-top:14px"><div class="m-field" style="max-width:200px;margin:0"><label>Próxima reunión</label><input id="reu_prox" type="date" value="${esc(r.proxima)}" data-act="reuF" data-f="proxima"></div>${r.proxima?gcalBtn({title:"Seguimiento: "+(r.titulo||(foroById(r.tipo)||{}).label||"Reunión"),dstr:r.proxima,details:r.pend?"Para tratar: "+r.pend:""},"Agendar próxima"):''}</div>
    <div class="modal-foot" style="margin:16px -18px -16px;border-radius:0"><button class="link-danger" data-act="reuDel" data-id="${r.id}">Eliminar reunión</button><button class="btn-primary" data-act="mesaBack">Listo</button></div>
  </div>`;
}
const MY_NAMES=["alejandro","alejandro gomez","alejandro gómez"];
function readMesaForm(r){
  const g=id=>{const e=$("#"+id);return e?e.value:undefined;};
  const map={reu_tipo:'tipo',reu_titulo:'titulo',reu_fecha:'fecha',reu_part:'participantes',reu_temas:'temas',reu_dec:'decisiones',reu_pend:'pend',reu_prox:'proxima'};
  for(const[el,fld] of Object.entries(map)){ const v=g(el); if(v!==undefined)r[fld]=v; }
}
function addMesaReunion(){
  const sel=$("#mesaNewTipo"); const tipo=sel?sel.value:(foros()[0]||{}).id;
  // arrastra temas pendientes de la última reunión del mismo foro
  const prev=mesaReuniones().filter(x=>x.tipo===tipo).sort((a,b)=>(a.fecha||'')<(b.fecha||'')?1:-1)[0];
  const f=foroById(tipo);
  const r={id:crypto.randomUUID(),area:"mesa",tipo,fecha:today(),titulo:f?f.label:"",participantes:"",temas:"",decisiones:"",pend:"",compromisos:[],urls:[],archivos:[],proxima:""};
  reuM(r); const n=minFromPrev(r);
  state.reuniones.unshift(r); saveReuNow(r.id); state.reuSel=r.id; render();
  if(n)toast(`Orden del día: se cargaron ${n} tema${n===1?'':'s'} pendientes de la reunión anterior`);
}
function mesaTogglePart(name){
  const r=getReu(state.reuSel); if(!r)return;
  readMesaForm(r);
  const cur=partList(r); const i=cur.indexOf(name);
  if(i>=0)cur.splice(i,1); else cur.push(name);
  r.participantes=cur.join(", ");
  scheduleSaveReu(r.id); render();
}

/* ---------- Repositorio ---------- */
function docRow(d){
  const files=(d.files||[]).map((f,i)=>`<span class="file-pill" style="margin:1px">📎 <button data-act="docFileOpen" data-id="${d.id}" data-i="${i}" style="border:0;background:none;color:var(--accent);cursor:pointer;font:inherit;padding:0;text-decoration:underline">${esc(f.name)}</button> <button class="del" data-act="docFileDel" data-id="${d.id}" data-i="${i}" style="opacity:1">✕</button></span>`).join("");
  return `<tr>
    <td><input class="cell-edit" style="min-width:150px" value="${esc(d.titulo)}" data-act="docF" data-id="${d.id}" data-f="titulo" placeholder="Título"></td>
    <td><input class="cell-edit" style="min-width:110px" value="${esc(d.categoria)}" data-act="docF" data-id="${d.id}" data-f="categoria" placeholder="Categoría"></td>
    <td><input type="date" class="cell-edit" value="${esc(d.fecha)}" data-act="docF" data-id="${d.id}" data-f="fecha"></td>
    <td><div style="display:flex;align-items:center;gap:4px"><input class="cell-edit" style="min-width:130px" value="${esc(d.url)}" data-act="docF" data-id="${d.id}" data-f="url" placeholder="https://…">${d.url?`<a class="icon-link" href="${esc(d.url)}" target="_blank">🔗</a>`:''}</div></td>
    <td>${files}<label class="btn-ghost" style="cursor:pointer;padding:2px 8px;font-size:.76em">＋<input type="file" data-act="docFileUp" data-id="${d.id}" style="display:none" accept=".pdf,.xlsx,.xls,.doc,.docx,image/*"></label></td>
    <td><input class="cell-edit" style="min-width:120px" value="${esc(d.nota)}" data-act="docF" data-id="${d.id}" data-f="nota" placeholder="Nota"></td>
    <td style="text-align:center"><button class="row-del" data-act="docDel" data-id="${d.id}">🗑</button></td></tr>`;
}
function sectionRepo(secId){
  const list=state.documentos.filter(d=>d.area===secId);
  const rows=list.map(docRow).join("");
  return `<div style="display:flex;margin-bottom:13px;align-items:center"><span style="font-size:.82em;color:var(--tx-faint)">Procedimientos, manuales, certificados, contratos: link o archivo subido.</span><div style="flex:1"></div><button class="btn-primary" data-act="docAdd" data-id="${secId}">＋ Nuevo documento</button></div>
  <div class="table-wrap"><table class="tasks" style="min-width:980px"><thead><tr><th>Título</th><th>Categoría</th><th>Fecha</th><th>Link</th><th>Archivos</th><th>Nota</th><th></th></tr></thead>
  <tbody>${rows||'<tr><td colspan="7"><div class="empty">Sin documentos cargados todavía.</div></td></tr>'}</tbody></table></div>`;
}
function addDoc(secId){ const d={id:crypto.randomUUID(),area:secId,titulo:"",categoria:"",url:"",files:[],nota:"",fecha:today()}; state.documentos.unshift(d); saveDocNow(d.id); render(); }

/* ---------- Sistema de Calidad (reflejado desde la otra app, solo lectura) ---------- */
async function loadCalidad(){
  state.calLoading=true; state.calError=null; render();
  try{
    const h=await sb.from("cal_hallazgos").select("*"); if(h.error) throw h.error;
    const m=await sb.from("cal_mejoras").select("*"); if(m.error) throw m.error;
    const p=await sb.from("cal_procedimientos").select("*"); if(p.error) throw p.error;
    state.cal={hallazgos:h.data||[],mejoras:m.data||[],procedimientos:p.data||[]};
    state.calLoaded=true;
    syncHallazgosToTasks(state.cal.hallazgos);
  }catch(e){ state.calError=(e&&e.message)||String(e); }
  state.calLoading=false; render();
}
/* ---------- Autocreación de tareas de Seguimiento a partir de hallazgos de Calidad ---------- */
function hallazgoMarker(hid){ return "[[hallazgo:"+hid+"]]"; }
function hallazgoTaskExists(hid){ const mk=hallazgoMarker(hid); return state.tasks.some(t=>t.detail&&t.detail.indexOf(mk)>=0); }
function syncHallazgosToTasks(list){
  // solo hallazgos abiertos o en tratamiento (mismo criterio que la exportación a PDF)
  const abiertos=(list||[]).filter(r=>{ const s=(r.estado||"").toLowerCase(); return !/cerr|complet|finaliz|resuelt|descart|anul|cancel/.test(s); });
  let creadas=0;
  abiertos.forEach(r=>{
    if(!r.id || hallazgoTaskExists(r.id)) return;
    const sev=(r.severidad||"").toLowerCase(), est=(r.estado||"").toLowerCase();
    const status = /proc|curso|tratamiento/.test(est) ? "proc" : "sin";
    const prio = /alt|crit|may/.test(sev) ? "alta" : "";
    const detail=[
      hallazgoMarker(r.id),
      "Hallazgo del Sistema de Calidad (creado automáticamente).",
      r.area?("Área del hallazgo: "+r.area):"",
      r.severidad?("Severidad: "+r.severidad):"",
      r.estado?("Estado: "+r.estado):"",
      r.fecha_deteccion?("Fecha de detección: "+fmt(r.fecha_deteccion)):""
    ].filter(Boolean).join("\n");
    const t={id:crypto.randomUUID(),n:state.seq++,created:today(),title:"Hallazgo: "+(r.resumen||"Sin resumen"),status,prio,log:[logEntry("new","Tarea creada automáticamente desde un hallazgo de Calidad")],due:"",area:"Calidad",resp:r.responsable||"",obj:"",url:"",file:null,detail,recur:"",subs:[]};
    state.tasks.push(t); saveTaskNow(t.id);
    creadas++;
  });
  if(creadas>0){ toast(creadas===1?"Se creó 1 tarea nueva desde un hallazgo de Calidad.":("Se crearon "+creadas+" tareas nuevas desde hallazgos de Calidad.")); }
}
function sectionSGC(){
  if(state.calLoading) return `<div class="table-wrap"><div class="empty">Cargando datos de la app de Calidad…</div></div>`;
  if(state.calError){
    return `<div class="scard"><h3 style="color:var(--tx);text-transform:none;letter-spacing:0;font-size:.95em">Conexión con la app de Calidad</h3>
      <p style="font-size:.88em;color:var(--tx-dim);margin:0 0 8px">Todavía no se pueden leer los datos. Es normal si aún no corriste el archivo <b>calidad-fdw-conexion.sql</b> en Supabase (con tus datos de conexión completados).</p>
      <p style="font-size:.8em;color:var(--st-urg);margin:0 0 12px">Detalle técnico: ${esc(state.calError)}</p>
      <button class="btn-ghost" data-act="calReload">Reintentar</button></div>`;
  }
  const c=state.cal||{}; const H=c.hallazgos||[],M=c.mejoras||[],P=c.procedimientos||[];
  const sevPill=s=>{ const t=(s||"").toLowerCase(); const col=/alt|crit|may/.test(t)?'st-urg':/med/.test(t)?'st-proc':'st-sin'; return `<span class="status-pill ${col}" style="cursor:default">${esc(s||'—')}</span>`; };
  const hRows=H.map(r=>`<tr><td class="date" style="white-space:nowrap">${r.fecha_deteccion?fmt(r.fecha_deteccion):'—'}</td><td>${r.area?esc(r.area):'—'}</td><td style="max-width:320px">${esc(r.resumen||'—')}</td><td>${sevPill(r.severidad)}</td><td>${r.estado?esc(r.estado):'—'}</td><td>${r.responsable?esc(r.responsable):'—'}</td></tr>`).join("");
  const mRows=M.map(r=>`<tr><td class="date" style="white-space:nowrap">${r.fecha?fmt(r.fecha):'—'}</td><td>${r.area?esc(r.area):'—'}</td><td style="max-width:320px">${esc(r.mejora_realizada||r.notas||'—')}</td><td>${r.estado?esc(r.estado):'—'}</td><td>${r.responsable?esc(r.responsable):'—'}</td></tr>`).join("");
  const pRows=P.map(r=>`<tr><td>${esc(r.procedimiento||'—')}</td><td>${r.area?esc(r.area):'—'}</td><td style="text-align:center">${r.version?esc(r.version):'—'}</td><td>${r.estado?esc(r.estado):'—'}</td><td class="date" style="white-space:nowrap">${r.fecha_proxima_revision?fmt(r.fecha_proxima_revision):'—'}</td><td style="text-align:center">${r.link?`<a class="icon-link" href="${esc(r.link)}" target="_blank">🔗</a>`:'—'}</td></tr>`).join("");
  const block=(title,n,head,rows,empty)=>`<div class="scard"><h3 style="color:var(--tx);text-transform:none;letter-spacing:0;font-size:.95em">${title} <span style="color:var(--tx-faint);font-weight:400">· ${n}</span></h3><div class="table-wrap" style="box-shadow:none;border:1px solid var(--line)"><table class="tasks" style="min-width:640px"><thead><tr>${head}</tr></thead><tbody>${rows||`<tr><td colspan="6"><div class="empty" style="padding:22px">${empty}</div></td></tr>`}</tbody></table></div></div>`;
  return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><span style="font-size:.82em;color:var(--tx-faint)">Datos en vivo desde tu app de Calidad · solo lectura (se editan en esa app).</span><div style="flex:1"></div><button class="btn-ghost" data-act="calExportPdf" title="Descargar hallazgos abiertos y en tratamiento en PDF">⬇ PDF hallazgos</button><button class="btn-ghost" data-act="calReload">↻ Actualizar</button></div>
    ${block("Hallazgos sin cerrar",H.length,"<th>Detección</th><th>Área</th><th>Resumen</th><th>Severidad</th><th>Estado</th><th>Responsable</th>",hRows,"Sin hallazgos abiertos.")}
    ${block("Mejoras en curso",M.length,"<th>Fecha</th><th>Área</th><th>Mejora</th><th>Estado</th><th>Responsable</th>",mRows,"Sin mejoras pendientes.")}
    ${block("Procedimientos en revisión",P.length,"<th>Procedimiento</th><th>Área</th><th>Versión</th><th>Estado</th><th>Próx. revisión</th><th>Link</th>",pRows,"Sin procedimientos en revisión.")}`;
}
function exportHallazgosPdf(){
  const c=state.cal||{}; const all=c.hallazgos||[];
  // solo abiertos + en tratamiento (excluye cerrados / completados / finalizados / descartados / anulados)
  const H=all.filter(r=>{ const s=(r.estado||"").toLowerCase(); return !/cerr|complet|finaliz|resuelt|descart|anul|cancel/.test(s); });
  if(!H.length){ toast("No hay hallazgos abiertos o en tratamiento para exportar."); return; }
  H.sort((a,b)=>(a.fecha_deteccion||"").localeCompare(b.fecha_deteccion||""));
  const e=esc;
  const sevClass=s=>{ const t=(s||"").toLowerCase(); return /alt|crit|may/.test(t)?'sev-alta':/med|men/.test(t)?'sev-media':'sev-baja'; };
  const rows=H.map(r=>`<tr>
    <td class="nowrap">${r.fecha_deteccion?e(fmt(r.fecha_deteccion)):'—'}</td>
    <td>${r.area?e(r.area):'—'}</td>
    <td class="res">${e(r.resumen||'—')}</td>
    <td class="nowrap"><span class="sev ${sevClass(r.severidad)}">${e(r.severidad||'—')}</span></td>
    <td class="nowrap">${r.estado?e(r.estado):'—'}</td>
    <td class="nowrap">${r.responsable?e(r.responsable):'—'}</td>
  </tr>`).join("");
  const hoy=new Date().toLocaleDateString("es-AR",{day:"2-digit",month:"long",year:"numeric"});
  const html=`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Hallazgos sin cerrar</title>
<style>
  *{box-sizing:border-box;} body{font-family:-apple-system,"Segoe UI",Arial,sans-serif;color:#1f2430;margin:28px;line-height:1.4;}
  h1{font-size:19px;margin:0 0 2px;} .sub{color:#6b7280;font-size:12px;margin:0 0 18px;}
  table{width:100%;border-collapse:collapse;font-size:11px;}
  thead th{background:#eceefb;color:#1f2430;text-align:left;padding:7px 8px;border-bottom:2px solid #4c5bd4;font-size:10px;text-transform:uppercase;letter-spacing:.4px;}
  tbody td{padding:7px 8px;border-bottom:1px solid #e4e7eb;vertical-align:top;}
  tbody tr:nth-child(even){background:#fafbfc;}
  .nowrap{white-space:nowrap;} .res{max-width:380px;}
  .sev{display:inline-block;padding:1px 8px;border-radius:10px;font-size:10px;font-weight:600;}
  .sev-alta{background:#fdecec;color:#c2353a;} .sev-media{background:#fff4e5;color:#b26a00;} .sev-baja{background:#eef0f3;color:#6b7280;}
  tr{page-break-inside:avoid;}
  @media print{body{margin:12mm;} @page{margin:11mm;}}
</style></head><body>
<h1>Sistema de Calidad — Hallazgos sin cerrar</h1>
<p class="sub">Abiertos y en tratamiento · ${H.length} hallazgo${H.length===1?'':'s'} · Generado el ${e(hoy)}</p>
<table>
  <thead><tr><th>Detección</th><th>Área</th><th>Resumen</th><th>Severidad</th><th>Estado</th><th>Responsable</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<script>window.onload=function(){setTimeout(function(){window.print();},250);};<\/script>
</body></html>`;
  const w=window.open("","_blank");
  if(!w){ toast("Permití las ventanas emergentes para exportar el PDF."); return; }
  w.document.open(); w.document.write(html); w.document.close();
  toast("Se abrió la vista de impresión — elegí “Guardar como PDF”.");
}

/* ---------- Cierres contables (reflejado desde app de Administración) ---------- */
async function loadAdmin(){
  state.admLoading=true; state.admError=null; render();
  try{
    const c=await sb.from("adm_cierres").select("*"); if(c.error) throw c.error;
    const t=await sb.from("adm_cierre_tareas").select("*"); if(t.error) throw t.error;
    state.adm={cierres:c.data||[],tareas:t.data||[]};
    state.admLoaded=true;
    if(!state.admCierreSel && state.adm.cierres.length) state.admCierreSel=state.adm.cierres[0].id;
  }catch(e){ state.admError=(e&&e.message)||String(e); }
  state.admLoading=false; render();
}
function estPill(s){ const t=(s||"").toLowerCase(); const col=/cerr|complet|finaliz|aprob|ok/.test(t)?'st-comp':/proc|curso|revis/.test(t)?'st-proc':/pend|abiert|inici/.test(t)?'st-sin':'st-sin'; return `<span class="status-pill ${col}" style="cursor:default">${esc(s||'—')}</span>`; }
function cierreLabel(c){ const m=(c.mes>=1&&c.mes<=12)?Cap(MONTHS_ES[c.mes-1]):('Mes '+c.mes); return m+' '+c.anio; }
function sectionCierres(){
  if(state.admLoading) return `<div class="table-wrap"><div class="empty">Cargando cierres contables…</div></div>`;
  if(state.admError){
    return `<div class="scard"><h3 style="color:var(--tx);text-transform:none;letter-spacing:0;font-size:.95em">Conexión con la app de Administración</h3>
      <p style="font-size:.88em;color:var(--tx-dim);margin:0 0 8px">Todavía no se pueden leer los datos. Es normal si aún no corriste <b>admin-fdw-conexion.sql</b> en Supabase (con tus datos de conexión completados).</p>
      <p style="font-size:.8em;color:var(--st-urg);margin:0 0 12px">Detalle técnico: ${esc(state.admError)}</p>
      <button class="btn-ghost" data-act="admReload">Reintentar</button></div>`;
  }
  const cierres=(state.adm&&state.adm.cierres)||[]; const tareas=(state.adm&&state.adm.tareas)||[];
  if(!cierres.length) return `<div style="display:flex;margin-bottom:12px"><div style="flex:1"></div><button class="btn-ghost" data-act="admReload">↻ Actualizar</button></div><div class="table-wrap"><div class="empty">No hay cierres contables cargados en la app de Administración.</div></div>`;
  const sel=state.admCierreSel || cierres[0].id;
  const selObj=cierres.find(c=>c.id===sel)||cierres[0];
  const cRows=cierres.map(c=>{
    const ts=tareas.filter(t=>t.closing_id===c.id); const done=ts.filter(t=>t.fecha_real_finalizacion).length;
    const prog=ts.length?Math.round(done/ts.length*100):0;
    return `<tr class="${c.id===selObj.id?'':''}" style="cursor:pointer;${c.id===selObj.id?'background:var(--accent-soft)':''}" data-act="admPick" data-id="${c.id}">
      <td><b>${esc(cierreLabel(c))}</b></td>
      <td>${estPill(c.estado)}</td>
      <td class="date" style="white-space:nowrap">${c.fecha_estimada_cierre?fmt(c.fecha_estimada_cierre):'—'}</td>
      <td>${ts.length?`<div class="subprog"><span class="bar"><i style="width:${prog}%"></i></span>${done}/${ts.length}</div>`:'<span style="color:var(--tx-faint)">sin tareas</span>'}</td>
      <td style="max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tx-dim)">${c.observaciones?esc(c.observaciones):''}</td></tr>`;
  }).join("");
  const selTasks=tareas.filter(t=>t.closing_id===selObj.id).sort((a,b)=>(a.orden||0)-(b.orden||0));
  const tRows=selTasks.map(t=>`<tr>
      <td>${esc(t.nombre||'—')}</td>
      <td>${estPill(t.estado)}</td>
      <td class="date" style="white-space:nowrap">${t.fecha_estimada?fmt(t.fecha_estimada):'—'}</td>
      <td class="date" style="white-space:nowrap">${t.fecha_real_finalizacion?fmt(t.fecha_real_finalizacion):'<span style="color:var(--tx-faint)">pendiente</span>'}</td>
      <td style="max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tx-dim)">${t.observaciones?esc(t.observaciones):''}</td></tr>`).join("");
  return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><span style="font-size:.82em;color:var(--tx-faint)">Datos en vivo desde tu app de Administración · solo lectura.</span><div style="flex:1"></div><button class="btn-ghost" data-act="admReload">↻ Actualizar</button></div>
    <div class="scard"><h3 style="color:var(--tx);text-transform:none;letter-spacing:0;font-size:.95em">Cierres mensuales <span style="color:var(--tx-faint);font-weight:400">· clic en uno para ver sus tareas</span></h3>
      <div class="table-wrap" style="box-shadow:none;border:1px solid var(--line)"><table class="tasks" style="min-width:640px"><thead><tr><th>Período</th><th>Estado</th><th>Fecha estimada</th><th>Avance</th><th>Observaciones</th></tr></thead><tbody>${cRows}</tbody></table></div></div>
    <div class="scard"><h3 style="color:var(--tx);text-transform:none;letter-spacing:0;font-size:.95em">Tareas del cierre · ${esc(cierreLabel(selObj))} <span style="color:var(--tx-faint);font-weight:400">· ${selTasks.length}</span></h3>
      <div class="table-wrap" style="box-shadow:none;border:1px solid var(--line)"><table class="tasks" style="min-width:640px"><thead><tr><th>Tarea</th><th>Estado</th><th>Fecha estimada</th><th>Finalizada</th><th>Observaciones</th></tr></thead><tbody>${tRows||`<tr><td colspan="5"><div class="empty" style="padding:22px">Este cierre no tiene tareas.</div></td></tr>`}</tbody></table></div></div>`;
}

/* ---------- Planificación Financiera ---------- */
function addFinPago(){ const p={id:crypto.randomUUID(),fecha:today(),concepto:(state.finConceptos&&state.finConceptos[0])||"",detalle:"",importeArs:0,tc:state.finTC||0,estado:"pend"}; state.finPagos.unshift(p); saveFinPagoNow(p.id); render(); }
function delFinPago(id){ state.finPagos=state.finPagos.filter(p=>p.id!==id); deleteFinPagoDb(id); render(); }
function finFiltered(){
  const f=state.finFilters;
  return state.finPagos.filter(p=>{
    if(f.concepto&&p.concepto!==f.concepto)return false;
    if(f.estado&&p.estado!==f.estado)return false;
    if(f.desde&&(!p.fecha||p.fecha<f.desde))return false;
    if(f.hasta&&(!p.fecha||p.fecha>f.hasta))return false;
    if(f.q&&!(p.detalle||"").toLowerCase().includes(f.q.toLowerCase()))return false;
    return true;
  });
}
function finGroupInfo(fecha,mode){
  if(!fecha) return {key:"zzz-sin",label:"Sin fecha"};
  if(mode==='mes'){ const ym=fecha.slice(0,7); const[y,m]=ym.split("-"); return {key:ym,label:Cap(MESES[+m-1])+" "+y}; }
  if(mode==='semana'){ const ws=weekStart(new Date(fecha+"T00:00")); const we=new Date(ws); we.setDate(we.getDate()+6); const key=ymd(ws); const label="Semana del "+ws.getDate()+" al "+we.getDate()+" "+Cap(MESES[we.getMonth()]).slice(0,3); return {key,label}; }
  const d=new Date(fecha+"T00:00"); return {key:fecha,label:Cap(DIAS[(d.getDay()+6)%7])+" "+d.getDate()+" "+Cap(MESES[d.getMonth()]).slice(0,3)};
}
function finTotals(list,mode){
  const map=new Map();
  list.forEach(p=>{
    const g=finGroupInfo(p.fecha,mode);
    if(!map.has(g.key))map.set(g.key,{key:g.key,label:g.label,ars:0,usd:0,n:0});
    const e=map.get(g.key);
    e.ars+=Number(p.importeArs)||0; e.usd+=finUsd(p); e.n++;
  });
  return [...map.values()].sort((a,b)=>a.key<b.key?-1:1);
}
function finRow(p){
  const st=pagoEstMeta(p.estado);
  const usd=finUsd(p);
  return `<tr>
    <td><input type="date" class="cell-edit" value="${esc(p.fecha)}" data-act="finF" data-id="${p.id}" data-f="fecha"></td>
    <td><select class="cell-edit" data-act="finF" data-id="${p.id}" data-f="concepto">${optionList(state.finConceptos,p.concepto,"— Elegir —")}</select></td>
    <td><input class="cell-edit" style="min-width:160px" value="${esc(p.detalle)}" placeholder="Detalle…" data-act="finF" data-id="${p.id}" data-f="detalle"></td>
    <td><input type="text" inputmode="decimal" class="cell-edit" style="text-align:right" value="${p.importeArs?('$ '+money(p.importeArs)):''}" placeholder="$ 0,00" data-act="finF" data-id="${p.id}" data-f="importeArs"></td>
    <td style="text-align:right;white-space:nowrap;color:var(--tx-dim)">${p.tc?money(p.tc):'—'}</td>
    <td style="text-align:right;white-space:nowrap">US$ ${money(usd)}</td>
    <td style="text-align:center"><select class="status-pill ${st.cls}" data-act="finF" data-id="${p.id}" data-f="estado">${PAGO_ESTADOS.map(s=>`<option value="${s.key}" ${s.key===p.estado?'selected':''}>${s.label}</option>`).join("")}</select></td>
    <td style="text-align:center"><button class="row-del" data-act="finDel" data-id="${p.id}">🗑</button></td>
  </tr>`;
}
function sectionFinanzas(){
  const f=state.finFilters;
  const list=finFiltered();
  const sorted=[...list].sort((a,b)=>(a.fecha||'9999-99-99')<(b.fecha||'9999-99-99')?-1:1);
  const rows=sorted.map(finRow).join("");
  const totalArs=list.reduce((s,p)=>s+(Number(p.importeArs)||0),0);
  const totalUsd=list.reduce((s,p)=>s+finUsd(p),0);
  const groupSeg=`<div class="seg"><button class="${state.finGroup==='dia'?'on':''}" data-act="finGroup" data-id="dia">Día</button><button class="${state.finGroup==='semana'?'on':''}" data-act="finGroup" data-id="semana">Semana</button><button class="${state.finGroup==='mes'?'on':''}" data-act="finGroup" data-id="mes">Mes</button></div>`;
  const totals=finTotals(list,state.finGroup);
  const totalRows=totals.map(t=>`<tr><td>${esc(t.label)}</td><td style="text-align:center">${t.n}</td><td style="text-align:right">$ ${money(t.ars)}</td><td style="text-align:right">US$ ${money(t.usd)}</td></tr>`).join("");
  const filtActivo=f.concepto||f.estado||f.desde||f.hasta||f.q;
  return `<div class="scard" style="margin-bottom:13px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <label style="font-size:.86em;color:var(--tx-dim);font-weight:600">💱 Tipo de cambio del día</label>
      <input type="number" step="0.0001" class="inp" style="width:140px" placeholder="0" value="${state.finTC||''}" data-act="finTCSet">
      <span style="font-size:.8em;color:var(--tx-faint)">Se aplica automáticamente a todos los pagos (los ya cargados y los nuevos).</span>
    </div>
    <div style="display:flex;gap:10px;align-items:center;margin-bottom:13px;flex-wrap:wrap">
      <div class="filters">
        <select class="inp" data-act="finFilter" data-id="concepto">${optionList(state.finConceptos,f.concepto,"Todos los conceptos")}</select>
        <select class="inp" data-act="finFilter" data-id="estado"><option value="">Todos los estados</option>${PAGO_ESTADOS.map(s=>`<option value="${s.key}" ${f.estado===s.key?'selected':''}>${s.label}</option>`).join("")}</select>
        <input type="date" class="inp" style="width:auto" title="Desde" value="${esc(f.desde)}" data-act="finFilter" data-id="desde">
        <input type="date" class="inp" style="width:auto" title="Hasta" value="${esc(f.hasta)}" data-act="finFilter" data-id="hasta">
        <input type="search" class="inp" placeholder="Buscar en detalle…" value="${esc(f.q)}" data-act="finFilter" data-id="q">
        ${filtActivo?'<button class="btn-ghost" data-act="finFilterClear">✕ Limpiar filtros</button>':''}
      </div>
      <div class="spacer"></div>
      <button class="btn-ghost" data-act="finExportXlsx" title="Descargar en Excel">⬇ Excel</button>
      <button class="btn-ghost" data-act="finExportPdf" title="Descargar en PDF">⬇ PDF</button>
      <button class="btn-primary" data-act="finAdd">＋ Nuevo pago</button>
    </div>
    <div class="table-wrap"><table class="tasks" style="min-width:960px"><thead><tr><th>Fecha de pago</th><th>Concepto</th><th>Detalle</th><th>Importe $ (ARS)</th><th>T.C.</th><th>Importe US$</th><th style="text-align:center">Estado</th><th></th></tr></thead>
    <tbody>${rows||'<tr><td colspan="8"><div class="empty">Sin pagos cargados. Agregá sueldos, VEP, pagos al exterior, préstamos…</div></td></tr>'}</tbody></table></div>
    <div class="scard" style="margin-top:16px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap">
        <h3 style="color:var(--tx);text-transform:none;letter-spacing:0;font-size:.95em;margin:0">Totales</h3>
        <div style="flex:1"></div>
        ${groupSeg}
      </div>
      <div class="table-wrap" style="box-shadow:none;border:1px solid var(--line)"><table class="tasks" style="min-width:520px"><thead><tr><th>Período</th><th style="text-align:center">Pagos</th><th style="text-align:right">Total $ (ARS)</th><th style="text-align:right">Total US$</th></tr></thead>
      <tbody>${totalRows||'<tr><td colspan="4"><div class="empty" style="padding:18px">Sin datos para totalizar.</div></td></tr>'}
      <tr style="font-weight:700;border-top:2px solid var(--line)"><td>Total ${filtActivo?'(filtrado)':'general'}</td><td style="text-align:center">${list.length}</td><td style="text-align:right">$ ${money(totalArs)}</td><td style="text-align:right">US$ ${money(totalUsd)}</td></tr>
      </tbody></table></div>
    </div>
    <p style="color:var(--tx-faint);font-size:.8em;margin-top:10px">El importe en dólares se calcula dividiendo el importe en pesos por el tipo de cambio del día. Los conceptos se administran desde Configuración.</p>`;
}
function exportFinXlsx(){
  const list=[...finFiltered()].sort((a,b)=>(a.fecha||'9999-99-99')<(b.fecha||'9999-99-99')?-1:1);
  if(!list.length){ toast("No hay pagos para exportar."); return; }
  const xesc=s=>(s||"").toString().replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const cellS=(v,style)=>`<Cell${style?` ss:StyleID="${style}"`:""}><Data ss:Type="String">${xesc(v)}</Data></Cell>`;
  const cellN=(v,style)=>`<Cell${style?` ss:StyleID="${style}"`:""}><Data ss:Type="Number">${Number(v)||0}</Data></Cell>`;
  const row=cells=>`<Row>${cells}</Row>`;
  let rows="";
  rows+=row(cellS("Planificación Financiera","sTitle"));
  rows+=row("");
  rows+=row(cellS("Fecha de pago","sHead")+cellS("Concepto","sHead")+cellS("Detalle","sHead")+cellS("Importe $ (ARS)","sHead")+cellS("T.C.","sHead")+cellS("Importe US$","sHead")+cellS("Estado","sHead"));
  let totalArs=0,totalUsd=0;
  list.forEach(p=>{
    const usd=finUsd(p); totalArs+=Number(p.importeArs)||0; totalUsd+=usd;
    rows+=row(cellS(p.fecha?fmt(p.fecha):"—")+cellS(p.concepto)+cellS(p.detalle)+cellN(p.importeArs)+cellN(p.tc)+cellN(usd.toFixed(2))+cellS(pagoEstMeta(p.estado).label));
  });
  rows+=row("");
  rows+=row(cellS("Total","sHead")+cellS("")+cellS("")+cellN(totalArs.toFixed(2),"sHead")+cellS("","sHead")+cellN(totalUsd.toFixed(2),"sHead")+cellS(""));
  rows+=row("");
  const totals=finTotals(list,state.finGroup);
  rows+=row(cellS("Totales por "+(state.finGroup==='dia'?'día':state.finGroup==='mes'?'mes':'semana'),"sTitle"));
  rows+=row(cellS("Período","sHead")+cellS("Pagos","sHead")+cellS("Total $ (ARS)","sHead")+cellS("Total US$","sHead"));
  totals.forEach(t=>{ rows+=row(cellS(t.label)+cellN(t.n)+cellN(t.ars.toFixed(2))+cellN(t.usd.toFixed(2))); });
  const xml=`<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles>
<Style ss:ID="sTitle"><Font ss:Bold="1" ss:Size="14"/></Style>
<Style ss:ID="sHead"><Font ss:Bold="1"/><Interior ss:Color="#ECEEFB" ss:Pattern="Solid"/></Style>
</Styles>
<Worksheet ss:Name="Planificación Financiera">
<Table>
<Column ss:Width="90"/><Column ss:Width="150"/><Column ss:Width="200"/><Column ss:Width="110"/><Column ss:Width="90"/><Column ss:Width="110"/><Column ss:Width="100"/>
${rows}
</Table>
</Worksheet>
</Workbook>`;
  dlBlob(xml,"application/vnd.ms-excel","Planificacion_Financiera_"+today()+".xls");
  toast("Excel descargado.");
}
function exportFinPdf(){
  const list=[...finFiltered()].sort((a,b)=>(a.fecha||'9999-99-99')<(b.fecha||'9999-99-99')?-1:1);
  if(!list.length){ toast("No hay pagos para exportar."); return; }
  const e=esc;
  let totalArs=0,totalUsd=0;
  const rows=list.map(p=>{
    const usd=finUsd(p); totalArs+=Number(p.importeArs)||0; totalUsd+=usd;
    return `<tr>
      <td class="nowrap">${p.fecha?e(fmt(p.fecha)):'—'}</td>
      <td>${e(p.concepto||'—')}</td>
      <td>${e(p.detalle||'')}</td>
      <td class="num">$ ${money(p.importeArs)}</td>
      <td class="num">${p.tc?money(p.tc):'—'}</td>
      <td class="num">US$ ${money(usd)}</td>
      <td class="nowrap">${e(pagoEstMeta(p.estado).label)}</td>
    </tr>`;
  }).join("");
  const totals=finTotals(list,state.finGroup);
  const totalRows=totals.map(t=>`<tr><td>${e(t.label)}</td><td class="num">${t.n}</td><td class="num">$ ${money(t.ars)}</td><td class="num">US$ ${money(t.usd)}</td></tr>`).join("");
  const hoy=new Date().toLocaleDateString("es-AR",{day:"2-digit",month:"long",year:"numeric"});
  const html=`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Planificación Financiera</title>
<style>
  *{box-sizing:border-box;} body{font-family:-apple-system,"Segoe UI",Arial,sans-serif;color:#1f2430;margin:28px;line-height:1.4;}
  h1{font-size:19px;margin:0 0 2px;} h2{font-size:14px;margin:22px 0 8px;} .sub{color:#6b7280;font-size:12px;margin:0 0 18px;}
  table{width:100%;border-collapse:collapse;font-size:11px;margin-bottom:8px;}
  thead th{background:#eceefb;color:#1f2430;text-align:left;padding:7px 8px;border-bottom:2px solid #4c5bd4;font-size:10px;text-transform:uppercase;letter-spacing:.4px;}
  tbody td{padding:7px 8px;border-bottom:1px solid #e4e7eb;vertical-align:top;}
  tbody tr:nth-child(even){background:#fafbfc;}
  .nowrap{white-space:nowrap;} .num{text-align:right;white-space:nowrap;}
  tfoot td{font-weight:700;border-top:2px solid #4c5bd4;padding:7px 8px;}
  tr{page-break-inside:avoid;}
  @media print{body{margin:12mm;} @page{margin:11mm;}}
</style></head><body>
<h1>Planificación Financiera</h1>
<p class="sub">${list.length} pago${list.length===1?'':'s'} · Generado el ${e(hoy)}</p>
<table>
  <thead><tr><th>Fecha</th><th>Concepto</th><th>Detalle</th><th>Importe $ (ARS)</th><th>T.C.</th><th>Importe US$</th><th>Estado</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot><tr><td colspan="3">Total</td><td class="num">$ ${money(totalArs)}</td><td></td><td class="num">US$ ${money(totalUsd)}</td><td></td></tr></tfoot>
</table>
<h2>Totales por ${state.finGroup==='dia'?'día':state.finGroup==='mes'?'mes':'semana'}</h2>
<table>
  <thead><tr><th>Período</th><th>Pagos</th><th>Total $ (ARS)</th><th>Total US$</th></tr></thead>
  <tbody>${totalRows}</tbody>
</table>
<script>window.onload=function(){setTimeout(function(){window.print();},250);};<\/script>
</body></html>`;
  const w=window.open("","_blank");
  if(!w){ toast("Permití las ventanas emergentes para exportar el PDF."); return; }
  w.document.open(); w.document.write(html); w.document.close();
  toast("Se abrió la vista de impresión — elegí “Guardar como PDF”.");
}

/* ============================================================
   CONFIG
   ============================================================ */
function viewConfig(){
  const chips=(arr,kind)=>arr.map((a,i)=>`<span class="chip">${esc(a)}<button data-act="cfgDel" data-kind="${kind}" data-i="${i}">✕</button></span>`).join("");
  const objChips=state.objetivos.map((o,i)=>`<span class="chip">${esc(o.tag)} · ${esc(o.name)}<button data-act="cfgDel" data-kind="obj" data-i="${i}">✕</button></span>`).join("");
  const scSecOpts=(sel)=>{ const all=[["dashboard","Dashboard"]].concat(SECTIONS.filter(s=>s.id!=="dashboard").map(s=>[s.id,s.label])); return all.map(([v,l])=>`<option value="${v}" ${ (sel||"dashboard")===v?'selected':''}>${esc(l)}</option>`).join(""); };
  const scRows=state.shortcuts.map((s,i)=>`<div class="sc-edit"><input class="inp" style="width:46px;text-align:center" value="${esc(s.ic)}" data-act="scF" data-i="${i}" data-f="ic"><input class="inp" style="flex:0 0 140px" value="${esc(s.label)}" data-act="scF" data-i="${i}" data-f="label" placeholder="Nombre"><input class="inp" style="flex:1;min-width:120px" value="${esc(s.url)}" data-act="scF" data-i="${i}" data-f="url" placeholder="https://…"><select class="inp" style="flex:0 0 150px" data-act="scF" data-i="${i}" data-f="section">${scSecOpts(s.section)}</select><button class="row-del" data-act="scDel" data-i="${i}">🗑</button></div>`).join("");
  const bgPrev={ banda:`<i style="background:var(--sidebar)"></i><i style="background:var(--bg)"></i><i style="background:var(--panel)"></i><i style="background:var(--panel)"></i>`,
    bruma:`<i style="background:color-mix(in srgb,var(--accent) 30%,var(--bg))"></i><i style="background:color-mix(in srgb,var(--accent) 12%,var(--bg))"></i><i style="background:var(--bg)"></i><i style="background:var(--panel)"></i>`,
    curvas:`<i style="background:var(--bg)"></i><i style="background:color-mix(in srgb,var(--tx) 10%,var(--bg))"></i><i style="background:var(--bg)"></i><i style="background:var(--panel)"></i>`,
    cuaderno:`<i style="background:var(--bg)"></i><i style="background:color-mix(in srgb,var(--tx) 16%,var(--bg))"></i><i style="background:var(--bg)"></i><i style="background:var(--panel)"></i>`,
    vidrio:`<i style="background:color-mix(in srgb,var(--accent) 45%,var(--bg))"></i><i style="background:color-mix(in srgb,#7F77DD 35%,var(--bg))"></i><i style="background:color-mix(in srgb,#EF9F27 25%,var(--bg))"></i><i style="background:var(--panel)"></i>`,
    plano:`<i style="background:var(--bg)"></i><i style="background:var(--bg)"></i><i style="background:var(--panel)"></i><i style="background:var(--panel)"></i>` };
  const bgSw=Object.entries(BACKGROUNDS).map(([k,b])=>`<button class="swatch ${state.bg===k?'on':''}" data-act="bg" data-k="${k}" title="${b.hint}"><div class="prev">${bgPrev[k]}</div><div class="nm">${b.name}</div></button>`).join("");
  const sw=Object.entries(PALETTES).map(([k,p])=>`<button class="swatch ${state.theme===k?'on':''}" data-act="theme" data-k="${k}"><div class="prev"><i style="background:${p.vars['--sidebar']}"></i><i style="background:${p.vars['--accent']}"></i><i style="background:${p.vars['--bg']}"></i><i style="background:${p.vars['--panel']}"></i></div><div class="nm">${p.name}</div></button>`).join("");
  return `<div class="cfg-grid">
    <div class="cfg-card"><h3>Áreas</h3><div class="chip-list">${chips(state.areas,'area')}</div><div class="cfg-add"><input id="cfgArea" placeholder="Nueva área…" data-act="cfgAddKey" data-ev="keydown" data-kind="area"><button data-act="cfgAdd" data-kind="area">＋</button></div></div>
    <div class="cfg-card"><h3>Responsables</h3><div class="chip-list">${chips(state.responsables,'resp')}</div><div class="cfg-add"><input id="cfgResp" placeholder="Nuevo responsable…" data-act="cfgAddKey" data-ev="keydown" data-kind="resp"><button data-act="cfgAdd" data-kind="resp">＋</button></div></div>
    <div class="cfg-card"><h3>Objetivos (tags)</h3><div class="chip-list">${objChips}</div><div class="cfg-add"><input id="cfgObjTag" placeholder="TAG" style="max-width:90px"><input id="cfgObjName" placeholder="Nombre del objetivo…"><button data-act="cfgAdd" data-kind="obj">＋</button></div></div>
    <div class="cfg-card"><h3>Conceptos de pago (Planificación Financiera)</h3><div class="chip-list">${chips(state.finConceptos,'finConcepto')}</div><div class="cfg-add"><input id="cfgFinConcepto" placeholder="Nuevo concepto…" data-act="cfgAddKey" data-ev="keydown" data-kind="finConcepto"><button data-act="cfgAdd" data-kind="finConcepto">＋</button></div></div>
  </div>
  <div class="scard" style="margin-top:16px"><h3 style="font-size:.92em;color:var(--tx);text-transform:none;letter-spacing:0">Paleta de colores</h3><div class="swatches">${sw}</div></div>
  <div class="scard"><h3 style="font-size:.92em;color:var(--tx);text-transform:none;letter-spacing:0">Fondo de la app</h3>
    <div class="swatches">${bgSw}</div>
    <h3 style="font-size:.92em;color:var(--tx);text-transform:none;letter-spacing:0;margin-top:16px">Densidad de las tablas</h3>
    <div class="seg" style="width:max-content">
      <button class="${state.density!=='dense'?'on':''}" data-act="density" data-k="normal">Cómoda</button>
      <button class="${state.density==='dense'?'on':''}" data-act="density" data-k="dense">Compacta</button>
    </div>
    <p style="color:var(--tx-faint);font-size:.82em;margin:10px 0 0">La densidad compacta muestra más filas en pantalla y oculta el texto "vence en X días".</p>
  </div>
  <div class="scard"><h3 style="font-size:.92em;color:var(--tx);text-transform:none;letter-spacing:0">Accesos directos</h3>
    ${scRows||'<p style="color:var(--tx-faint);font-size:.86em">Sin accesos directos.</p>'}
    <button class="btn-ghost add-row" data-act="scAdd">＋ Agregar acceso directo</button>
    <p style="color:var(--tx-faint);font-size:.8em;margin:10px 0 0">El primer campo es el ícono (podés pegar un emoji). Con el último menú elegís en qué sección aparece (Dashboard, Administración, Calidad, etc.).</p></div>
  <div class="scard"><h3 style="font-size:.92em;color:var(--tx);text-transform:none;letter-spacing:0">Foros de Mesa Ejecutiva</h3>
    ${foros().map((f,i)=>`<div class="sc-edit"><input class="inp" type="color" style="width:44px;padding:2px" value="${esc(f.col)}" data-act="foroF" data-i="${i}" data-f="col" title="Color"><input class="inp" style="flex:1;min-width:140px" value="${esc(f.label)}" data-act="foroF" data-i="${i}" data-f="label" placeholder="Nombre del foro"><button class="row-del" data-act="foroDel" data-i="${i}">🗑</button></div>`).join("")}
    <button class="btn-ghost add-row" data-act="foroAdd">＋ Agregar foro</button>
    <p style="color:var(--tx-faint);font-size:.8em;margin:10px 0 0">Cada foro es un tipo de reunión (1:1 con alguien, mesa de coordinadores, cliente, etc.). Borrar un foro no borra sus reuniones.</p></div>
  <p style="color:var(--tx-faint);font-size:.82em;margin-top:14px">Las áreas y responsables alimentan los menús de tareas y objetivos.</p>`;
}
function foroAdd(){
  const f=foros().slice();
  f.push({id:"f"+Date.now().toString(36),label:"Nuevo foro",col:"#888780"});
  state.foros=f; scheduleSaveSettings(); render();
}
function foroDel(i){
  const f=foros().slice(); const gone=f[+i]; if(!gone)return;
  const used=state.reuniones.filter(r=>r.area==='mesa'&&r.tipo===gone.id).length;
  if(!confirm(used?`El foro "${gone.label}" tiene ${used} reunión${used===1?'':'es'}. Se conservan, pero quedan sin foro. ¿Borrar?`:`¿Borrar el foro "${gone.label}"?`))return;
  f.splice(+i,1); state.foros=f; scheduleSaveSettings(); render();
}

/* ============================================================
   ACTIONS (event delegation)
   ============================================================ */
const ACTIONS = {
  goCard:(el)=>go(el.dataset.id),
  taskView:(el)=>{ state.taskView=el.dataset.id; render(); },
  wkTrayFold:()=>{ state.wkTrayFold=!state.wkTrayFold; paintTasks(); },
  wkFoldBlk:(el)=>{ const id=el.dataset.id; state.wkFoldB[id]=!state.wkFoldB[id]; paintTasks(); },
  wkFold:(el)=>{ const d=el.dataset.d; state.wkFold[d]=!state.wkFold[d]; paintTasks(); },
  wkFoldAll:(el)=>{ const on=el.dataset.k==='fold';
    weekDays().forEach(d=>{ if(on)state.wkFold[d]=true; else delete state.wkFold[d]; });
    if(!on) state.wkFoldB={};
    paintTasks(); },
  wkBlockNew:(el)=>openBlockModal(el.dataset.d,null),
  wkBlockEdit:(el)=>openBlockModal(null,el.dataset.id),
  wkBlockSave:(el)=>saveBlockFromModal(el.dataset.d,el.dataset.id),
  wkBlockDel:(el)=>{ const b=getBloque(el.dataset.id); if(!b)return;
    if(b.tareas.length&&!confirm("¿Eliminar este bloque? Las tareas no se borran, vuelven a la bandeja."))return;
    state.bloques=state.bloques.filter(x=>x.id!==b.id); deleteBloqueDb(b.id); closeModal(); paintTasks(); },
  wkNav:(el)=>{ const k=el.dataset.id; if(k==='today')state.weekRef=today(); else { const d=weekRefDate(); d.setDate(d.getDate()+(k==='next'?7:-7)); state.weekRef=ymd(d); } paintTasks(); },
  wkSearch:(el)=>{ state.wkQ=el.value; if(el.value.trim())state.wkTrayFold=false; clearTimeout(timers.wkq); timers.wkq=setTimeout(()=>paintTasks(),250); },
  trayToBlock:(el)=>{ const v=el.value; if(!v)return; assignToDay(el.dataset.t,state.blocksDate,v==='__loose'?null:v); paintTasks(); },
  wkAssign:(el)=>{ const v=el.value; if(!v)return; const [d,b]=v.split("|"); assignToDay(el.dataset.t,d,b||null); paintTasks(); },
  wkUnassign:(el)=>{ clearAssign(el.dataset.t,el.dataset.d); paintTasks(); },
  blkDone:(el)=>{ const t=taskById(el.dataset.id); if(!t)return; setField(t.id,'status',el.checked?'comp':'proc'); },
  blkFreed:()=>openLiberadas(),
  freeAssign:(el)=>{ const v=el.value; if(!v)return; assignToDay(el.dataset.t,today(),v==='__loose'?null:v); openLiberadas(); paintTasks(); },
  duePick:(el)=>{ const i=document.getElementById("due_"+el.dataset.id); if(!i)return; try{ i.showPicker(); }catch(e){ i.style.position="static"; i.style.opacity=1; i.style.width="auto"; i.style.height="auto"; i.style.pointerEvents="auto"; i.focus(); } },
  bg:(el)=>{ applyBg(el.dataset.k); scheduleSaveSettings(); render(); },
  density:(el)=>{ applyDensity(el.dataset.k); scheduleSaveSettings(); render(); },
  cardFilter:(el,e)=>{ if(e)e.stopPropagation(); const k=el.dataset.k,v=el.dataset.v,f=state.filters; const on=f[k]===v; f.estado="";f.venc=""; if(!on)f[k]=v; if(k==='estado'&&v==='comp'&&!on)state.showDone=true; syncFilterSelects(); paintTasks(); },
  clearFilters:()=>{ state.filters={estado:"",area:"",resp:"",venc:"",q:"",prio:"",mine:"",proy:"",obj:""}; render(); },
  filter:(el)=>{ state.filters[el.dataset.id]=el.value; if(el.tagName==='SELECT')el.classList.toggle('set',!!el.value); paintTasks(); },
  fchip:(el)=>{ const k=el.dataset.k; state.filters[k]=state.filters[k]?'':'1'; el.classList.toggle('on',!!state.filters[k]); paintTasks(); },
  lgroup:(el)=>{ state.lgroup=el.value; paintTasks(); },
  exportTasksXlsx:()=>exportTasksXlsx(),
  homeTab:(el)=>{ state.homeTab=el.dataset.id; render(); },
  hcalDay:(el)=>{ state.hcalSel=el.dataset.id; render(); },
  hcalNav:(el)=>{ const b=state.hcalM||today().slice(0,7); const [y,m]=b.split("-").map(Number); const d=new Date(y,m-1+(+el.dataset.id),1); state.hcalM=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); render(); },
  homePlanHoy:(el)=>{ const t=taskById(el.dataset.id); if(!t)return; if(assignToDay(t.id,today())){ logT(t,'data','Sumada al plan de hoy'); scheduleSaveTask(t.id); toast(taskCode(t)+" sumada al plan de hoy"); } else toast("Ya estaba en el plan de hoy"); render(); },
  homeDescartar:(el)=>{ const t=taskById(el.dataset.id); if(!t)return; setField(t.id,'status','desc'); toast(taskCode(t)+" descartada · se recupera desde «Ver cerradas»"); render(); },
  pospAll:()=>{ state.pospAll=!state.pospAll; render(); },
  homeProy:(el)=>{ state.view='proyectos'; state.proySel=el.dataset.id; state.proyTab='tareas'; render(); scrollTopPage(); },
  homeDone:(el)=>{ const t=taskById(el.dataset.id); if(!t)return; setField(t.id,'status','comp'); toast(taskCode(t)+" completada"); },
  homeReu:(el)=>{ const r=getReu(el.dataset.id); if(!r)return; go(r.area==='mesa'?'mesa':r.area); if(r.area!=='mesa')state.secTab='reu'; state.reuSel=r.id; render(); },
  homeVenc:(el)=>{ go(el.dataset.id); state.secTab='venc'; render(); },
  homeBlocks:()=>{ state.view='tareas'; state.taskView='bloques'; state.blocksDate=today(); render(); },
  group:(el)=>{ state.group=el.value; paintTasks(); },
  toggleDone:()=>{ state.showDone=!state.showDone; render(); },
  addTask:()=>addTask(),
  sort:(el)=>{ const c=el.dataset.id,s=state.sort; if(s.col===c)s.dir=s.dir==='asc'?'desc':'asc'; else{s.col=c;s.dir='asc';} paintTasks(); },
  open:(el)=>openTask(el.dataset.id),
  setF:(el)=>setField(el.dataset.id,el.dataset.f,el.value),
  // objetivos
  openObj:(el)=>openObj(el.dataset.id),
  backObj:()=>{ state.objSel=null; render(); },
  addObj:()=>addObjetivo(),
  objArea:(el)=>{ state.objFilterArea=el.value; render(); },
  objF:(el)=>{ const o=getObjById(state.objSel); o[el.dataset.f]=el.value; scheduleSaveObj(o.id); if(el.dataset.f==='name'){} else render(); },
  ind:(el)=>{ const o=getObjById(state.objSel); o.indicators[+el.dataset.i][el.dataset.f]=el.value; scheduleSaveObj(o.id); },
  addInd:()=>{ const o=getObjById(state.objSel); o.indicators.push({name:"",unit:"",base:"",target:"",current:""}); scheduleSaveObj(o.id); render(); },
  delInd:(el)=>{ const o=getObjById(state.objSel); o.indicators.splice(+el.dataset.i,1); scheduleSaveObj(o.id); render(); },
  planName:(el)=>{ const o=getObjById(state.objSel); o.plan[+el.dataset.i].name=el.value; scheduleSaveObj(o.id); },
  planResp:(el)=>{ const o=getObjById(state.objSel); o.plan[+el.dataset.i].resp=el.value; scheduleSaveObj(o.id); },
  addPlan:()=>{ const o=getObjById(state.objSel); o.plan.push({name:"",resp:"",months:{}}); scheduleSaveObj(o.id); render(); },
  delPlan:(el)=>{ const o=getObjById(state.objSel); o.plan.splice(+el.dataset.i,1); scheduleSaveObj(o.id); render(); },
  cycle:(el)=>{ const o=getObjById(state.objSel),i=+el.dataset.i,m=el.dataset.m,order=["","pend","proc","cump"]; const cur=o.plan[i].months[m]||""; const nx=order[(order.indexOf(cur)+1)%order.length]; if(nx)o.plan[i].months[m]=nx; else delete o.plan[i].months[m]; scheduleSaveObj(o.id); render(); },
  newTaskObj:(el)=>newTaskForObj(el.dataset.id),
  revMonth:(el)=>{ state.objReviewMonth=el.value; state.justSavedReview=null; render(); },
  loadRev:(el)=>{ state.objReviewMonth=el.dataset.m; state.justSavedReview=null; render(); },
  delRev:(el,e)=>{ e.stopPropagation(); const o=getObjById(state.objSel); o.reviews=o.reviews.filter(r=>r.month!==el.dataset.m); scheduleSaveObj(o.id); render(); },
  saveRev:()=>saveReview(),
  taskFromNext:()=>taskFromNextStep(),
  // secciones operativas
  secTab:(el)=>{ state.secTab=el.dataset.id; state.reuSel=null; state.secScEdit=false; render(); if(el.dataset.id==='sgc' && !state.calLoaded && !state.calLoading) loadCalidad(); if(el.dataset.id==='cierres' && !state.admLoaded && !state.admLoading) loadAdmin(); },
  calReload:()=>loadCalidad(),
  calExportPdf:()=>exportHallazgosPdf(),
  admReload:()=>loadAdmin(),
  admPick:(el)=>{ state.admCierreSel=el.dataset.id; render(); },
  secScEdit:()=>{ state.secScEdit=!state.secScEdit; render(); },
  scAddSec:(el)=>{ state.shortcuts.push({ic:"🔗",label:"Nuevo acceso",url:"#",section:el.dataset.id}); scheduleSaveSettings(); render(); },
  reuView:(el)=>{ state.reuView=el.dataset.id; render(); },
  addTaskSec:(el)=>addTaskForSection(el.dataset.id),
  vencAdd:(el)=>addVenc(el.dataset.id),
  vencF:(el)=>{ const v=getVenc(el.dataset.id); if(!v)return; v[el.dataset.f]=el.value; scheduleSaveVenc(v.id); if(el.tagName==='SELECT'||el.type==='date')render(); },
  vencToggle:(el)=>toggleVenc(el.dataset.id),
  vencDel:(el)=>{ const id=el.dataset.id; state.vencimientos=state.vencimientos.filter(v=>v.id!==id); deleteVencDb(id); render(); },
  vencFilter:(el)=>{ state.vencFilter[el.dataset.id]=el.value; render(); },
  finAdd:()=>addFinPago(),
  finDel:(el)=>delFinPago(el.dataset.id),
  finF:(el)=>{ const p=getFinPago(el.dataset.id); if(!p)return; const f=el.dataset.f; p[f]=(f==='importeArs'||f==='tc')?parseArsNumber(el.value):el.value; scheduleSaveFinPago(p.id); render(); },
  finFilter:(el)=>{ state.finFilters[el.dataset.id]=el.value; render(); },
  finFilterClear:()=>{ state.finFilters={concepto:"",estado:"",desde:"",hasta:"",q:""}; render(); },
  finGroup:(el)=>{ state.finGroup=el.dataset.id; render(); },
  finTCSet:(el)=>{ const v=el.value===''?0:parseFloat(el.value); state.finTC=isNaN(v)?0:v; state.finPagos.forEach(p=>{ p.tc=state.finTC; scheduleSaveFinPago(p.id); }); scheduleSaveSettings(); render(); },
  finExportXlsx:()=>exportFinXlsx(),
  finExportPdf:()=>exportFinPdf(),
  reuNew:(el)=>addReunion(el.dataset.id),
  reuNewAll:()=>{ const ar=($("#reuNewArea")||{}).value||'admin'; go(ar); if(ar!=='mesa')state.secTab='reu'; addReunion(ar); },
  reuAllArea:(el)=>{ state.reuAllArea=el.value; render(); },
  reuAllQ:(el)=>{ state.reuAllQ=el.value; clearTimeout(timers.reuQ); timers.reuQ=setTimeout(()=>{ render(); const i=document.querySelector('[data-act=reuAllQ]'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } },350); },
  reuOpen:(el)=>{ state.reuSel=el.dataset.id; render(); },
  reuBack:()=>{ state.reuSel=null; render(); },
  reuDel:(el)=>{ const id=el.dataset.id; state.reuniones=state.reuniones.filter(x=>x.id!==id); deleteReuDb(id); state.reuSel=null; render(); },
  reuF:(el)=>{ const r=getReu(state.reuSel); if(!r)return; r[el.dataset.f]=el.value; scheduleSaveReu(r.id); },
  reuCompTxt:(el)=>{ const r=getReu(state.reuSel); if(!r)return; r.compromisos[+el.dataset.i].t=el.value; scheduleSaveReu(r.id); },
  reuCompChk:(el)=>{ const r=getReu(state.reuSel); if(!r)return; readReuForm(r); r.compromisos[+el.dataset.i].done=el.checked; scheduleSaveReu(r.id); render(); },
  reuCompDel:(el)=>{ const r=getReu(state.reuSel); if(!r)return; readReuForm(r); r.compromisos.splice(+el.dataset.i,1); scheduleSaveReu(r.id); render(); },
  reuCompAdd:(el,e)=>{ if(e.key!=='Enter')return; const v=el.value.trim(); if(!v)return; const r=getReu(state.reuSel); if(!r)return; readReuForm(r); r.compromisos.push({t:v,done:false,taskId:null,resp:'',due:''}); saveReuNow(r.id); render(); setTimeout(()=>{const n=$("#reu_newcomp"); if(n)n.focus();},10); },
  reuCompTask:(el)=>taskFromCompromiso(+el.dataset.i),
  mesaTab:(el)=>{ state.mesaTab=el.dataset.id; render(); },
  calView:(el)=>{ state.calView=el.dataset.id; paintCalendar(); },
  calNav:(el)=>calShift(el.dataset.id),
  calRefresh:()=>{ state.calLoaded=false; loadCalendar(true); },
  calCancelEdit:()=>{ state.calEditing=false; render(); },
  calSettings:()=>{ state.calEditing=true; render(); },
  calSave:()=>{ const el=$("#calUrlInput"); if(!el)return; state.calUrls=el.value.split("\n").map(s=>s.trim()).filter(Boolean); state.calEditing=false; state.calLoaded=false; state.calError=""; scheduleSaveSettings(); render(); if(state.calUrls.length&&state.calLayers.google)loadCalendar(true); },
  calLayer:(el)=>{ const k=el.dataset.id; state.calLayers={...state.calLayers,[k]:!state.calLayers[k]}; if(k==="google"&&state.calLayers.google&&state.calUrls.length&&!state.calLoaded)loadCalendar(); const bar=document.querySelector(".cal-layers"); if(bar){ bar.outerHTML=calLayerBar(); const nb=document.querySelector(".cal-layers"); if(nb)nb.querySelectorAll("[data-act]").forEach(x=>{ const h=ACTIONS[x.dataset.act]; if(h)x.onclick=e=>h(x,e); }); } paintCalendar(); },
  calDay:(el)=>{ state.calDaySel=(state.calDaySel===el.dataset.id)?null:el.dataset.id; paintCalendar(); },
  calDayClose:()=>{ state.calDaySel=null; paintCalendar(); },
  calGo:(el)=>{ const t=el.dataset.t; const id=el.dataset.id, area=el.dataset.area;
    if(t==="evt"){ openEventoEditor(id); return; }
    if(t==="task"){ state.view="tareas"; render(); setTimeout(()=>openModal(id),30); return; }
    if(t==="bloque"){ const b=getBloque(id); if(b){ state.view="tareas"; state.taskView="bloques"; state.blocksDate=b.fecha; } render(); return; }
    if(t==="reu"){ state.reuSel=id; if(area==="mesa"){ state.view="mesa"; } render(); return; }
    if(t==="venc"){ state.view=area||"admin"; render(); return; }
  },
  evtNew:(el)=>{ if(el&&el.dataset.id)state.calDaySel=el.dataset.id; openEventoEditor(null); },
  evtF:(el)=>{ if(!state._evtDraft)return; state._evtDraft[el.dataset.f]=el.value; },
  evtColor:(el)=>{ if(!state._evtDraft)return; state._evtDraft.color=el.dataset.c; document.querySelectorAll(".evt-sw").forEach(s=>s.classList.toggle("on",s.dataset.c===el.dataset.c)); },
  evtColorClose:()=>{},
  evtClose:()=>{ closeModal(); },
  evtSave:()=>{ const d=state._evtDraft; if(!d){ closeModal(); return; }
    ["titulo","fecha","inicio","fin","nota"].forEach(f=>{ const el=$("#evt_"+({titulo:"tit",fecha:"fec",inicio:"ini",fin:"fin",nota:"nota"}[f])); if(el)d[f]=el.value; });
    if(!d.titulo.trim()){ toast("Poné un título al evento."); return; }
    if(!d.fecha){ toast("Elegí una fecha."); return; }
    const existing=getEvento(d.id);
    if(existing){ Object.assign(existing,d); } else { state.eventos.push({...d}); }
    saveEventoNow(d.id); state._evtDraft=null; closeModal();
  },
  evtDel:(el)=>{ const id=el.dataset.id; if(!confirm("¿Eliminar este evento?"))return; state.eventos=state.eventos.filter(e=>e.id!==id); deleteEventoDb(id); state._evtDraft=null; closeModal(); },
  mesaFiltro:(el)=>{ state.mesaFiltro=el.dataset.id||""; render(); },
  mesaNew:()=>addMesaReunion(),
  mesaBack:()=>{ state.reuSel=null; render(); },
  mesaPart:(el)=>mesaTogglePart(el.dataset.p),
  mesaCompResp:(el)=>{ const r=getReu(state.reuSel); if(!r)return; readReuForm(r); r.compromisos[+el.dataset.i].resp=el.value; scheduleSaveReu(r.id); render(); },
  mesaCompDue:(el)=>{ const r=getReu(state.reuSel); if(!r)return; readReuForm(r); r.compromisos[+el.dataset.i].due=el.value; scheduleSaveReu(r.id); render(); },
  foroAdd:()=>foroAdd(),
  foroDel:(el)=>foroDel(el.dataset.i),
  foroF:(el)=>{ const i=+el.dataset.i; const f=foros().slice(); f[i]={...f[i],[el.dataset.f]:el.value}; state.foros=f; scheduleSaveSettings(); if(el.dataset.f==='col')render(); },
  reuUrlAdd:(el,e)=>{ if(e.key!=='Enter')return; const v=el.value.trim(); if(!v)return; const r=getReu(state.reuSel); if(!r)return; readReuForm(r); r.urls=r.urls||[]; r.urls.push({label:v,url:v}); saveReuNow(r.id); render(); setTimeout(()=>{const n=$("#reu_newurl"); if(n)n.focus();},10); },
  reuUrlDel:(el)=>{ const r=getReu(state.reuSel); if(!r)return; readReuForm(r); r.urls.splice(+el.dataset.i,1); scheduleSaveReu(r.id); render(); },
  reuFileOpen:(el)=>{ const r=getReu(state.reuSel); if(!r)return; const f=r.archivos[+el.dataset.i]; if(f&&f.path)openFile(f.path); },
  reuFileDel:async(el)=>{ const r=getReu(state.reuSel); if(!r)return; readReuForm(r); const f=r.archivos[+el.dataset.i]; if(f&&f.path)await removeStorage(f.path); r.archivos.splice(+el.dataset.i,1); scheduleSaveReu(r.id); render(); },
  reuFileUp:async(el)=>{ const f=el.files&&el.files[0]; if(!f)return; const r=getReu(state.reuSel); if(!r)return; readReuForm(r); const busy=$("#reu_busy"); if(busy)busy.style.display="inline"; const up=await uploadFile(f); if(busy)busy.style.display="none"; if(up){ r.archivos=r.archivos||[]; r.archivos.push(up); scheduleSaveReu(r.id); render(); } },
  docAdd:(el)=>addDoc(el.dataset.id),
  docF:(el)=>{ const d=getDoc(el.dataset.id); if(!d)return; d[el.dataset.f]=el.value; scheduleSaveDoc(d.id); if(el.type==='date')render(); },
  docDel:async(el)=>{ const d=getDoc(el.dataset.id); if(d){ for(const f of (d.files||[])) await removeStorage(f.path); } state.documentos=state.documentos.filter(x=>x.id!==el.dataset.id); deleteDocDb(el.dataset.id); render(); },
  docFileOpen:(el)=>{ const d=getDoc(el.dataset.id); if(!d)return; const f=d.files[+el.dataset.i]; if(f&&f.path)openFile(f.path); },
  docFileDel:async(el)=>{ const d=getDoc(el.dataset.id); if(!d)return; const f=d.files[+el.dataset.i]; if(f&&f.path)await removeStorage(f.path); d.files.splice(+el.dataset.i,1); scheduleSaveDoc(d.id); render(); },
  docFileUp:async(el)=>{ const f=el.files&&el.files[0]; if(!f)return; const d=getDoc(el.dataset.id); if(!d)return; const up=await uploadFile(f); if(up){ d.files=d.files||[]; d.files.push(up); scheduleSaveDoc(d.id); render(); } },
  // config
  cfgAdd:(el)=>cfgAdd(el.dataset.kind),
  cfgAddKey:(el,e)=>{ if(e.key==='Enter')cfgAdd(el.dataset.kind); },
  cfgDel:(el)=>cfgDel(el.dataset.kind,+el.dataset.i),
  scF:(el)=>{ state.shortcuts[+el.dataset.i][el.dataset.f]=el.value; scheduleSaveSettings(); },
  scAdd:()=>{ state.shortcuts.push({ic:"🔗",label:"Nuevo acceso",url:"#",section:"dashboard"}); scheduleSaveSettings(); render(); },
  scDel:(el)=>{ state.shortcuts.splice(+el.dataset.i,1); scheduleSaveSettings(); render(); },
  theme:(el)=>{ applyTheme(el.dataset.k); scheduleSaveSettings(); render(); },
  // bloques del día
  blkAdd:()=>addBloque(),
  blkView:(el)=>{ state.blkView=el.dataset.id; state.blkOpen=null; scheduleSaveSettings(); paintTasks(); },
  blkToggle:(el)=>{ state.blkOpen=state.blkOpen===el.dataset.id?null:el.dataset.id; paintTasks(); },
  blkClose:()=>openCierreDia(),
  blkExportXlsx:()=>exportDiaXlsx(),
  blkExportPdf:()=>exportDiaPdf(),
  cierreMove:()=>cierreMoverPendientes(),
  cierreClose:()=>{ closeModal(); },
  revSemanal:()=>openRevisionSemanal(),
  blkDate:(el)=>{ state.blocksDate=el.value||today(); state.blockPick=null; paintTasks(); },
  blkDay:(el)=>{ if(!state.blocksDate)state.blocksDate=today(); if(el.dataset.id==='today'){ state.blocksDate=today(); } else { const d=new Date(state.blocksDate+"T00:00"); d.setDate(d.getDate()+(el.dataset.id==='next'?1:-1)); state.blocksDate=d.toISOString().slice(0,10); } state.blockPick=null; render(); },
  blkF:(el)=>{ const b=getBloque(el.dataset.id); if(!b)return; b[el.dataset.f]=el.value; scheduleSaveBloque(b.id); if(el.type==='time')paintTasks(); },
  blkDel:(el)=>{ const id=el.dataset.id; const b=getBloque(id); if(b&&(b.tareas.length||b.nombre&&b.nombre!=='Nuevo bloque')){ if(!confirm("¿Eliminar este bloque? Las tareas no se borran, solo salen del bloque."))return; } state.bloques=state.bloques.filter(x=>x.id!==id); deleteBloqueDb(id); if(state.blockPick===id)state.blockPick=null; paintTasks(); },
  blkCopyPrev:()=>copyPrevBloques(),
  blkPick:(el)=>{ state.blockPick=el.dataset.id; state._blkQ=""; paintTasks(); },
  blkPickCancel:()=>{ state.blockPick=null; state._blkQ=""; paintTasks(); },
  blkPickSearch:(el)=>{ state._blkQ=el.value; paintTasks(); },
  blkPickAdd:(el)=>{ const b=getBloque(el.dataset.b); if(!b)return; if(!b.tareas.includes(el.dataset.t))b.tareas.push(el.dataset.t); scheduleSaveBloque(b.id); state._blkQ=""; paintTasks(); },
  blkTaskDel:(el)=>{ const b=getBloque(el.dataset.b); if(!b)return; b.tareas=b.tareas.filter(x=>x!==el.dataset.t); scheduleSaveBloque(b.id); paintTasks(); },
};
/* fix: objF for name should not re-render (perdería foco). Re-render solo para selects. */
ACTIONS.objF=(el)=>{ const o=getObjById(state.objSel); o[el.dataset.f]=el.value; scheduleSaveObj(o.id); if(el.tagName==="SELECT")render(); };

function openObj(id){ state.view='objetivos'; state.objRevView=false; state.objSel=id; state.objReviewMonth=CUR; state.justSavedReview=null; render(); }
function addObjetivo(){ const o=newObjetivo("OBJ"+(state.objetivos.length+1),"Nuevo objetivo"); state.objetivos.push(o); saveObjNow(o.id); openObj(o.id); }
function saveReview(){
  const o=getObjById(state.objSel); const ym=state.objReviewMonth||CUR;
  const r={ month:ym, estado:$("#rv_estado").value, logros:$("#rv_logros").value, problemas:$("#rv_problemas").value, ejecucion:$("#rv_ejecucion").value, proximo:$("#rv_proximo").value, fecha:$("#rv_fecha").value, respProximo:$("#rv_respProximo").value, decisiones:$("#rv_decisiones").value, hechaPor:$("#rv_hechaPor").value };
  const idx=o.reviews.findIndex(x=>x.month===ym); if(idx>=0)o.reviews[idx]=r; else o.reviews.push(r);
  o.status=r.estado; state.justSavedReview=ym; saveObjNow(o.id); render(); toast("Revisión guardada");
}
function taskFromNextStep(){
  const o=getObjById(state.objSel); const titulo=$("#rv_proximo").value.trim(); if(!titulo){ toast("Escribí el próximo paso primero"); return; }
  const t={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:"",log:[logEntry("new","Creada desde la revisión del objetivo")],title:titulo,status:"sin",due:$("#rv_fecha").value||"",area:o.area||"",resp:$("#rv_respProximo").value||"",obj:o.tag,url:"",file:null,detail:"",recur:"",subs:[]};
  state.tasks.unshift(t); saveTaskNow(t.id); render(); toast("Tarea creada");
}
function cfgAdd(kind){
  if(kind==='area'){ const v=$("#cfgArea").value.trim(); if(v&&!state.areas.includes(v)){ state.areas.push(v); scheduleSaveSettings(); } }
  if(kind==='resp'){ const v=$("#cfgResp").value.trim(); if(v&&!state.responsables.includes(v)){ state.responsables.push(v); scheduleSaveSettings(); } }
  if(kind==='obj'){ const tag=$("#cfgObjTag").value.trim().toUpperCase(); const nm=$("#cfgObjName").value.trim(); if(tag&&nm){ const o=newObjetivo(tag,nm); state.objetivos.push(o); saveObjNow(o.id); } }
  if(kind==='finConcepto'){ const v=$("#cfgFinConcepto").value.trim(); if(v&&!state.finConceptos.includes(v)){ state.finConceptos.push(v); scheduleSaveSettings(); } }
  render();
}
function cfgDel(kind,i){
  if(kind==='area'){ state.areas.splice(i,1); scheduleSaveSettings(); }
  if(kind==='resp'){ state.responsables.splice(i,1); scheduleSaveSettings(); }
  if(kind==='obj'){ const o=state.objetivos[i]; state.objetivos.splice(i,1); if(o)deleteObjDb(o.id); }
  if(kind==='finConcepto'){ state.finConceptos.splice(i,1); scheduleSaveSettings(); }
  render();
}

/* ============================================================
   Autenticación / arranque
   ============================================================ */
let signupMode=false;
function authMsg(text,kind){ const m=$("#authMsg"); m.className="auth-msg "+(kind||""); m.textContent=text||""; }
function refreshAuthUI(){
  $("#authBtn").textContent = signupMode ? "Crear cuenta" : "Iniciar sesión";
  $("#authSub").textContent = signupMode ? "Creá tu cuenta para empezar" : "Iniciá sesión para continuar";
  $("#authAlt").innerHTML = signupMode
    ? '¿Ya tenés cuenta? <a id="authToggle">Iniciar sesión</a>'
    : '¿No tenés cuenta? <a id="authToggle">Crear una</a>';
  $("#authToggle").onclick=()=>{ signupMode=!signupMode; authMsg(""); refreshAuthUI(); };
}
function setupAuthUI(){
  refreshAuthUI();
  $("#authBtn").onclick=doAuth;
  $("#authPass").onkeydown=e=>{ if(e.key==='Enter')doAuth(); };
}
async function doAuth(){
  if(!CONFIGURED){ authMsg("Falta configurar config.js con tu proyecto de Supabase.","err"); return; }
  const email=$("#authEmail").value.trim(), password=$("#authPass").value;
  if(!email||!password){ authMsg("Completá email y contraseña.","err"); return; }
  authMsg("Procesando…");
  if(signupMode){
    const {error}=await sb.auth.signUp({email,password});
    if(error){ authMsg(error.message,"err"); return; }
    authMsg("Cuenta creada. Si pide confirmar por email, revisá tu casilla. Si no, ya podés iniciar sesión.","ok");
  } else {
    const {error}=await sb.auth.signInWithPassword({email,password});
    if(error){ authMsg(error.message,"err"); return; }
  }
}
function showAuth(){ booted=false; $("#app").style.display="none"; $("#auth").style.display="flex"; }
async function enterApp(){
  $("#auth").style.display="none"; $("#app").style.display="flex";
  if(booted) return; booted=true;
  try{ await loadAll(); }catch(err){ toast("Error cargando datos: "+err.message); }
  render(); checkHash();
}
function updateSideFoot(email){
  const nm=(email||"").split("@")[0]; state.userFirst=(nm.split(/[._-]/)[0]||"").replace(/^./,c=>c.toUpperCase()); const ini=nm.split(/[._-]/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join("")||"?";
  $("#sideFoot").innerHTML=`<div class="sf-av">${esc(ini)}</div><span class="who" title="${esc(email)}">${esc(nm)}<small>${esc(email.split("@")[1]||"")}</small></span>
    <button class="sf-ic" id="goCfg" title="Configuración"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>
    <button class="sf-ic" id="logout" title="Cerrar sesión"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></button>`;
  $("#goCfg").onclick=()=>go("config"); $("#logout").onclick=()=>sb.auth.signOut();
  $("#goCfg").classList.toggle("on",state.view==="config");
}

function setupShell(){
  document.querySelectorAll("#fsSeg button").forEach(b=>b.onclick=()=>{ setScaleTo(b.dataset.sc); scheduleSaveSettings(); });
  $("#thLight").onclick=()=>{ if(isDarkTheme())applyTheme("claro"); scheduleSaveSettings(); if(state.view==='config')render(); };
  $("#thDark").onclick=()=>{ if(!isDarkTheme())applyTheme("oscuro"); scheduleSaveSettings(); if(state.view==='config')render(); };
  $("#menuBtn").onclick=()=>{ document.body.classList.toggle("nav-open"); syncDock(); };
  $("#drawerScrim").onclick=()=>{ if(document.body.classList.contains("nav-open")){ document.body.classList.remove("nav-open"); syncDock(); } else if(drawerId) closeTask(); };
  $("#overlay").onclick=e=>{ if(e.target.id==="overlay")closeModal(); };
  document.addEventListener("click",e=>{ if(state.navAreasOpen&&!e.target.closest(".ndrop")){ state.navAreasOpen=false; renderNav(); } });
  window.addEventListener("resize",()=>syncDock());
  window.addEventListener("hashchange",checkHash);
  document.addEventListener("keydown",onKey);
  setScaleTo(state.scale);
}
/* Atajos: ↑/↓ (o j/k) recorren la lista y, con la ficha abierta, cambian de tarea · Enter abre · Esc cierra
   / busca · N nueva tarea · U marca o desmarca urgente la tarea abierta */
function onKey(e){
  if($("#overlay").classList.contains("show")||$("#auth").style.display==="flex")return;
  const tg=e.target, typing=/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable;
  if(e.key==="Escape"){
    if(document.body.classList.contains("nav-open")){ document.body.classList.remove("nav-open"); syncDock(); return; }
    if(drawerId){ e.preventDefault(); if(typing)tg.blur(); else{ const id=drawerId; closeTask(); const r=document.querySelector(`.trow[data-id="${id}"]`); if(r)r.focus(); } }
    return;
  }
  if(typing||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==="Enter"&&tg.classList&&tg.classList.contains("trow")){ e.preventDefault(); openTask(tg.dataset.id); return; }
  const dn=e.key==="ArrowDown"||e.key==="j", up=e.key==="ArrowUp"||e.key==="k";
  if((dn||up)&&state.view==="tareas"&&["tabla","kanban"].includes(state.taskView)){
    const ord=state._order||[]; if(!ord.length)return;
    const cur=drawerId||(tg.dataset&&tg.dataset.id); let i=ord.indexOf(cur);
    i=i<0?0:Math.min(ord.length-1,Math.max(0,i+(dn?1:-1))); e.preventDefault();
    if(drawerId) openTask(ord[i]); else { const r=document.querySelector(`.trow[data-id="${ord[i]}"],.kcard[data-id="${ord[i]}"]`); if(r){ r.setAttribute("tabindex","0"); r.focus(); } }
    return;
  }
  if(e.key==="/"&&state.view==="tareas"){ const s=$("#taskSearch"); if(s){ e.preventDefault(); s.focus(); } return; }
  if((e.key==="n"||e.key==="N")&&["tareas","dashboard"].includes(state.view)){ e.preventDefault(); addTask(); return; }
  if((e.key==="u"||e.key==="U")&&drawerId){ const t=taskById(drawerId); if(t&&isOpen(t)){ setField(t.id,"prio",isUrg(t)?"":"alta"); toast(isUrg(t)?"Marcada como urgente":"Se quitó la urgencia"); } }
}

/* ============================================================
PROYECTOS
Proyectos con fases y tareas vinculadas. Las tareas son las mismas de
Seguimiento de tareas (columnas proyecto_id, fase y proy_meta), así que
completar o editar una tarea en cualquiera de las dos vistas la actualiza en ambas.
============================================================ */
var PROY_OK = true;
Object.assign(state, { proyectos:[], proySel:null, proyTab:"tareas", proyFold:{}, proyHideDone:false, proyShowClosed:false });
const PROY_ESTADOS = [["Borrador","var(--tx-dim)","var(--gray-soft)"],["En preparación","var(--blue)","var(--blue-soft)"],["En curso","var(--orange-tx)","var(--orange-soft)"],["Pausado","var(--tx-dim)","var(--gray-soft)"],["Cerrado","var(--green-tx)","var(--green-soft)"]];
const PROY_DIF = ["","Baja","Media","Alta","Solo apoyo"];
const PROY_COLORS = ["#0f6e6a","#3a74c9","#d98a1b","#2e9e6b","#c4507e","#7b5fd0","#b06a3c","#0C447C"];
const proyEstMeta = k => PROY_ESTADOS.find(x=>x[0]===k) || PROY_ESTADOS[0];
const proyPill = k => { const m=proyEstMeta(k); return `<span class="pj-pill" style="color:${m[1]};background:${m[2]}">${esc(k||"Borrador")}</span>`; };
const proyById = id => state.proyectos.find(p=>p.id===id);
const proyTasks = p => state.tasks.filter(t=>t.proyecto_id===p.id);
const proyActivo = p => p.estado!=="Cerrado";
const dmy = d => d ? new Date(d+"T00:00").toLocaleDateString("es-AR",{day:"numeric",month:"short"}).replace(".","") : "—";

/* % realizado = tareas completadas / tareas del proyecto (las descartadas no cuentan) */
function proyStats(p, list){
  const ts = list || proyTasks(p);
  const valid = ts.filter(t=>t.status!=="desc");
  const done = valid.filter(t=>t.status==="comp").length;
  const proc = valid.filter(t=>t.status==="proc").length;
  const over = valid.filter(t=>isOpen(t)&&t.due&&t.due<today()).length;
  const total = valid.length;
  return { total, done, proc, over, open: total-done, pct: total?Math.round(done/total*100):0 };
}
function proyFaseActual(p){
  const fs=p.fases||[]; if(!fs.length) return null; const t0=today();
  const cur=fs.find(f=>f.inicio&&f.fin&&f.inicio<=t0&&t0<=f.fin); if(cur) return cur;
  if(fs[0].inicio&&t0<fs[0].inicio) return fs[0];
  const ts=proyTasks(p); return fs.find(f=>ts.some(t=>t.fase===f.id&&isOpen(t))) || fs[fs.length-1];
}
function proyWeeks(p){
  if(!p.inicio||!p.fin) return null;
  const tot=Math.max(1,Math.ceil((daysBetween(p.inicio,p.fin)+1)/7));
  const cur=Math.min(tot,Math.max(0,Math.floor(daysBetween(p.inicio,today())/7)+1));
  return {tot,cur};
}
function daysBetween(a,b){ return Math.round((new Date(b+"T00:00")-new Date(a+"T00:00"))/864e5); }
function nextProyCode(){ const ns=state.proyectos.map(p=>+((p.code||"").match(/(\d+)/)||[0,0])[1]); return "P-"+String((ns.length?Math.max(...ns):0)+1).padStart(2,"0"); }

/* ---------- Persistencia ---------- */
function serProy(p){ return {id:p.id,user_id:UID,code:p.code||null,nombre:p.nombre||"",descripcion:p.descripcion||null,area:p.area||null,responsable:p.responsable||null,estado:p.estado||"Borrador",inicio:p.inicio||null,fin:p.fin||null,fases:p.fases||[],agentes:p.agentes||[],condiciones:p.condiciones||[],requisitos:p.requisitos||[],bitacora:p.bitacora||[],files:p.files||[],ahorro:p.ahorro===""||p.ahorro==null?null:Number(p.ahorro)}; }
function deProy(r){ return {id:r.id,code:r.code||"",nombre:r.nombre||"",descripcion:r.descripcion||"",area:r.area||"",responsable:r.responsable||"",estado:r.estado||"Borrador",inicio:r.inicio||"",fin:r.fin||"",fases:r.fases||[],agentes:r.agentes||[],condiciones:r.condiciones||[],requisitos:r.requisitos||[],bitacora:r.bitacora||[],files:r.files||[],ahorro:r.ahorro!=null?Number(r.ahorro):""}; }
async function loadProyectos(){
  const {data,error}=await sb.from("proyectos").select("*").eq("user_id",UID).order("inserted_at",{ascending:true});
  if(error){ if(/relation|does not exist|schema cache/i.test(error.message)){ PROY_OK=false; toast("Falta correr la migración de Proyectos en Supabase."); } state.proyectos=[]; return; }
  state.proyectos=(data||[]).map(deProy);
}
function scheduleSaveProy(id){ if(!db())return; clearTimeout(timers["p"+id]); timers["p"+id]=setTimeout(()=>saveProyNow(id),500); }
async function saveProyNow(id){ if(!db())return; const p=proyById(id); if(!p)return; const {error}=await sb.from("proyectos").upsert(serProy(p)); if(error)toast("No se pudo guardar el proyecto: "+error.message); }
async function deleteProyDb(id){ if(!db())return; const {error}=await sb.from("proyectos").delete().eq("id",id); if(error)toast("No se pudo borrar: "+error.message); }

/* ---------- Encabezado ---------- */
function proyCrumb(){ const p=state.proySel&&proyById(state.proySel); return p?`<span class="crumb">Proyectos / </span>${esc(p.code||p.nombre)}`:"Proyectos"; }
function proySubtitle(){
  const p=state.proySel&&proyById(state.proySel);
  if(p){ const s=proyStats(p); return ` · ${s.pct}% realizado · ${s.done} de ${s.total} tareas${s.over?` · <b>${s.over} vencida${s.over===1?'':'s'}</b>`:''}`; }
  const act=state.proyectos.filter(proyActivo).length; return ` · ${act} proyecto${act===1?'':'s'} activo${act===1?'':'s'}`;
}
function proyTopActions(){
  const p=state.proySel&&proyById(state.proySel);
  if(p) return `<button class="btn-ghost" data-act="proyVerTareas">☑ <span class="lbl">Ver en Seguimiento</span></button><button class="btn-primary" data-act="proyAddTask" data-fase="">＋ <span class="lbl">Tarea al proyecto</span></button>`;
  return `<button class="btn-primary" data-act="proyNew">＋ <span class="lbl">Nuevo proyecto</span></button>`;
}

/* ---------- Vistas ---------- */
function viewProyectos(){
  if(!PROY_OK) return `<div class="placeholder"><div class="pico">◫</div><h2>Proyectos</h2><p>Falta crear la tabla de proyectos en Supabase.</p></div>`;
  const p=state.proySel&&proyById(state.proySel);
  return p?proyDetail(p):proyList();
}
function pctRing(pct,size){
  const r=(size/2)-5, c=2*Math.PI*r, off=c*(1-pct/100), col=pct>=100?'var(--green)':pct>=50?'var(--accent)':pct>0?'var(--orange)':'var(--line)';
  return `<svg class="pj-ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--line-2)" stroke-width="6"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central">${pct}%</text></svg>`;
}
function phaseStrip(p){
  const fs=p.fases||[]; if(!fs.length) return "";
  const ts=proyTasks(p), cur=proyFaseActual(p);
  const w=f=>(f.inicio&&f.fin)?Math.max(1,daysBetween(f.inicio,f.fin)+1):7;
  return `<div class="pj-strip">${fs.map(f=>{ const s=proyStats(p,ts.filter(t=>t.fase===f.id)); return `<div style="flex:${w(f)}" title="${esc(f.nombre)} · ${s.done}/${s.total} tareas"><div class="pj-sbar ${cur&&cur.id===f.id?'cur':''}"><i style="width:${s.pct}%;background:${f.color||'var(--accent)'}"></i></div><span>${esc(f.nombre)}</span></div>`; }).join("")}</div>`;
}
function proyList(){
  const all=state.proyectos, act=all.filter(proyActivo), closed=all.filter(p=>!proyActivo(p));
  const list=state.proyShowClosed?all:act;
  const ts=state.tasks.filter(t=>t.proyecto_id&&act.some(p=>p.id===t.proyecto_id));
  const g=proyStats(null,ts);
  const ahorro=act.reduce((n,p)=>n+(Number(p.ahorro)||0),0);
  const kpis=`<div class="kpis">
<div class="kpi noanim"><div class="kl">Proyectos activos</div><div class="kn">${act.length}<small class="ok">${act.filter(p=>p.estado==='En curso').length} en curso</small></div><div class="kf"><span>${closed.length} cerrado${closed.length===1?'':'s'}</span></div></div>
<div class="kpi noanim"><div class="kl">Realizado (todos los activos)</div><div class="kn">${g.pct}<small class="ok">% · ${g.done} de ${g.total} tareas</small></div>${kpiBar([[g.done,'var(--green)'],[g.proc,'var(--orange)'],[g.total-g.done-g.proc||(!g.total?1:0),'var(--line)']])}</div>
<div class="kpi noanim"><div class="kl">Tareas abiertas${g.over?`<span class="kr">${g.over} vencida${g.over===1?'':'s'}</span>`:''}</div><div class="kn">${g.open}<small class="ok">${g.proc} en proceso</small></div><div class="kf"><span>Se ven también en Seguimiento de tareas</span></div></div>
<div class="kpi noanim"><div class="kl">Ahorro estimado</div><div class="kn">${ahorro?ahorro.toLocaleString("es-AR"):'—'}<small class="ok">${ahorro?'h/mes':''}</small></div><div class="kf"><span>Suma de los proyectos activos</span></div></div>
</div>`;
  const cards=list.map(p=>{
    const s=proyStats(p), f=proyFaseActual(p), wk=proyWeeks(p), fi=f?(p.fases.indexOf(f)+1):0;
    return `<button class="pj-card" data-act="openProy" data-id="${p.id}" style="--pc:${f&&f.color||'var(--accent)'}">
<div class="pj-ch"><div class="pj-tags">${proyPill(p.estado)}${p.area?`<span class="pj-chip"><span class="adot" style="background:${tagColor(p.area)}"></span>${esc(p.area)}</span>`:''}${p.code?`<span class="pj-chip">${esc(p.code)}</span>`:''}</div>${p.responsable?`<span class="avs" style="background:${tagColor(p.responsable)}" title="${esc(p.responsable)}">${esc(p.responsable[0].toUpperCase())}</span>`:''}</div>
<div class="pj-cbody"><div class="pj-cm"><b class="pj-name">${esc(p.nombre||'(sin nombre)')}</b>${p.descripcion?`<span class="pj-desc">${esc(p.descripcion)}</span>`:''}</div>
<div class="pj-pct">${pctRing(s.pct,74)}<small>realizado</small></div></div>
${phaseStrip(p)}
<div class="pj-cf"><span><b>${s.done} de ${s.total}</b> tareas completadas</span>${f?`<span>Fase ${fi} · ${esc(f.nombre)}</span>`:''}${wk?`<span>Semana ${wk.cur} de ${wk.tot}</span>`:''}${s.over?`<span class="r">${s.over} vencida${s.over===1?'':'s'}</span>`:''}<span class="grow"></span><span>${p.inicio?dmy(p.inicio):''}${p.fin?' → '+dmy(p.fin):''}</span></div>
</button>`;
  }).join("");
  const toggle=closed.length?`<button class="fchip ${state.proyShowClosed?'on':''}" data-act="proyShowClosed">Ver cerrados (${closed.length})</button>`:'';
  return `${kpis}<div class="pj-lh"><span><b>${list.length} proyecto${list.length===1?'':'s'}</b>${state.proyShowClosed?'':(list.length===1?' activo':' activos')}</span>${toggle}</div>
<div class="pj-grid">${cards}<button class="pj-card pj-new" data-act="proyNew"><b>＋ Nuevo proyecto</b><span>Cargá fases y tareas; las tareas aparecen también en Seguimiento de tareas.</span></button></div>`;
}
function proyDetail(p){
  const ts=proyTasks(p), s=proyStats(p,ts), f=proyFaseActual(p), wk=proyWeeks(p);
  const req=p.requisitos||[], reqD=req.filter(r=>r.d).length;
  const prox=ts.filter(t=>isOpen(t)&&t.due&&t.due>=today()&&daysUntil(t.due)<=7).length;
  const kpis=`<div class="kpis">
<div class="kpi noanim pj-kpct"><div class="kl">Realizado</div><div class="kn">${s.pct}<small class="ok">% · ${s.done} de ${s.total} tareas completadas</small></div>${kpiBar([[s.done,'var(--green)'],[s.proc,'var(--orange)'],[s.total-s.done-s.proc||(!s.total?1:0),'var(--line)']])}<div class="kf"><span><span class="dot" style="background:var(--green)"></span>${s.done} completadas</span><span><span class="dot" style="background:var(--orange)"></span>${s.proc} en proceso</span></div></div>
<div class="kpi noanim"><div class="kl">Fase actual</div><div class="kn" style="font-size:1.25em">${f?esc(f.nombre):'—'}</div><div class="kf"><span>${f?`Fase ${p.fases.indexOf(f)+1} de ${p.fases.length}`:'Sin fases'}${wk?` · semana ${wk.cur} de ${wk.tot}`:''}</span></div></div>
<div class="kpi noanim"><div class="kl">Vencimientos${s.over?`<span class="kr">${s.over} vencida${s.over===1?'':'s'}</span>`:''}</div><div class="kn">${prox}<small class="ok">en los próximos 7 días</small></div><div class="kf"><span>${p.fin?`Cierre previsto ${dmy(p.fin)}`:'Sin fecha de cierre'}</span></div></div>
<div class="kpi noanim"><div class="kl">Requisitos para iniciar</div><div class="kn">${reqD}<small class="ok">de ${req.length} cumplidos</small></div>${kpiBar([[reqD,'var(--blue)'],[req.length-reqD||(!req.length?1:0),'var(--line)']])}</div>
</div>`;
  const tabs=[["tareas","Tareas",s.total],["plan","Plan",0],["resumen","Resumen",0],["agentes","Agentes y responsables",(p.agentes||[]).length],["cond","Condiciones y requisitos",(p.condiciones||[]).length+req.length],["bitacora","Bitácora",(p.bitacora||[]).length]];
  const tab=state.proyTab;
  const body=tab==="plan"?proyPlan(p):tab==="resumen"?proyResumen(p):tab==="agentes"?proyAgentes(p):tab==="cond"?proyCond(p):tab==="bitacora"?proyBitacora(p):proyTareas(p,ts);
  return `<div class="pj-dh"><button class="btn-ghost btn-sm" data-act="proyBack">← Proyectos</button></div>
<div class="pj-title"><h2>${esc(p.nombre||'(sin nombre)')}</h2>${proyPill(p.estado)}</div>
<div class="pj-sub">${[p.code,p.area,p.responsable?'Responsable '+p.responsable:'',(p.inicio||p.fin)?`${dmy(p.inicio)} → ${dmy(p.fin)}`:''].filter(Boolean).map(esc).join(' · ')}</div>
${kpis}
<div class="utabs">${tabs.map(([k,l,n])=>`<button class="${tab===k?'on':''}" data-act="proyTab" data-id="${k}">${l}${n?` <em class="pj-n">${n}</em>`:''}</button>`).join("")}</div>
${body}`;
}
function proyRow(t){
  const st=stMeta(t.status), op=isOpen(t), [dt,dc]=dueTxt(t), m=t.pmeta||{};
  const done=t.subs.filter(x=>x.d).length, tot=t.subs.length, sub=[];
  if(isUrg(t)&&op) sub.push('<span class="flag">⚑ Urgente</span>');
  if(t.resp) sub.push(esc(t.resp));
  if(tot) sub.push(`<span class="tprog"><i><b style="width:${done/tot*100}%"></b></i>${done}/${tot} · ${Math.round(done/tot*100)}%</span>`);
  if(t.detail) sub.push(`<span class="pj-det">${esc(t.detail.split("\n")[0].slice(0,110))}</span>`);
  const agc=(state.proyectos.find(p=>p.id===t.proyecto_id)?.agentes||[]).find(a=>a.nombre===m.agente||a.nombre==='Agente '+m.agente);
  const difc={Baja:'var(--green)',Media:'var(--orange)',Alta:'var(--red)'}[m.dif]||'var(--tx-faint)';
  return `<div class="pj-row ${op?'':'closed'} ${t.status==='desc'?'desc':''} ${drawerId===t.id?'sel':''}" data-act="open" data-id="${t.id}" tabindex="0">
<button class="pj-chk ${t.status==='comp'?'on':''}" data-act="proyToggle" data-id="${t.id}" title="${t.status==='comp'?'Reabrir':'Marcar completada'}">${t.status==='comp'?'✓':''}</button>
<span class="tcode">${taskCode(t)}</span>
<div class="pj-rm"><div class="ttl">${esc(t.title)}</div>${sub.length?`<div class="tmeta">${sub.join('<span class="sepd">·</span>')}</div>`:''}</div>
<span class="pj-ag">${m.agente?`<span class="pj-chip" style="${agc?`color:${agc.color};border-color:color-mix(in srgb,${agc.color} 35%,transparent);background:color-mix(in srgb,${agc.color} 9%,transparent)`:''}">${esc(m.agente)}</span>`:''}</span>
<span class="pj-dif">${m.dif?`<span class="adot" style="background:${difc}"></span>${esc(m.dif)}`:''}</span>
<span class="pj-h">${m.ahorro!=null&&m.ahorro!==''?esc(String(m.ahorro).replace('.',',')):''}</span>
<span class="tdue ${dc}">${dt}</span><span class="tpill ${st.cls}">${st.label}</span></div>`;
}
function proyTareas(p,ts){
  const fs=p.fases||[], groups=fs.map(f=>[f,ts.filter(t=>t.fase===f.id)]);
  const loose=ts.filter(t=>!fs.some(f=>f.id===t.fase)); if(loose.length||!fs.length) groups.push([{id:"",nombre:"Sin fase",color:"var(--gray)"},loose]);
  const cur=proyFaseActual(p);
  const sortT=(a,b)=>((isOpen(a)?0:1)-(isOpen(b)?0:1))||(a.due||'9999').localeCompare(b.due||'9999')||a.n-b.n;
  const free=state.tasks.filter(t=>!t.proyecto_id&&isOpen(t)).sort((a,b)=>b.n-a.n);
  const head=`<div class="pj-th"><span></span><span>Código</span><span>Tarea</span><span class="pj-ag">Agente</span><span class="pj-dif">Dificultad</span><span class="pj-h">h/mes</span><span>Vencimiento</span><span style="text-align:right">Estado</span></div>`;
  const html=groups.map(([f,items])=>{
    const s=proyStats(p,items), fold=state.proyFold[f.id||'_'], shown=(state.proyHideDone?items.filter(isOpen):items).sort(sortT);
    const fi=fs.indexOf(f);
    return `<div class="pj-gh" style="--fc:${f.color||'var(--accent)'}"><button class="pj-fold" data-act="proyFold" data-id="${f.id||'_'}">${fold?'▸':'▾'}</button><span class="pj-gbar"></span>
<div class="pj-gt"><b>${fi>=0?`Fase ${fi+1} · `:''}${esc(f.nombre)}</b>${f.inicio?` <span>· ${dmy(f.inicio)} – ${dmy(f.fin)}</span>`:''}${cur&&cur.id===f.id?' <span class="pj-cur">Actual</span>':''}</div>
<span class="pj-gs"><span class="pj-mini"><i style="width:${s.pct}%"></i></span>${s.done}/${s.total} · ${s.pct}%</span></div>
${fold?'':shown.map(proyRow).join("")+`<div class="pj-add"><button class="link-btn" data-act="proyAddTask" data-fase="${f.id}">＋ Nueva tarea${fi>=0?' en esta fase':''}</button><select class="pj-link" data-act="proyLink" data-fase="${f.id}"><option value="">Vincular tarea existente…</option>${free.slice(0,300).map(t=>`<option value="${t.id}">${taskCode(t)} · ${esc(t.title.slice(0,70))}</option>`).join("")}</select></div>`}`;
  }).join("");
  return `<div class="pj-tools"><span class="pj-hint">Tildá o abrí una tarea acá o en Seguimiento de tareas: es la misma tarea y se actualiza en los dos lugares.</span><span class="grow"></span><button class="fchip ${state.proyHideDone?'on':''}" data-act="proyHideDone">Ocultar completadas</button></div>
<div class="pj-table">${head}${html}</div>`;
}
function proyPlan(p){
  const fs=p.fases||[];
  let gantt='';
  if(p.inicio&&p.fin&&fs.length){
    const start=new Date(p.inicio+"T00:00"); start.setDate(start.getDate()-((start.getDay()+6)%7));
    const s0=start.toISOString().slice(0,10), weeks=Math.max(1,Math.ceil((daysBetween(s0,p.fin)+1)/7)), span=weeks*7;
    const pos=d=>Math.min(100,Math.max(0,daysBetween(s0,d)/span*100));
    const ts=proyTasks(p);
    const hdr=Array.from({length:weeks},(_,i)=>{ const d=new Date(start); d.setDate(d.getDate()+i*7); return `<div><b>S${i+1}</b> ${d.getDate()} ${d.toLocaleDateString("es-AR",{month:"short"}).replace(".","")}</div>`; }).join("");
    const rows=fs.map(f=>{ if(!f.inicio||!f.fin) return `<div class="pj-gr"><div class="pj-gl">${esc(f.nombre)}</div><div class="pj-gtrack"><span class="pj-gnone">Sin fechas</span></div></div>`;
      const s=proyStats(p,ts.filter(t=>t.fase===f.id)), l=pos(f.inicio), w=Math.max(2,pos(addDays(f.fin,1))-l);
      return `<div class="pj-gr"><div class="pj-gl">${esc(f.nombre)}<small>${s.done}/${s.total} · ${s.pct}%</small></div><div class="pj-gtrack"><div class="pj-gbarx" style="left:${l}%;width:${w}%;--fc:${f.color||'var(--accent)'}" title="${esc(f.detalle||'')}"><i style="width:${s.pct}%"></i><span>${esc(f.detalle||f.nombre)}</span></div></div></div>`; }).join("");
    const tp=pos(today()), showT=today()>=s0&&today()<=addDays(s0,span);
    gantt=`<div class="hcard pj-gantt"><div class="hcard-h"><h3>Plan</h3><span class="pj-hint">${weeks} semanas · la barra se llena con el % realizado de cada fase</span></div>
<div class="pj-gwrap"><div class="pj-gr pj-ghead"><div class="pj-gl"></div><div class="pj-gtrack pj-weeks">${hdr}</div></div>${rows}${showT?`<div class="pj-today" style="left:calc(170px + (100% - 170px) * ${tp/100})"><span>Hoy</span></div>`:''}</div></div>`;
  } else gantt=`<div class="hcard"><div class="hempty" style="padding:18px">Cargá las fechas de inicio y fin del proyecto (en Resumen) y las fechas de cada fase para ver la línea de tiempo.</div></div>`;
  const ed=`<div class="hcard"><div class="hcard-h"><h3>Fases</h3><button class="btn-ghost btn-sm" data-act="proyFaseAdd">＋ Agregar fase</button></div>
<div class="pj-ftable"><div class="pj-fh"><span></span><span>Nombre</span><span>Inicio</span><span>Fin</span><span>Qué incluye</span><span></span></div>
${fs.map((f,i)=>`<div class="pj-fr"><input type="color" value="${esc(f.color||'#0f6e6a')}" data-act="proyFase" data-i="${i}" data-f="color" title="Color"><input class="inp" value="${esc(f.nombre)}" data-act="proyFase" data-i="${i}" data-f="nombre"><input class="inp" type="date" value="${esc(f.inicio||'')}" data-act="proyFase" data-i="${i}" data-f="inicio"><input class="inp" type="date" value="${esc(f.fin||'')}" data-act="proyFase" data-i="${i}" data-f="fin"><input class="inp" value="${esc(f.detalle||'')}" data-act="proyFase" data-i="${i}" data-f="detalle" placeholder="Tareas o entregables de la fase"><button class="dsdel" data-act="proyFaseDel" data-i="${i}" title="Quitar fase">✕</button></div>`).join("")||'<div class="hempty" style="padding:14px">Todavía no hay fases.</div>'}</div></div>`;
  return gantt+ed;
}
function proyResumen(p){
  const opt=(arr,v,empty)=>optionList(arr,v,empty);
  return `<div class="hcard pj-form"><div class="hcard-h"><h3>Datos del proyecto</h3><button class="btn-ghost btn-sm pj-del" data-act="proyDel">Eliminar proyecto</button></div>
<div class="pj-fgrid">
<label class="pj-wide">Nombre<input class="inp" value="${esc(p.nombre)}" data-act="proyF" data-f="nombre"></label>
<label>Código<input class="inp" value="${esc(p.code)}" data-act="proyF" data-f="code"></label>
<label>Estado<select class="inp" data-act="proyF" data-f="estado">${PROY_ESTADOS.map(e=>`<option ${e[0]===p.estado?'selected':''}>${e[0]}</option>`).join("")}</select></label>
<label>Área<select class="inp" data-act="proyF" data-f="area">${opt(state.areas,p.area,'— sin área —')}</select></label>
<label>Responsable<select class="inp" data-act="proyF" data-f="responsable">${opt(state.responsables,p.responsable,'— sin asignar —')}</select></label>
<label>Inicio<input class="inp" type="date" value="${esc(p.inicio)}" data-act="proyF" data-f="inicio"></label>
<label>Fin previsto<input class="inp" type="date" value="${esc(p.fin)}" data-act="proyF" data-f="fin"></label>
<label>Ahorro estimado (h/mes)<input class="inp" type="number" step="0.5" value="${esc(String(p.ahorro??''))}" data-act="proyF" data-f="ahorro"></label>
<label class="pj-wide">Objetivo y alcance<textarea class="inp" rows="5" data-act="proyF" data-f="descripcion">${esc(p.descripcion)}</textarea></label>
</div></div>`;
}
function proyAgentes(p){
  const ts=proyTasks(p), ags=p.agentes||[];
  const cards=ags.map((a,i)=>{ const short=a.nombre.replace(/^Agente\s+/i,''); const mine=ts.filter(t=>{ const g=(t.pmeta||{}).agente||''; return g===a.nombre||g===short; }); const s=proyStats(p,mine); const h=mine.reduce((n,t)=>n+(Number((t.pmeta||{}).ahorro)||0),0);
    return `<div class="hcard pj-agc" style="--fc:${a.color||'var(--accent)'}"><div class="pj-agh"><input class="pj-agn" value="${esc(a.nombre)}" data-act="proyAg" data-i="${i}" data-f="nombre"><input type="color" value="${esc(a.color||'#0f6e6a')}" data-act="proyAg" data-i="${i}" data-f="color"><button class="dsdel" data-act="proyAgDel" data-i="${i}" title="Quitar">✕</button></div>
<input class="inp" value="${esc(a.desc||'')}" placeholder="Qué hace" data-act="proyAg" data-i="${i}" data-f="desc">
<div class="pj-ags"><b>${s.pct}%</b> realizado · ${s.done} de ${s.total} tareas${h?` · ${String(h).replace('.',',')} h/mes`:''}</div><div class="pj-mini big"><i style="width:${s.pct}%;background:var(--fc)"></i></div>
<label class="pj-agl">La persona<input class="inp" value="${esc(a.persona||'')}" placeholder="Qué aprueba o decide" data-act="proyAg" data-i="${i}" data-f="persona"></label>
<div class="pj-agt">${mine.map(t=>`<button class="pj-agtk ${isOpen(t)?'':'done'}" data-act="open" data-id="${t.id}">${t.status==='comp'?'✓ ':''}${esc(t.title)}</button>`).join("")||'<span class="pj-hint">Sin tareas asignadas. Se asignan desde la ficha de la tarea.</span>'}</div></div>`; }).join("");
  return `<div class="pj-tools"><span class="pj-hint">Para cada tarea, el agente o responsable se elige en su ficha (campo “Agente / ejecutor”).</span><span class="grow"></span><button class="btn-ghost btn-sm" data-act="proyAgAdd">＋ Agregar</button></div><div class="pj-aggrid">${cards||'<div class="hcard"><div class="hempty" style="padding:16px">Sin agentes ni responsables cargados.</div></div>'}</div>`;
}
function proyCond(p){
  const cs=p.condiciones||[], rq=p.requisitos||[];
  return `<div class="pj-2col"><div class="hcard"><div class="hcard-h"><h3>Condiciones</h3><button class="btn-ghost btn-sm" data-act="proyCondAdd">＋ Agregar</button></div>
${cs.map((c,i)=>`<div class="pj-cond"><span class="pj-cn">${i+1}</span><div><input class="pj-ct" value="${esc(c.t)}" data-act="proyCondF" data-i="${i}" data-f="t" placeholder="Condición"><textarea class="pj-cd" rows="2" data-act="proyCondF" data-i="${i}" data-f="d" placeholder="Detalle">${esc(c.d||'')}</textarea></div><button class="dsdel" data-act="proyCondDel" data-i="${i}">✕</button></div>`).join("")||'<div class="hempty" style="padding:14px">Sin condiciones.</div>'}</div>
<div class="hcard"><div class="hcard-h"><h3>Requisitos para iniciar <small class="pj-hint">${rq.filter(r=>r.d).length} de ${rq.length}</small></h3><button class="btn-ghost btn-sm" data-act="proyReqAdd">＋ Agregar</button></div>
${rq.map((r,i)=>`<div class="pj-req ${r.d?'done':''}"><button class="pj-chk ${r.d?'on':''}" data-act="proyReq" data-i="${i}">${r.d?'✓':''}</button><input value="${esc(r.t)}" data-act="proyReqT" data-i="${i}"><button class="dsdel" data-act="proyReqDel" data-i="${i}">✕</button></div>`).join("")||'<div class="hempty" style="padding:14px">Sin requisitos.</div>'}</div></div>`;
}
function proyBitacora(p){
  const b=[...(p.bitacora||[])].map((x,i)=>({...x,i})).sort((a,c)=>(c.fecha||'').localeCompare(a.fecha||''));
  return `<div class="hcard"><div class="hcard-h"><h3>Bitácora</h3><span class="pj-hint">Decisiones, avances y notas de cada revisión</span></div>
<div class="pj-logadd"><input class="inp" type="date" id="proyLogD" value="${today()}"><textarea class="inp" id="proyLogTx" rows="2" placeholder="¿Qué pasó o qué se decidió?"></textarea><button class="btn-primary btn-sm" data-act="proyLogAdd">Agregar</button></div>
${b.map(x=>`<div class="pj-log"><span class="pj-ld">${dmy(x.fecha)}</span><div>${esc(x.tx).replace(/\n/g,'<br>')}</div><button class="dsdel" data-act="proyLogDel" data-i="${x.i}">✕</button></div>`).join("")||'<div class="hempty" style="padding:14px">Sin entradas todavía.</div>'}</div>`;
}

/* ---------- Tareas: etiqueta y campos en la ficha ---------- */
function proyChip(t){
  if(!t.proyecto_id) return "";
  const p=proyById(t.proyecto_id); if(!p) return "";
  const fi=(p.fases||[]).findIndex(f=>f.id===t.fase);
  return `<span class="pj-tchip" title="${esc(p.nombre)}${fi>=0?' · '+esc(p.fases[fi].nombre):''}">◫ ${esc((p.code?p.code+' ':'')+(n=>n.length>26?n.slice(0,24).trim()+'…':n)(p.nombre.replace(/^(Proyecto de |Proyecto )/i,'')))}${fi>=0?' · F'+(fi+1):''}</span>`;
}
function proyDrawerFields(t){
  if(!PROY_OK) return "";
  const p=t.proyecto_id&&proyById(t.proyecto_id), m=t.pmeta||{};
  const popts=`<option value="">— ninguno —</option>`+state.proyectos.filter(x=>proyActivo(x)||x.id===t.proyecto_id).map(x=>`<option value="${x.id}" ${x.id===t.proyecto_id?'selected':''}>${esc((x.code?x.code+' · ':'')+x.nombre)}</option>`).join("");
  let html=`<div class="df"><label>Proyecto${p?` <button class="pj-go" data-pgo="${p.id}" title="Abrir proyecto">abrir →</button>`:''}</label><select class="dv ${p?'':'empty'}" data-df="proyecto_id">${popts}</select></div>`;
  if(p){
    html+=`<div class="df"><label>Fase</label><select class="dv ${t.fase?'':'empty'}" data-df="fase"><option value="">— sin fase —</option>${(p.fases||[]).map((f,i)=>`<option value="${f.id}" ${f.id===t.fase?'selected':''}>${i+1} · ${esc(f.nombre)}</option>`).join("")}</select></div>`;
    const ags=[...new Set([...(p.agentes||[]).map(a=>a.nombre.replace(/^Agente\s+/i,'')),'Persona',m.agente].filter(Boolean))];
    html+=`<div class="df"><label>Agente / ejecutor</label><select class="dv ${m.agente?'':'empty'}" data-pm="agente"><option value="">—</option>${ags.map(a=>`<option ${a===m.agente?'selected':''}>${esc(a)}</option>`).join("")}</select></div>`;
    html+=`<div class="df"><label>Dificultad · h/mes</label><div class="pj-dpair"><select class="dv ${m.dif?'':'empty'}" data-pm="dif">${PROY_DIF.map(d=>`<option value="${d}" ${d===(m.dif||'')?'selected':''}>${d||'—'}</option>`).join("")}</select><input class="dv" type="number" step="0.5" placeholder="h/mes" value="${m.ahorro??''}" data-pm="ahorro"></div></div>`;
  }
  return html;
}
function wireProyDrawer(t){
  const el=$("#drawer"); if(!el) return;
  el.querySelectorAll("[data-pm]").forEach(x=>x.onchange=()=>{ const k=x.dataset.pm; let v=x.value; if(k==='ahorro') v=v===''?null:Number(v); t.pmeta={...(t.pmeta||{}),[k]:v}; if(v===null||v==='') delete t.pmeta[k]; scheduleSaveTask(t.id); refreshTasks(); });
  el.querySelectorAll("[data-pgo]").forEach(x=>x.onclick=()=>{ const id=x.dataset.pgo; closeTask(); go("proyectos"); state.proySel=id; state.proyTab="tareas"; render(); });
}
function logProyChange(t,f,a,b){
  if(f==='proyecto_id'){ const pa=proyById(a), pb=proyById(b); logT(t,'data',`Proyecto: ${pa?pa.nombre:'ninguno'} → ${pb?pb.nombre:'ninguno'}`); const fa=pb?proyFaseActual(pb):null; t.fase=fa?fa.id:""; if(!b) t.pmeta={}; return true; }
  if(f==='fase'){ const p=proyById(t.proyecto_id), nm=id=>((p&&p.fases||[]).find(x=>x.id===id)||{}).nombre||'sin fase'; logT(t,'data',`Fase: ${nm(a)} → ${nm(b)}`); return true; }
  return false;
}
/* Nueva tarea con el filtro de proyecto activo: queda vinculada a ese proyecto */
{ const _addTask=addTask; addTask=function(){ _addTask(); const pid=state.view==='tareas'&&state.filters.proy; const t=pid&&taskById(drawerId); const p=pid&&proyById(pid); if(t&&p){ t.proyecto_id=p.id; const fa=proyFaseActual(p); t.fase=fa?fa.id:""; t.pmeta={}; if(!t.area&&p.area)t.area=p.area; scheduleSaveTask(t.id); paintTasks(); renderDrawer(true); } }; }
function proyNewTask(p,fase){
  const t={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:"",log:[logEntry("new","Tarea creada desde el proyecto "+p.nombre)],title:"Nueva tarea",status:"sin",due:"",area:p.area||"",resp:"",obj:"",url:"",file:null,files:[],detail:"",recur:"",subs:[],proyecto_id:p.id,fase:fase||"",pmeta:{}};
  if(!t.fase){ const fa=proyFaseActual(p); t.fase=fa?fa.id:""; }
  const f=(p.fases||[]).find(x=>x.id===t.fase); if(f&&f.fin&&f.fin>=today()) t.due=f.fin;
  state.tasks.unshift(t); saveTaskNow(t.id); render(); openTask(t.id); setTimeout(()=>{ const i=$("#dwTitle"); if(i){ i.focus(); i.select(); } },240);
}

/* ---------- Acciones ---------- */
const curProy = () => state.proySel&&proyById(state.proySel);
const proySave = (p,rerender=true) => { scheduleSaveProy(p.id); if(rerender) render(); };
Object.assign(ACTIONS, {
  openProy:(el)=>{ state.proySel=el.dataset.id; state.proyTab="tareas"; render(); scrollTopPage(); },
  proyBack:()=>{ state.proySel=null; render(); },
  proyTab:(el)=>{ state.proyTab=el.dataset.id; render(); },
  proyShowClosed:()=>{ state.proyShowClosed=!state.proyShowClosed; render(); },
  proyHideDone:()=>{ state.proyHideDone=!state.proyHideDone; render(); },
  proyFold:(el,e)=>{ if(e)e.stopPropagation(); const k=el.dataset.id; state.proyFold[k]=!state.proyFold[k]; render(); },
  proyNew:()=>{ const t0=today(); const p={id:crypto.randomUUID(),code:nextProyCode(),nombre:"Nuevo proyecto",descripcion:"",area:"",responsable:"",estado:"Borrador",inicio:t0,fin:"",fases:[{id:"f1",nombre:"Fase 1",inicio:t0,fin:"",color:PROY_COLORS[0],detalle:""}],agentes:[],condiciones:[],requisitos:[],bitacora:[{fecha:t0,tx:"Proyecto creado."}],files:[],ahorro:""};
    state.proyectos.push(p); saveProyNow(p.id); state.view="proyectos"; state.proySel=p.id; state.proyTab="resumen"; render(); setTimeout(()=>{ const i=document.querySelector('[data-f="nombre"]'); if(i){ i.focus(); i.select(); } },60); },
  proyDel:()=>{ const p=curProy(); if(!p)return; const n=proyTasks(p).length; if(!confirm(`¿Eliminar el proyecto "${p.nombre}"?${n?` Las ${n} tareas no se borran: quedan en Seguimiento de tareas sin proyecto.`:''}`))return;
    proyTasks(p).forEach(t=>{ t.proyecto_id=""; t.fase=""; t.pmeta={}; }); state.proyectos=state.proyectos.filter(x=>x.id!==p.id); deleteProyDb(p.id); state.proySel=null; render(); toast("Proyecto eliminado"); },
  proyF:(el)=>{ const p=curProy(); if(!p)return; const f=el.dataset.f; p[f]=f==='ahorro'?(el.value===''?'':Number(el.value)):el.value; proySave(p, f!=='descripcion'); },
  proyVerTareas:()=>{ const p=curProy(); if(!p)return; state.filters={estado:"",area:"",resp:"",venc:"",q:"",prio:"",mine:"",proy:p.id}; state.showDone=true; go("tareas"); state.taskView="tabla"; render(); },
  proyAddTask:(el)=>{ const p=curProy(); if(p) proyNewTask(p, el.dataset.fase||""); },
  proyLink:(el)=>{ const p=curProy(), t=taskById(el.value); if(!p||!t)return; const prev=t.proyecto_id; t.proyecto_id=p.id; t.fase=el.dataset.fase||""; t.pmeta=t.pmeta||{}; logProyChange(t,'proyecto_id',prev,p.id); t.fase=el.dataset.fase||t.fase; scheduleSaveTask(t.id); render(); toast(taskCode(t)+" vinculada al proyecto"); },
  proyToggle:(el,e)=>{ if(e)e.stopPropagation(); const t=taskById(el.dataset.id); if(!t)return; const to=t.status==='comp'?'sin':'comp'; setField(t.id,'status',to); if(to==='comp')toast(taskCode(t)+" completada"); },
  proyFase:(el)=>{ const p=curProy(); if(!p)return; const f=p.fases[+el.dataset.i]; if(!f)return; f[el.dataset.f]=el.value; proySave(p); },
  proyFaseAdd:()=>{ const p=curProy(); if(!p)return; const ids=p.fases.map(f=>+(f.id||'').replace(/\D/g,'')||0); const last=p.fases[p.fases.length-1]; const ini=last&&last.fin?addDays(last.fin,3):(p.inicio||today());
    p.fases.push({id:"f"+((ids.length?Math.max(...ids):0)+1),nombre:"Fase "+(p.fases.length+1),inicio:ini,fin:"",color:PROY_COLORS[p.fases.length%PROY_COLORS.length],detalle:""}); proySave(p); },
  proyFaseDel:(el)=>{ const p=curProy(); if(!p)return; const f=p.fases[+el.dataset.i]; if(!f)return; const ts=proyTasks(p).filter(t=>t.fase===f.id); if(!confirm(`¿Quitar la fase "${f.nombre}"?${ts.length?` Sus ${ts.length} tareas quedan en el proyecto, sin fase.`:''}`))return;
    ts.forEach(t=>{ t.fase=""; scheduleSaveTask(t.id); }); p.fases.splice(+el.dataset.i,1); proySave(p); },
  proyAg:(el)=>{ const p=curProy(); if(!p)return; const a=p.agentes[+el.dataset.i]; if(!a)return; a[el.dataset.f]=el.value; proySave(p); },
  proyAgAdd:()=>{ const p=curProy(); if(!p)return; p.agentes.push({nombre:"Nuevo responsable",desc:"",persona:"",color:PROY_COLORS[(p.agentes.length+1)%PROY_COLORS.length]}); proySave(p); },
  proyAgDel:(el)=>{ const p=curProy(); if(!p||!confirm("¿Quitar este agente o responsable?"))return; p.agentes.splice(+el.dataset.i,1); proySave(p); },
  proyCondF:(el)=>{ const p=curProy(); if(!p)return; const c=p.condiciones[+el.dataset.i]; if(!c)return; c[el.dataset.f]=el.value; proySave(p,false); },
  proyCondAdd:()=>{ const p=curProy(); if(!p)return; p.condiciones.push({t:"",d:""}); proySave(p); },
  proyCondDel:(el)=>{ const p=curProy(); if(!p)return; p.condiciones.splice(+el.dataset.i,1); proySave(p); },
  proyReq:(el)=>{ const p=curProy(); if(!p)return; const r=p.requisitos[+el.dataset.i]; if(!r)return; r.d=!r.d; proySave(p); },
  proyReqT:(el)=>{ const p=curProy(); if(!p)return; const r=p.requisitos[+el.dataset.i]; if(!r)return; r.t=el.value; proySave(p,false); },
  proyReqAdd:()=>{ const p=curProy(); if(!p)return; p.requisitos.push({t:"Nuevo requisito",d:false}); proySave(p); },
  proyReqDel:(el)=>{ const p=curProy(); if(!p)return; p.requisitos.splice(+el.dataset.i,1); proySave(p); },
  proyLogAdd:()=>{ const p=curProy(); if(!p)return; const tx=($("#proyLogTx").value||"").trim(); if(!tx)return; p.bitacora.push({fecha:$("#proyLogD").value||today(),tx}); proySave(p); },
  proyLogDel:(el)=>{ const p=curProy(); if(!p||!confirm("¿Borrar esta entrada?"))return; p.bitacora.splice(+el.dataset.i,1); proySave(p); },
});

/* ---------- Estilos ---------- */
(function(){ if(document.getElementById("proyCss")) return; const st=document.createElement("style"); st.id="proyCss"; st.textContent=`
.pj-pill{display:inline-block;font-size:.76em;font-weight:600;padding:3px 9px;border-radius:6px;white-space:nowrap}
.pj-chip{display:inline-flex;align-items:center;gap:5px;font-size:.76em;border:1px solid var(--line);border-radius:6px;padding:2px 7px;color:var(--tx-dim);background:var(--panel);white-space:nowrap}
.pj-lh{display:flex;align-items:center;justify-content:space-between;margin:18px 2px 10px;font-size:.9em;color:var(--tx-dim)}
.pj-lh b{color:var(--tx)}
.pj-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(400px,1fr));gap:14px}
.pj-card{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:12px;background:var(--panel);border:1px solid var(--line);border-top:3px solid var(--pc);border-radius:var(--radius,12px);padding:16px 18px;box-shadow:var(--shadow);transition:transform .15s,box-shadow .15s;font-size:inherit;color:var(--tx)}
.pj-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(16,22,33,.09)}
.pj-card:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.pj-ch{display:flex;justify-content:space-between;align-items:center;gap:8px}
.pj-tags{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.pj-cbody{display:flex;gap:14px;align-items:center}
.pj-cm{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.pj-name{font-size:1.12em;font-weight:700;line-height:1.25}
.pj-desc{font-size:.84em;color:var(--tx-dim);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.4}
.pj-pct{display:flex;flex-direction:column;align-items:center;gap:2px;flex-shrink:0}
.pj-pct small{font-size:.72em;color:var(--tx-dim)}
.pj-ring text{font-size:16px;font-weight:700;fill:var(--tx);font-family:inherit}
.pj-strip{display:flex;gap:4px}
.pj-strip>div{min-width:0}
.pj-strip span{display:block;font-size:.68em;color:var(--tx-faint);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pj-sbar{height:6px;border-radius:4px;background:var(--line-2);overflow:hidden}
.pj-sbar.cur{box-shadow:0 0 0 1.5px color-mix(in srgb,var(--tx) 25%,transparent)}
.pj-sbar i{display:block;height:100%}
.pj-cf{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:.8em;color:var(--tx-dim);padding-top:10px;border-top:1px solid var(--line-2)}
.pj-cf b{color:var(--tx)} .pj-cf .r{color:var(--red-tx);font-weight:600} .grow{flex:1}
.pj-new{border:1.5px dashed var(--line);border-top:1.5px dashed var(--line);background:transparent;box-shadow:none;align-items:center;justify-content:center;text-align:center;color:var(--tx-dim);min-height:180px}
.pj-new b{color:var(--accent);font-size:1em} .pj-new span{font-size:.82em;max-width:260px}
.pj-dh{margin-bottom:10px}
.pj-title{display:flex;align-items:center;gap:10px;flex-wrap:wrap} .pj-title h2{font-size:1.45em;font-weight:700;letter-spacing:-.01em;margin:0}
.pj-sub{color:var(--tx-dim);font-size:.86em;margin:4px 0 14px}
.pj-kpct .kn{color:var(--green-tx)}
.pj-n{font-style:normal;font-size:.78em;background:var(--gray-soft);color:var(--tx-dim);padding:1px 6px;border-radius:5px;margin-left:4px}
.pj-tools{display:flex;align-items:center;gap:10px;margin:4px 0 10px;flex-wrap:wrap}
.pj-hint{font-size:.8em;color:var(--tx-faint);font-weight:400}
.pj-table{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius,12px);overflow:hidden;box-shadow:var(--shadow)}
.pj-th,.pj-row{display:grid;grid-template-columns:30px 62px minmax(0,1fr) 104px 86px 50px 124px 118px;gap:10px;align-items:center;padding:0 16px}
.pj-th{font-size:.7em;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-dim);font-weight:600;padding-top:9px;padding-bottom:9px}
.pj-row{padding-top:9px;padding-bottom:9px;border-top:1px solid var(--line-2);cursor:pointer}
.pj-row:hover{background:var(--hover)} .pj-row.sel{background:var(--accent-soft)}
.pj-row.closed .ttl{text-decoration:line-through;color:var(--tx-dim)} .pj-row.desc{opacity:.55}
.pj-rm{min-width:0} .pj-rm .ttl{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pj-rm .tmeta{margin-top:3px} .pj-det{color:var(--tx-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:420px;display:inline-block;vertical-align:bottom}
.pj-h{text-align:right;font-size:.86em;font-variant-numeric:tabular-nums} .pj-dif{font-size:.82em;display:flex;align-items:center;gap:5px}
.pj-row .tpill{justify-self:end;width:auto;min-width:96px;text-align:center} .pj-row .tdue{font-size:.84em;width:auto;text-align:left}
.pj-chk{width:20px;height:20px;border:1.5px solid color-mix(in srgb,var(--tx) 25%,transparent);border-radius:6px;background:var(--panel);display:grid;place-items:center;color:#fff;font-size:12px;cursor:pointer;padding:0;line-height:1}
.pj-chk:hover{border-color:var(--green)} .pj-chk.on{background:var(--green);border-color:var(--green)}
.pj-gh{display:flex;align-items:center;gap:10px;padding:10px 16px;background:var(--panel-2);border-top:1px solid var(--line-2)}
.pj-fold{all:unset;cursor:pointer;color:var(--tx-faint);width:14px;text-align:center}
.pj-gbar{width:4px;height:24px;border-radius:2px;background:var(--fc)}
.pj-gt{flex:1;font-size:.92em} .pj-gt span{color:var(--tx-dim);font-size:.92em}
.pj-cur{font-size:.75em!important;font-weight:600;color:var(--orange-tx)!important;background:var(--orange-soft);padding:2px 7px;border-radius:5px;margin-left:4px}
.pj-gs{font-size:.8em;color:var(--tx-dim);display:flex;align-items:center;gap:8px;white-space:nowrap}
.pj-mini{display:inline-block;width:70px;height:5px;border-radius:3px;background:var(--line-2);overflow:hidden;vertical-align:middle}
.pj-mini i{display:block;height:100%;background:var(--green)} .pj-mini.big{width:100%;height:6px;display:block}
.pj-add{display:flex;align-items:center;gap:14px;padding:7px 16px 9px 56px;border-top:1px solid var(--line-2)}
.pj-add .link-btn{font-size:.82em}
.pj-link{font-size:.8em;border:1px solid var(--line);border-radius:7px;padding:4px 8px;background:var(--panel);color:var(--tx-dim);max-width:340px;font-family:inherit}
.pj-tchip{display:inline-flex;align-items:center;gap:3px;font-size:.92em;color:var(--accent);background:var(--accent-soft);border:1px solid color-mix(in srgb,var(--accent) 25%,transparent);border-radius:6px;padding:0 6px;white-space:nowrap;font-weight:500}
.pj-go{all:unset;cursor:pointer;color:var(--accent);font-size:.92em;margin-left:4px;font-weight:600}
.pj-dpair{display:flex;gap:6px} .pj-dpair>*{min-width:0;flex:1}
.pj-gantt .hcard-h{display:flex;align-items:center;gap:12px}
.pj-gwrap{position:relative;padding:0 0 10px}
.pj-gr{display:grid;grid-template-columns:170px 1fr;align-items:center;min-height:42px;border-top:1px solid var(--line-2)}
.pj-ghead{min-height:30px;border-top:0}
.pj-gl{padding-left:18px;font-size:.88em;font-weight:600;display:flex;flex-direction:column} .pj-gl small{font-weight:400;color:var(--tx-faint);font-size:.88em}
.pj-gtrack{position:relative;height:100%;min-height:42px;margin-right:16px}
.pj-weeks{display:flex;min-height:30px} .pj-weeks div{flex:1;font-size:.72em;color:var(--tx-dim);padding:8px 6px;border-left:1px solid var(--line-2);white-space:nowrap;overflow:hidden} .pj-weeks b{color:var(--tx)}
.pj-gbarx{position:absolute;top:9px;bottom:9px;border-radius:7px;border:1px solid var(--fc);background:color-mix(in srgb,var(--fc) 12%,var(--panel));overflow:hidden}
.pj-gbarx i{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--fc) 38%,transparent)}
.pj-gbarx span{position:relative;font-size:.74em;padding:0 8px;line-height:22px;white-space:nowrap;display:block;overflow:hidden;text-overflow:ellipsis}
.pj-gnone{font-size:.78em;color:var(--tx-faint);line-height:42px}
.pj-today{position:absolute;top:22px;bottom:6px;width:2px;background:var(--red);z-index:2}
.pj-today span{position:absolute;top:-16px;left:-30px;font-size:.66em;font-weight:700;color:var(--red)}
.pj-ftable{padding:4px 16px 14px}
.pj-fh,.pj-fr{display:grid;grid-template-columns:34px minmax(140px,1fr) 140px 140px minmax(180px,2fr) 28px;gap:8px;align-items:center}
.pj-fh{font-size:.7em;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-dim);font-weight:600;padding:4px 0}
.pj-fr{padding:4px 0} .pj-fr input[type=color],.pj-agh input[type=color]{width:30px;height:30px;border:0;background:none;padding:0;cursor:pointer}
.pj-form{padding-bottom:14px}
.pj-fgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 14px;padding:4px 18px 6px}
.pj-fgrid label{display:flex;flex-direction:column;gap:5px;font-size:.78em;color:var(--tx-dim);font-weight:600}
.pj-fgrid .inp{font-size:1.2em;font-weight:400;color:var(--tx)} .pj-wide{grid-column:1/-1}
.pj-fgrid textarea{resize:vertical;font-family:inherit;line-height:1.45}
.pj-del{color:var(--red-tx)!important}
.pj-aggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.pj-agc{border-top:3px solid var(--fc)!important;padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.pj-agh{display:flex;align-items:center;gap:6px} .pj-agn{flex:1;border:0;background:transparent;font:inherit;font-weight:700;font-size:1.02em;color:var(--tx);outline:none;min-width:0}
.pj-ags{font-size:.82em;color:var(--tx-dim)} .pj-ags b{color:var(--tx);font-size:1.15em}
.pj-agl{display:flex;flex-direction:column;gap:4px;font-size:.76em;color:var(--tx-dim);font-weight:600}
.pj-agt{display:flex;flex-direction:column;gap:2px;border-top:1px solid var(--line-2);padding-top:8px}
.pj-agtk{all:unset;cursor:pointer;font-size:.84em;padding:3px 0;color:var(--tx)} .pj-agtk:hover{color:var(--accent)} .pj-agtk.done{color:var(--tx-faint);text-decoration:line-through}
.pj-2col{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.pj-cond{display:grid;grid-template-columns:26px 1fr 24px;gap:10px;padding:10px 18px;border-top:1px solid var(--line-2);align-items:start}
.pj-cn{width:22px;height:22px;border-radius:6px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-size:.8em;font-weight:700}
.pj-ct,.pj-cd,.pj-req input{width:100%;border:0;background:transparent;font:inherit;color:var(--tx);outline:none;resize:vertical}
.pj-ct{font-weight:600} .pj-cd{font-size:.86em;color:var(--tx-dim);margin-top:2px}
.pj-req{display:grid;grid-template-columns:24px 1fr 24px;gap:10px;align-items:center;padding:9px 18px;border-top:1px solid var(--line-2)}
.pj-req.done input{text-decoration:line-through;color:var(--tx-dim)}
.pj-logadd{display:grid;grid-template-columns:150px 1fr auto;gap:8px;padding:4px 18px 14px;align-items:start}
.pj-logadd textarea{font-family:inherit;resize:vertical}
.pj-log{display:grid;grid-template-columns:80px 1fr 24px;gap:12px;padding:11px 18px;border-top:1px solid var(--line-2);font-size:.9em;line-height:1.45}
.pj-ld{color:var(--tx-dim);font-size:.88em;font-weight:600}
@media(max-width:1100px){ .pj-th,.pj-row{grid-template-columns:28px 58px minmax(0,1fr) 120px 110px} .pj-ag,.pj-dif,.pj-h{display:none} .pj-2col{grid-template-columns:1fr} .pj-fgrid{grid-template-columns:1fr 1fr} }
@media(max-width:640px){ .pj-grid{grid-template-columns:1fr} .pj-th{display:none} .pj-row{grid-template-columns:26px minmax(0,1fr) 90px} .pj-row .tcode,.pj-row .tdue{display:none} .pj-fh{display:none} .pj-fr{grid-template-columns:30px 1fr 28px} .pj-fr input[type=date],.pj-fr input[data-f=detalle]{grid-column:2} .pj-logadd{grid-template-columns:1fr} }
`; document.head.appendChild(st); })();

/* init */
applyTheme("claro"); applyBg("plano");
setupAuthUI();
setupShell();
if(!CONFIGURED){
  showAuth();
  authMsg("Para empezar: completá config.js con la URL y la anon key de tu proyecto Supabase, y volvé a abrir la página.","err");
} else {
  sb.auth.onAuthStateChange((event,session)=>{
    if(session && session.user){ UID=session.user.id; updateSideFoot(session.user.email||""); enterApp(); }
    else { UID=null; showAuth(); }
  });
  sb.auth.getSession().then(({data})=>{
    if(data.session && data.session.user){ UID=data.session.user.id; updateSideFoot(data.session.user.email||""); enterApp(); }
    else showAuth();
  });
}

/* ============================================================
   MINUTA DE REUNIÓN — formato por temas (Orden del día)
   Se guarda en la misma tabla «reuniones», sin migración: la
   estructura nueva va como JSON en la columna «temas» (prefijo
   MINUTA2:) y «decisiones» se sigue llenando como texto plano.
   ============================================================ */
const MINUTA_PFX="MINUTA2:";
function growTa(t){ t.style.height='auto'; t.style.height=(t.scrollHeight+4)+'px'; }
function newId(){ return (crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())).slice(0,8); }
function reuM(r){
  if(r.m) return r.m;
  let m=null; const s=r.temas||"";
  if(s.startsWith(MINUTA_PFX)){ try{ m=JSON.parse(s.slice(MINUTA_PFX.length)); }catch(e){ m=null; } }
  if(!m){
    m={v:2,objetivo:"",hIni:"",hFin:"",ausentes:[],resumen:"",agenda:[]};
    const txt=s.trim(), dec=(r.decisiones||"").split("\n").map(x=>x.replace(/^[-*•]\s*/,"").trim()).filter(Boolean);
    if(txt||dec.length) m.agenda.push({id:newId(),t:"Temas tratados",quien:"",notas:txt,dec,ok:true});
  }
  m.agenda=Array.isArray(m.agenda)?m.agenda:[]; m.ausentes=Array.isArray(m.ausentes)?m.ausentes:[];
  m.agenda.forEach(a=>{ a.id=a.id||newId(); a.dec=Array.isArray(a.dec)?a.dec:[]; });
  r.m=m; return m;
}
function reuDecTxt(r){ const m=reuM(r); return m.agenda.flatMap(a=>a.dec.filter(x=>(x||"").trim())).join("\n"); }
function reuTxt(r){ const m=reuM(r); return m.agenda.map((a,i)=>`${i+1}. ${a.t}${a.notas?"\n"+a.notas:""}`).join("\n"); }
function reuSaveM(r){ scheduleSaveReu(r.id); }
function reuPrev(r){
  return state.reuniones.filter(x=>x.id!==r.id&&x.area===r.area&&(r.area!=='mesa'||x.tipo===r.tipo)&&(x.fecha||'')<(r.fecha||'9999'))
    .sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''))[0]||null;
}
/* temas que arrastra una reunión nueva: los no tratados de la anterior + lo anotado en «Quedó pendiente» */
function minFromPrev(r){
  const prev=reuPrev(r), m=reuM(r); if(!prev) return 0;
  const pm=reuM(prev), seen=new Set();
  const add=t=>{ t=(t||"").replace(/^[-*•\d.)\s]+/,"").trim(); if(!t||seen.has(t.toLowerCase()))return; seen.add(t.toLowerCase()); m.agenda.push({id:newId(),t,quien:"",notas:"",dec:[],ok:false}); };
  pm.agenda.filter(a=>!a.ok&&!(a.notas||"").trim()&&!a.dec.length).forEach(a=>add(a.t));
  (prev.pend||"").split("\n").forEach(add);
  return m.agenda.length;
}
const compMine=c=>!!(c.resp&&MY_NAMES.some(n=>c.resp.toLowerCase().includes(n)));
const canTask=(r,c)=>r.area!=="mesa"||compMine(c);

function reuEditor(r,backAct,backLabel){
  const m=reuM(r), people=[...new Set([...(state.responsables||[]),...partList(r),...m.ausentes])];
  const pres=new Set(partList(r)), aus=new Set(m.ausentes);
  const comps=r.compromisos||[], nV=comps.filter(compVencido).length, nA=comps.filter(compAbierto).length;
  const ok=m.agenda.filter(a=>a.ok).length;
  const optP=(sel,empty)=>`<option value="">${empty}</option>`+people.map(p=>`<option ${sel===p?'selected':''}>${esc(p)}</option>`).join("");
  const compRow=(c,i)=>`<div class="mn-item com ${c.done?'done':''} ${compVencido(c)?'late':''}"><input type="checkbox" ${c.done?'checked':''} data-act="reuCompChk" data-i="${i}" title="Cumplido"><span class="k">Compromiso</span>
<input class="mn-it" value="${esc(c.t)}" data-act="reuCompTxt" data-i="${i}" data-ev="input" placeholder="Qué hay que hacer…" data-mnc="${i}">
<select class="mn-sel" data-act="mesaCompResp" data-i="${i}" title="Responsable">${optP(c.resp,'Responsable')}</select>
<input class="mn-date" type="date" value="${esc(c.due||'')}" data-act="mesaCompDue" data-i="${i}" title="Fecha">
${canTask(r,c)?`<button class="mn-tk ${c.taskId?'on':''}" data-act="reuCompTask" data-i="${i}" title="${c.taskId?'Ya es una tarea de Seguimiento':'Crear tarea en Seguimiento'}">${c.taskId?'✓ '+esc(taskCode(taskById(c.taskId)||{n:0})||'tarea'):'＋ tarea'}</button>`:''}
<button class="mn-x" data-act="reuCompDel" data-i="${i}" title="Quitar">✕</button></div>`;
  const temas=m.agenda.map((a,i)=>{
    const cs=comps.map((c,j)=>[c,j]).filter(([c])=>c.tema===a.id);
    return `<div class="mn-tema ${a.ok?'ok':''}">
<div class="mn-th"><span class="mn-n">${i+1}</span><input class="mn-tt" value="${esc(a.t)}" data-act="minTema" data-i="${i}" data-f="t" data-ev="input" placeholder="Tema">
<select class="mn-quien" data-act="minTema" data-i="${i}" data-f="quien" title="Quién lo plantea">${optP(a.quien,'plantea…')}</select>
<button class="mn-ok ${a.ok?'on':''}" data-act="minTemaOk" data-i="${i}" title="${a.ok?'Marcar como no tratado':'Marcar como tratado'}">${a.ok?'✓ Tratado':'Sin tratar'}</button>
<span class="mn-tools"><button data-act="minTemaMove" data-i="${i}" data-d="-1" title="Subir" ${i===0?'disabled':''}>↑</button><button data-act="minTemaMove" data-i="${i}" data-d="1" title="Bajar" ${i===m.agenda.length-1?'disabled':''}>↓</button><button data-act="minTemaDel" data-i="${i}" title="Quitar tema">✕</button></span></div>
<textarea class="mn-notas" rows="${Math.max(2,(a.notas||'').split('\n').length+1)}" data-act="minTema" data-i="${i}" data-f="notas" data-ev="input" placeholder="Lo que se habló…">${esc(a.notas||'')}</textarea>
${a.dec.map((d,j)=>`<div class="mn-item dec"><span class="k">Decisión</span><input class="mn-it" value="${esc(d)}" data-act="minDec" data-i="${i}" data-j="${j}" data-ev="input" placeholder="Qué se decidió…" data-mnd="${i}-${j}"><button class="mn-x" data-act="minDecDel" data-i="${i}" data-j="${j}" title="Quitar">✕</button></div>`).join("")}
${cs.map(([c,j])=>compRow(c,j)).join("")}
<div class="mn-btns"><button class="btn-ghost btn-sm" data-act="minAddDec" data-i="${i}">＋ Decisión</button><button class="btn-ghost btn-sm" data-act="minAddComp" data-i="${i}">＋ Compromiso</button></div>
</div>`; }).join("");
  const sueltos=comps.map((c,j)=>[c,j]).filter(([c])=>!c.tema||!m.agenda.some(a=>a.id===c.tema));
  const otros=sueltos.length?`<div class="mn-tema"><div class="mn-th"><span class="mn-n">·</span><span class="mn-tt" style="padding:6px 0">Otros compromisos</span></div>${sueltos.map(([c,j])=>compRow(c,j)).join("")}</div>`:'';
  // asistentes
  const chips=people.length?people.map(p=>`<button class="mn-p ${pres.has(p)?'on':aus.has(p)?'no':''}" data-act="minPart" data-p="${esc(p)}" title="Tocá para marcar presente · otra vez: ausente · otra vez: quitar">${esc(p)}</button>`).join(""):'<span class="mn-hint">Cargá personas en Configuración o agregalas abajo.</span>';
  // reunión anterior
  const prev=reuPrev(r);
  const prevCard=prev?(()=>{ const pc=(prev.compromisos||[]).map((c,i)=>[c,i]).filter(([c])=>(c.t||'').trim());
    const d=pc.filter(([c])=>c.done).length;
    return `<div class="mn-card"><h3>De la reunión anterior <span>${pc.length?`${d} de ${pc.length} cumplidos`:''}</span></h3><div class="mn-prevt"><button class="mn-link" data-act="reuOpen" data-id="${prev.id}">${esc(prev.titulo||'Reunión')} · ${prev.fecha?fmt(prev.fecha):''}</button></div>
${pc.length?pc.map(([c,i])=>`<label class="mn-prev ${compVencido(c)?'late':''}"><input type="checkbox" ${c.done?'checked':''} data-act="minPrevChk" data-r="${prev.id}" data-i="${i}"><span>${esc(c.t)}<small>${esc(c.resp||'sin responsable')}${c.done?' · cumplido':c.due?(compVencido(c)?' · vencido '+fmt(c.due):' · '+fmt(c.due)):''}</small></span></label>`).join(""):'<div class="mn-hint">No dejó compromisos.</div>'}</div>`; })():'';
  const noTrat=m.agenda.filter(a=>!a.ok).length;
  const foroSel=r.area==='mesa'?`<select id="reu_tipo" class="mn-chip" data-act="reuF" data-f="tipo">${foros().map(f=>`<option value="${esc(f.id)}" ${r.tipo===f.id?'selected':''}>${esc(f.label)}</option>`).join("")}</select>`:'';
  return `<div class="mn-bar"><button class="btn-ghost btn-sm" data-act="${backAct}">← ${esc(backLabel)}</button><div class="spacer"></div>${gcalBtn({title:r.titulo||(foroById(r.tipo)||{}).label||"Reunión",dstr:r.fecha,details:(m.objetivo?"Para qué: "+m.objetivo+"\n":"")+(m.agenda.length?"Orden del día:\n"+m.agenda.map((a,i)=>`${i+1}. ${a.t}`).join("\n"):"")},"Agendar esta reunión")}</div>
<div class="mn-head">
<input class="mn-title" id="reu_titulo" value="${esc(r.titulo)}" data-act="reuF" data-f="titulo" data-ev="input" placeholder="Título de la reunión">
<div class="mn-meta">${foroSel}<input id="reu_fecha" class="mn-chip" type="date" value="${esc(r.fecha)}" data-act="reuF" data-f="fecha" title="Fecha"><span class="mn-chip mn-hrs"><input type="time" value="${esc(m.hIni||'')}" data-act="minF" data-f="hIni" title="Empieza"> a <input type="time" value="${esc(m.hFin||'')}" data-act="minF" data-f="hFin" title="Termina"></span>
<span class="mn-chip ro">${pres.size}${people.length?` de ${pres.size+aus.size||people.length}`:''} presente${pres.size===1?'':'s'}</span>${comps.length?`<span class="mn-chip ro ${nV?'r':''}">${nA} compromiso${nA===1?'':'s'} abierto${nA===1?'':'s'}${nV?` · ${nV} vencido${nV===1?'':'s'}`:''}</span>`:''}</div>
<div class="mn-obj"><b>Para qué</b><input value="${esc(m.objetivo||'')}" data-act="minF" data-f="objetivo" data-ev="input" placeholder="Qué tiene que quedar resuelto en esta reunión"></div>
</div>
<div class="mn-grid">
<div class="mn-main">
<div class="mn-hh"><div><div class="hsec-h">Orden del día</div><h2 class="big-h">Temas.</h2></div><span class="mn-cnt">${m.agenda.length?`${ok} de ${m.agenda.length} tratado${m.agenda.length===1?'':'s'}`:'Cargá los temas antes de la reunión'}</span></div>
<div class="mn-list">${temas}${otros}</div>
<div class="mn-addt"><span>＋</span><input id="mn_newt" placeholder="Agregar tema al orden del día y Enter" data-act="minAddTema" data-ev="keydown"></div>
<div class="mn-refs"><div class="mn-rh">Links</div>
<div class="mn-links">${(r.urls||[]).map((u,i)=>`<span class="mn-file">🔗 <a href="${esc(u.url)}" target="_blank" rel="noopener">${esc(u.label||u.url)}</a><button data-act="reuUrlDel" data-i="${i}" title="Quitar">✕</button></span>`).join("")}<input id="reu_newurl" class="mn-urlin" placeholder="Pegá una URL y Enter…" data-act="reuUrlAdd" data-ev="keydown"></div>
<div class="mn-rh">Adjuntos</div>
<div class="mn-links">${(r.archivos||[]).map((f,i)=>`<span class="mn-file">📎 <button class="lnk" data-act="reuFileOpen" data-i="${i}">${esc(f.name)}</button><button data-act="reuFileDel" data-i="${i}" title="Quitar">✕</button></span>`).join("")}<label class="btn-ghost btn-sm" style="cursor:pointer">＋ Subir archivo<input type="file" id="reu_file" data-act="reuFileUp" style="display:none" accept=".pdf,.xlsx,.xls,.doc,.docx,image/*"></label><span id="reu_busy" style="font-size:.8em;color:var(--tx-faint);display:none">Subiendo…</span></div></div>
</div>
<aside class="mn-side">
<div class="mn-card"><h3>Asistentes <span>${pres.size} presente${pres.size===1?'':'s'}${aus.size?` · ${aus.size} ausente${aus.size===1?'':'s'}`:''}</span></h3><div class="mn-ppl">${chips}</div><input class="mn-addp" placeholder="＋ Otra persona y Enter" data-act="minAddPart" data-ev="keydown"><div class="mn-hint">Un toque: presente · dos: ausente · tres: quitar</div></div>
${prevCard}
<div class="mn-card"><h3>En 3 líneas</h3><textarea class="mn-ta" rows="3" data-act="minF" data-f="resumen" data-ev="input" placeholder="Resumen corto para quien no estuvo">${esc(m.resumen||'')}</textarea></div>
<div class="mn-card"><h3>Próxima reunión</h3><input id="reu_prox" class="mn-in" type="date" value="${esc(r.proxima||'')}" data-act="reuF" data-f="proxima">
<textarea id="reu_pend" class="mn-ta" rows="3" data-act="reuF" data-f="pend" data-ev="input" placeholder="Quedó pendiente…">${esc(r.pend||'')}</textarea>
${noTrat?`<button class="mn-link" data-act="minPendNoTrat">Pasar los ${noTrat} tema${noTrat===1?'':'s'} sin tratar →</button>`:''}
${r.proxima?gcalBtn({title:"Seguimiento: "+(r.titulo||(foroById(r.tipo)||{}).label||"Reunión"),dstr:r.proxima,details:r.pend?"Para tratar: "+r.pend:""},"Agendar próxima"):''}
<button class="btn-primary mn-wide" data-act="minMail">Enviar minuta por mail</button>
<button class="btn-ghost mn-wide" data-act="minTasks">Pasar mis compromisos a tareas</button></div>
<button class="link-danger mn-del" data-act="reuDel" data-id="${r.id}">Eliminar reunión</button>
</aside>
</div>`;
}
function minutaTexto(r){
  const m=reuM(r), f=foroById(r.tipo), L=[];
  L.push(`${r.titulo||(f&&f.label)||'Reunión'} — ${r.fecha?fmt(r.fecha):''}${m.hIni?` · ${m.hIni}${m.hFin?' a '+m.hFin:''}`:''}`);
  if(m.objetivo) L.push(`Para qué: ${m.objetivo}`);
  const pres=partList(r); if(pres.length) L.push(`Presentes: ${pres.join(", ")}`); if(m.ausentes.length) L.push(`Ausentes: ${m.ausentes.join(", ")}`);
  if(m.resumen) L.push("",`En pocas líneas: ${m.resumen}`);
  m.agenda.forEach((a,i)=>{ L.push("",`${i+1}. ${a.t}${a.ok?'':' (sin tratar)'}`); if(a.notas) a.notas.split("\n").filter(x=>x.trim()).forEach(x=>L.push("   "+x.trim()));
    a.dec.filter(x=>x.trim()).forEach(d=>L.push("   ✔ Decisión: "+d));
    (r.compromisos||[]).filter(c=>c.tema===a.id&&c.t.trim()).forEach(c=>L.push(`   → Compromiso: ${c.t}${c.resp?' — '+c.resp:''}${c.due?' ('+fmt(c.due)+')':''}`)); });
  const sueltos=(r.compromisos||[]).filter(c=>(!c.tema||!m.agenda.some(a=>a.id===c.tema))&&c.t.trim());
  if(sueltos.length){ L.push("","Otros compromisos:"); sueltos.forEach(c=>L.push(`   → ${c.t}${c.resp?' — '+c.resp:''}${c.due?' ('+fmt(c.due)+')':''}`)); }
  if(r.proxima||r.pend) L.push("",`Próxima reunión: ${r.proxima?fmt(r.proxima):'a definir'}${r.pend?"\nQuedó pendiente: "+r.pend.replace(/\n/g,"; "):''}`);
  return L.join("\n");
}
const curReu=()=>getReu(state.reuSel);
const focusSoon=sel=>setTimeout(()=>{ const e=document.querySelector(sel); if(e){ e.focus(); if(e.select&&!e.value)e.select(); } },20);
Object.assign(ACTIONS,{
  minF:(el)=>{ const r=curReu(); if(!r)return; reuM(r)[el.dataset.f]=el.value; reuSaveM(r); },
  minTema:(el)=>{ const r=curReu(); if(!r)return; const a=reuM(r).agenda[+el.dataset.i]; if(!a)return; a[el.dataset.f]=el.value; if(el.tagName==='TEXTAREA')growTa(el); reuSaveM(r); },
  minTemaOk:(el)=>{ const r=curReu(); if(!r)return; const a=reuM(r).agenda[+el.dataset.i]; if(!a)return; a.ok=!a.ok; reuSaveM(r); render(); },
  minTemaMove:(el)=>{ const r=curReu(); if(!r)return; const g=reuM(r).agenda, i=+el.dataset.i, j=i+(+el.dataset.d); if(j<0||j>=g.length)return; [g[i],g[j]]=[g[j],g[i]]; reuSaveM(r); render(); },
  minTemaDel:(el)=>{ const r=curReu(); if(!r)return; const m=reuM(r), a=m.agenda[+el.dataset.i]; if(!a)return;
    const tiene=(a.notas||'').trim()||a.dec.length||(r.compromisos||[]).some(c=>c.tema===a.id);
    if(tiene&&!confirm(`¿Quitar el tema «${a.t||'sin título'}»? Se borran sus notas y decisiones; los compromisos pasan a «Otros compromisos».`))return;
    m.agenda.splice(+el.dataset.i,1); reuSaveM(r); render(); },
  minAddTema:(el,e)=>{ if(e.key!=='Enter')return; const v=el.value.trim(); if(!v)return; const r=curReu(); if(!r)return; reuM(r).agenda.push({id:newId(),t:v,quien:"",notas:"",dec:[],ok:false}); reuSaveM(r); render(); focusSoon("#mn_newt"); },
  minAddDec:(el)=>{ const r=curReu(); if(!r)return; const i=+el.dataset.i, a=reuM(r).agenda[i]; if(!a)return; a.dec.push(""); a.ok=true; reuSaveM(r); render(); focusSoon(`[data-mnd="${i}-${a.dec.length-1}"]`); },
  minDec:(el)=>{ const r=curReu(); if(!r)return; const a=reuM(r).agenda[+el.dataset.i]; if(!a)return; a.dec[+el.dataset.j]=el.value; reuSaveM(r); },
  minDecDel:(el)=>{ const r=curReu(); if(!r)return; const a=reuM(r).agenda[+el.dataset.i]; if(!a)return; a.dec.splice(+el.dataset.j,1); reuSaveM(r); render(); },
  minAddComp:(el)=>{ const r=curReu(); if(!r)return; const a=reuM(r).agenda[+el.dataset.i]; if(!a)return; r.compromisos=r.compromisos||[]; r.compromisos.push({t:"",done:false,taskId:null,resp:"",due:"",tema:a.id}); a.ok=true; reuSaveM(r); render(); focusSoon(`[data-mnc="${r.compromisos.length-1}"]`); },
  minPart:(el)=>{ const r=curReu(); if(!r)return; const m=reuM(r), p=el.dataset.p; let pres=partList(r); const aus=new Set(m.ausentes);
    if(pres.includes(p)){ pres=pres.filter(x=>x!==p); aus.add(p); } else if(aus.has(p)) aus.delete(p); else pres.push(p);
    r.participantes=pres.join(", "); m.ausentes=[...aus]; reuSaveM(r); render(); },
  minAddPart:(el,e)=>{ if(e.key!=='Enter')return; const v=el.value.trim(); if(!v)return; const r=curReu(); if(!r)return; const pres=partList(r); if(!pres.includes(v))pres.push(v); r.participantes=pres.join(", "); reuSaveM(r); render(); focusSoon(".mn-addp"); },
  minPrevChk:(el)=>{ const p=getReu(el.dataset.r); if(!p)return; const c=(p.compromisos||[])[+el.dataset.i]; if(!c)return; c.done=el.checked; scheduleSaveReu(p.id); render(); },
  minPendNoTrat:()=>{ const r=curReu(); if(!r)return; const ts=reuM(r).agenda.filter(a=>!a.ok).map(a=>a.t).filter(Boolean); const cur=(r.pend||"").split("\n").map(x=>x.trim()).filter(Boolean); ts.forEach(t=>{ if(!cur.includes(t))cur.push(t); }); r.pend=cur.join("\n"); reuSaveM(r); render(); toast("Temas sin tratar pasados a la próxima reunión"); },
  minMail:()=>{ const r=curReu(); if(!r)return; const txt=minutaTexto(r), f=foroById(r.tipo);
    try{ navigator.clipboard&&navigator.clipboard.writeText(txt); }catch(e){}
    const subj=`Minuta: ${r.titulo||(f&&f.label)||'Reunión'}${r.fecha?' — '+fmt(r.fecha):''}`;
    const body=txt.length>1800?txt.slice(0,1800)+"\n\n[…la minuta completa quedó copiada: pegala acá]":txt;
    window.open(`mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`,"_blank");
    toast("Se abrió el correo con la minuta (también quedó copiada)"); },
  minTasks:()=>{ const r=curReu(); if(!r)return; const idx=(r.compromisos||[]).map((c,i)=>[c,i]).filter(([c])=>c.t.trim()&&canTask(r,c)&&!(c.taskId&&state.tasks.some(t=>t.id===c.taskId))).map(([,i])=>i);
    if(!idx.length){ toast(r.area==='mesa'?"No hay compromisos tuyos pendientes de pasar a tarea (asignate como responsable).":"No hay compromisos pendientes de pasar a tarea."); return; }
    idx.forEach(i=>taskFromCompromiso(i)); toast(`${idx.length} tarea${idx.length===1?'':'s'} creada${idx.length===1?'':'s'} en Seguimiento`); },
});

/* ============================================================
   OBJETIVOS — lista de acciones por mes (formato simple)
   El plan nuevo se guarda en la misma columna «plan» como
   {v:2, acciones:[…], proyecto_id, legacy:[grilla vieja]}.
   Acción: {id,t,resp,mes:'YYYY-MM',done,rec,doneM:{ym:true},taskId,taskIds:{ym:id},orig}
   Revisión mensual: o.reviews[{month,sem:'g'|'o'|'r',nota}] y
   el cierre del mes en la configuración (prefs.objRev).
   ============================================================ */
if(!state.objRev) state.objRev={};
Object.assign(state,{objRevView:false,objRevFilt:"",objFold:{},objAddM:""});
const addM=(ym,n)=>{ let [y,m]=ym.split("-").map(Number); m+=n; while(m>12){m-=12;y++;} while(m<1){m+=12;y--;} return y+"-"+String(m).padStart(2,"0"); };
const lastDayOf=ym=>{ const [y,m]=ym.split("-").map(Number); return ym+"-"+String(new Date(y,m,0).getDate()).padStart(2,"0"); };
const mesNombre=ym=>MONTHS_ES[+ym.split("-")[1]-1];
function objP(o){
  if(o.plan&&!Array.isArray(o.plan)&&o.plan.v===2){ o.plan.acciones=o.plan.acciones||[]; return o.plan; }
  const old=Array.isArray(o.plan)?o.plan:[], acc=[];
  old.forEach(a=>{ if(!a)return; const ms=Object.entries(a.months||{}).filter(([,v])=>v).sort((x,y)=>x[0].localeCompare(y[0]));
    if(!ms.length&&!(a.name||"").trim())return;
    const pend=ms.find(([,v])=>v!=="cump");
    acc.push({id:newId(),t:a.name||"",resp:a.resp||"",mes:pend?pend[0]:(ms.length?ms[ms.length-1][0]:CUR),done:ms.length>0&&!pend,rec:false}); });
  o.plan={v:2,acciones:acc,proyecto_id:"",legacy:old};
  return o.plan;
}
const accTaskId=(a,m)=>a.rec?((a.taskIds||{})[m]||""):(a.taskId||"");
function accDone(a,m){ const t=taskById(accTaskId(a,m)); if(t) return t.status==="comp"; return a.rec?!!(a.doneM||{})[m]:!!a.done; }
function objInst(o){
  const out=[];
  objP(o).acciones.forEach(a=>{
    if(a.rec){ let i=MONTHS.indexOf(a.mes); if(i<0)i=a.mes<MONTHS[0]?0:MONTHS.length; MONTHS.slice(i).forEach(m=>out.push({a,m,done:accDone(a,m)})); }
    else out.push({a,m:a.mes||CUR,done:accDone(a,a.mes)});
  });
  return out;
}
/* Avance según la Meta (Hoy / Partida / Meta). Si hay varias metas válidas, promedia. null si no hay ninguna calculable. */
function numMeta(v){ if(v==null) return NaN; let t=String(v).replace(/[%$\s]/g,""); if(!t) return NaN;
  if(t.includes(",")||/^-?\d{1,3}(\.\d{3})+$/.test(t)) t=t.replace(/\./g,"").replace(",","."); return parseFloat(t); }
function objMetaPct(o){
  const vals=(o.indicators||[]).map(x=>{ const h=numMeta(x.current), m=numMeta(x.target); let b=numMeta(x.base);
    if(isNaN(h)||isNaN(m)) return null;
    if(isNaN(b)){ if(m<h) return null; b=0; }        // sin partida: solo metas que suben desde 0
    if(m===b) return h===m?100:null;
    return Math.max(0,Math.min(100,(h-b)/(m-b)*100));
  }).filter(v=>v!=null);
  return vals.length?Math.round(vals.reduce((a,v)=>a+v,0)/vals.length):null;
}
function objStats(o){
  const I=objInst(o), cm=currentYM(), tot=I.length, done=I.filter(x=>x.done).length;
  const due=I.filter(x=>x.m<=cm).length, late=I.filter(x=>!x.done&&x.m<cm).length;
  const accPct=tot?Math.round(done/tot*100):0, metaPct=objMetaPct(o), fuente=metaPct!=null?"meta":"acc";
  const pct=fuente==="meta"?metaPct:accPct;
  const est=fuente==="meta"&&metaPct>=100?"ok":!tot?(fuente==="meta"?"fecha":"sin"):done===tot&&fuente!=="meta"?"ok":late?"late":"fecha";
  const mes=I.filter(x=>x.m===cm);
  return {tot,done,late,pct,accPct,metaPct,fuente,esp:tot?Math.round(due/tot*100):0,est,mes,mesPend:mes.filter(x=>!x.done).length};
}
function objProgTxt(s){
  const acc=s.tot?`${s.done} de ${s.tot} acciones cumplidas`:'';
  const pre=s.fuente==="meta"?`Avance según la meta${acc?' · '+acc:''}`:acc;
  if(!pre) return 'Cargá las acciones que hay que ir cumpliendo cada mes';
  if(s.est==='late') return `${pre} · <span class="r">${s.late} acci${s.late===1?'ón atrasada':'ones atrasadas'} de meses anteriores</span>`;
  if(s.est==='ok') return `${pre} · objetivo cumplido`;
  if(s.mesPend) return `${pre} · ${s.mesPend} pendiente${s.mesPend===1?'':'s'} para fin de ${mesNombre(currentYM())}`;
  return pre;
}
function objProgHtml(s){
  return `<div class="og-n">${s.pct}<small>%</small></div><div class="og-pb"><div class="og-bar"><i style="width:${s.pct}%"></i>${s.tot&&s.fuente!=="meta"?`<b style="left:${s.esp}%"></b>`:''}</div><div class="og-pt">${objProgTxt(s)}</div></div>`;
}
const OBJ_EST={sin:["Sin plan","gray"],ok:["Cumplido","g"],late:["Atrasado","o"],fecha:["En fecha","b"]};
const OBJ_EST_DB={sin:"Sin iniciar",ok:"Cumplido",late:"En riesgo",fecha:"En curso"};
function objAvance(o){ return objStats(o).pct; }
function objRevOf(o,ym){ return (o.reviews||[]).find(r=>r.month===ym)||null; }
function objRevTxt(r){ return r.nota||r.decisiones||r.proximo||r.logros||""; }
const SEM={g:["Bien","var(--green)"],o:["Con demoras","var(--orange)"],r:["Trabado","var(--red)"]};
function objSave(o){ scheduleSaveObj(o.id); }

/* ---------- lista ---------- */
function objList(){
  if(state.objRevView) return objRevision();
  const list=state.objetivos.filter(o=>!state.objFilterArea||o.area===state.objFilterArea);
  const cm=currentYM(), prom=list.length?Math.round(list.reduce((n,o)=>n+objAvance(o),0)/list.length):0;
  const sinRev=state.objetivos.filter(o=>!objRevOf(o,cm)).length;
  const rows=list.map(o=>{ const s=objStats(o), e=OBJ_EST[s.est], p=objP(o), pr=p.proyecto_id&&proyById(p.proyecto_id), rv=objRevOf(o,cm), meta=[o.area,o.owner].filter(Boolean).map(esc);
    const al=[]; if(s.late) al.push(`<span class="ob-al r">${s.late} acción${s.late===1?'':'es'} atrasada${s.late===1?'':'s'}</span>`);
    const pend=s.mes.filter(x=>!x.done).length; if(pend) al.push(`<span class="ob-al">${pend} para ${mesNombre(cm)}</span>`);
    if(!rv) al.push(`<span class="ob-al">Sin revisar en ${mesNombre(cm)}</span>`); else if(rv.sem) al.push(`<span class="ob-al"><i style="background:${SEM[rv.sem][1]}"></i>${SEM[rv.sem][0]}</span>`);
    if(pr) al.push(`<span class="ob-al">${esc(pr.code||pr.nombre)}</span>`);
    return `<button class="ob-row" data-act="openObj" data-id="${o.id}"><span class="ob-pct" style="--oc:${avanceColor(s.pct)}">${s.pct}<small>%</small></span>
<div class="ob-m"><div class="ob-t">${o.tag?`<span class="tag">${esc(o.tag)}</span>`:''}${esc(o.name||'(sin nombre)')}</div><div class="ob-s">${meta.join(' · ')||'Sin área ni responsable'} · ${s.fuente==="meta"?'según meta · ':''}${s.done} de ${s.tot} acciones</div><div class="ob-bar"><i style="width:${s.pct}%;background:${avanceColor(s.pct)}"></i>${s.tot&&s.fuente!=="meta"?`<b style="left:${s.esp}%"></b>`:''}</div>${al.length?`<div class="ob-als">${al.join("")}</div>`:''}</div>
<span class="ob-est ${e[1]}">${e[0]}</span><span class="ob-go">→</span></button>`; }).join("");
  return `<div class="toolbar">
    <div class="filters"><select data-act="objArea">${optionList(state.areas,state.objFilterArea,"Todas las áreas")}</select></div>
    <span class="ob-sum">${list.length} objetivo${list.length===1?'':'s'} · avance promedio <b>${prom}%</b></span>
    <div class="spacer"></div><button class="btn-ghost" data-act="objRevOpen">Revisión de ${mesNombre(cm)}${sinRev?` <b class="ob-n">${sinRev}</b>`:' ✓'}</button><button class="btn-primary" data-act="addObj">＋ Nuevo objetivo</button>
  </div>
  <div class="ob-list">${rows||'<div class="hempty">No hay objetivos en esta área. Creá uno nuevo.</div>'}</div>`;
}

/* ---------- ficha ---------- */
function accRow(o,a,m,opts={}){
  const done=accDone(a,m), t=taskById(accTaskId(a,m)), cm=currentYM(), late=!done&&m<cm;
  const tk=t?`<button class="oa-tk ${t.status==='comp'?'on':''}" data-act="open" data-id="${t.id}" title="Abrir la tarea">${t.status==='comp'?'✓ ':''}${esc(taskCode(t))}</button>`:`<button class="oa-tk" data-act="objAccTask" data-o="${o.id}" data-a="${a.id}" data-m="${m}" title="Crear tarea en Seguimiento: al completarla se tilda la acción">＋ tarea</button>`;
  return `<div class="oa ${done?'done':''} ${late?'late':''}"><button class="oa-cb ${done?'on':''}" data-act="objAccChk" data-o="${o.id}" data-a="${a.id}" data-m="${m}" title="${done?'Marcar pendiente':'Marcar cumplida'}">${done?'✓':''}</button>
${opts.ro?`<span class="oa-t ro">${esc(a.t||'(sin texto)')}${opts.tag?` <small>${esc(opts.tag)}</small>`:''}</span>`:`<input class="oa-t" value="${esc(a.t)}" data-act="objAccTxt" data-o="${o.id}" data-a="${a.id}" data-ev="input" placeholder="Qué hay que hacer…" data-oaid="${a.id}">`}
${a.rec?`<span class="oa-rec" title="Se repite todos los meses">↻ mensual</span>`:''}${a.orig&&a.orig<m&&!a.rec&&!done?`<span class="oa-from">viene de ${mesNombre(a.orig)}</span>`:''}
${opts.ro?`<span class="oa-r">${esc(a.resp||'')}</span>`:`<select class="oa-r" data-act="objAccResp" data-o="${o.id}" data-a="${a.id}" title="Responsable">${optionList(state.responsables,a.resp,"Responsable")}</select>`}
${late&&!a.rec&&!opts.ro?`<button class="oa-move" data-act="objAccMove" data-o="${o.id}" data-a="${a.id}">Pasar a ${mesNombre(cm)}</button>`:''}
${opts.ro?'':tk}
${opts.ro?'':`<span class="oa-tools"><button data-act="objAccRec" data-o="${o.id}" data-a="${a.id}" title="${a.rec?'Dejar de repetir':'Repetir todos los meses'}" class="${a.rec?'on':''}">↻</button><button data-act="objAccDel" data-o="${o.id}" data-a="${a.id}" title="Quitar acción">✕</button></span>`}</div>`;
}
function objDetail(o){
  if(!o) return objList();
  const p=objP(o), s=objStats(o), e=OBJ_EST[s.est], cm=currentYM();
  const I=objInst(o);
  const meses=[...new Set([...I.filter(x=>!x.a.rec||x.m<=addM(cm,1)).map(x=>x.m),cm,addM(cm,1)])].sort();
  const pasados=meses.filter(m=>m<cm), resto=meses.filter(m=>m>=cm);
  const verPas=state.objFold["_pas"+o.id];
  const mesBlock=m=>{
    const its=I.filter(x=>x.m===m), d=its.filter(x=>x.done).length, pend=its.filter(x=>!x.done);
    const isCur=m===cm, isPast=m<cm, fk=o.id+m, fold=isPast?!state.objFold[fk]:false;
    const shown=isPast&&fold?pend:its;
    const head=`<div class="om-h"><h2>${Cap(mesNombre(m))}${m.slice(0,4)!==cm.slice(0,4)?` <small>${m.slice(0,4)}</small>`:''}</h2>${isCur?'<span class="om-now">Este mes</span>':''}<span class="om-c">${its.length?(isPast&&pend.length?`quedó${pend.length===1?'':'ron'} ${pend.length} sin cumplir`:`${d} de ${its.length} cumplida${its.length===1?'':'s'}`):'sin acciones'}</span></div>`;
    const folded=isPast&&d?`<button class="om-fold" data-act="objFold" data-k="${fk}">${fold?`▸ ${d} cumplida${d===1?'':'s'}`:'▾ ocultar cumplidas'}</button>`:'';
    const add=!isPast?`<div class="om-add"><span>＋</span><input placeholder="Agregar acción a ${mesNombre(m)} y Enter" data-act="objAccAdd" data-o="${o.id}" data-m="${m}" data-ev="keydown" data-addm="${m}"></div>`:'';
    return `<div class="om">${head}${shown.map(x=>accRow(o,x.a,m)).join("")}${folded}${add}</div>`;
  };
  const pasHtml=pasados.length?(()=>{ const pend=pasados.filter(m=>I.some(x=>x.m===m&&!x.done)), ok=pasados.filter(m=>!pend.includes(m));
    return pend.map(mesBlock).join("")+(ok.length?(verPas?ok.map(mesBlock).join("")+`<button class="om-fold" data-act="objFold" data-k="_pas${o.id}">▾ Ocultar meses anteriores</button>`:(()=>{ const n=I.filter(x=>ok.includes(x.m)).length; return `<button class="om-fold big" data-act="objFold" data-k="_pas${o.id}">▸ Ver meses anteriores (${ok.length>1?mesNombre(ok[0])+' a '+mesNombre(ok[ok.length-1]):mesNombre(ok[0])} · ${n} acci${n===1?'ón cumplida':'ones cumplidas'})</button>`; })()):''); })():'';
  const futOpts=MONTHS.filter(m=>m>addM(cm,1)&&!meses.includes(m));
  const planMas=futOpts.length?`<div class="om-more"><select data-act="objAddMonth" data-o="${o.id}"><option value="">＋ Planificar otro mes…</option>${futOpts.map(m=>`<option value="${m}">${monthLabel(m)}</option>`).join("")}</select></div>`:'';
  const futuros=resto.concat(state.objAddM&&state.objAddM.startsWith(o.id+"|")&&!meses.includes(state.objAddM.split("|")[1])?[state.objAddM.split("|")[1]]:[]).sort();
  // tarjetas de la derecha
  const inds=o.indicators||[];
  const meta=`<div class="mn-card"><h3>Meta <span>opcional</span></h3>${inds.map((x,i)=>`<div class="og-ind"><input class="og-in big" value="${esc(x.name||'')}" data-act="objInd" data-i="${i}" data-f="name" data-ev="input" placeholder="Qué medís (ej. días de cierre)"><div class="og-kv"><label>Hoy<input value="${esc(x.current||'')}" data-act="objInd" data-i="${i}" data-f="current" data-ev="input" placeholder="—"></label><label>Partida<input value="${esc(x.base||'')}" data-act="objInd" data-i="${i}" data-f="base" data-ev="input" placeholder="—"></label><label>Meta<input value="${esc(x.target||'')}" data-act="objInd" data-i="${i}" data-f="target" data-ev="input" placeholder="—"></label><button class="mn-x" style="opacity:1" data-act="objIndDel" data-i="${i}" title="Quitar">✕</button></div></div>`).join("")}<button class="mn-link" data-act="objIndAdd">＋ ${inds.length?'Otra meta':'Agregar una meta medible'}</button></div>`;
  const pr=p.proyecto_id&&proyById(p.proyecto_id);
  const proyCard=`<div class="mn-card"><h3>Proyecto vinculado</h3>${pr?(()=>{ const ps=proyStats(pr); return `<button class="og-proy" data-act="homeProy" data-id="${pr.id}"><b>${esc(pr.nombre)}</b><span>${esc(pr.code||'')} · ${ps.pct}% · ${ps.done}/${ps.total} tareas</span><div class="hp-bar" style="background:var(--line)"><i style="width:${ps.pct}%;background:var(--accent)"></i></div></button>`; })():''}
<select class="mn-in" data-act="objProy" style="margin-top:${pr?'10px':'0'}"><option value="">${pr?'Desvincular':'— Ninguno —'}</option>${state.proyectos.map(x=>`<option value="${x.id}" ${x.id===p.proyecto_id?'selected':''}>${esc((x.code?x.code+' · ':'')+x.nombre)}</option>`).join("")}</select></div>`;
  const rv=objRevOf(o,cm)||{};
  const revCard=`<div class="mn-card"><h3>Revisión de ${mesNombre(cm)} <span>${rv.sem||rv.nota?'hecha':'pendiente'}</span></h3><div class="og-sem">${Object.entries(SEM).map(([k,v])=>`<button class="${rv.sem===k?'on '+k:''}" data-act="objRevSem" data-o="${o.id}" data-k="${k}">● ${v[0]}</button>`).join("")}</div><textarea class="mn-ta" rows="2" data-act="objRevNota" data-o="${o.id}" data-ev="input" placeholder="Una línea: qué avanzó o qué traba…">${esc(rv.nota||'')}</textarea></div>`;
  const hist=(o.reviews||[]).filter(r=>r.month!==cm&&objRevTxt(r)).sort((a,b)=>b.month.localeCompare(a.month));
  const histCard=hist.length?`<div class="mn-card"><h3>Revisiones anteriores <span>${hist.length}</span></h3>${hist.slice(0,state.objFold["_h"+o.id]?99:4).map(r=>`<div class="og-rv"><b>${r.sem?`<i style="background:${SEM[r.sem][1]}"></i>`:''}${monthLabel(r.month)}</b>${esc(objRevTxt(r)).slice(0,260)}</div>`).join("")}${hist.length>4?`<button class="mn-link" data-act="objFold" data-k="_h${o.id}">${state.objFold["_h"+o.id]?'Ver menos':`Ver las ${hist.length}`}</button>`:''}</div>`:'';
  const linked=state.tasks.filter(t=>t.obj===o.tag), lo=linked.filter(isOpen).length;
  const tasksCard=`<div class="mn-card"><h3>Tareas con la etiqueta <span>${linked.length}</span></h3><div class="mn-hint" style="margin:0 0 8px">${lo} abierta${lo===1?'':'s'} · ${linked.length-lo} cerrada${linked.length-lo===1?'':'s'}</div><button class="mn-link" data-act="objVerTareas" data-id="${esc(o.tag)}">Ver en Seguimiento →</button><button class="mn-link" data-act="newTaskObj" data-id="${esc(o.tag)}">＋ Nueva tarea para este objetivo</button></div>`;
  return `<div class="mn-bar"><button class="btn-ghost btn-sm" data-act="backObj">← Objetivos</button><div class="spacer"></div><button class="link-danger mn-del" data-act="objDel" data-id="${o.id}">Eliminar objetivo</button></div>
<div class="og-head">
<div class="og-tag"><input value="${esc(o.tag)}" data-act="objF" data-f="tag" placeholder="ETIQUETA" title="Etiqueta (las tareas se vinculan por esta etiqueta)"></div>
<textarea class="og-name" rows="1" data-act="objF" data-f="name" data-ev="input" placeholder="Nombre del objetivo">${esc(o.name)}</textarea>
<div class="mn-meta"><select class="mn-chip" data-act="objF" data-f="area">${optionList(state.areas,o.area,"— sin área —")}</select><select class="mn-chip" data-act="objF" data-f="owner">${optionList(state.responsables,o.owner,"— responsable —")}</select><span class="mn-chip ro">Ciclo ${shortM(MONTHS[0])} → ${shortM(MONTHS[MONTHS.length-1])}</span><span class="ob-est ${e[1]}">${e[0]}</span></div>
<div class="og-prog" id="og-prog">${objProgHtml(s)}</div>
</div>
<div class="mn-grid">
<div class="mn-main"><div class="hsec-h">Plan de acción</div>${pasHtml}${futuros.map(mesBlock).join("")}${planMas}
${p.legacy&&p.legacy.length?`<p class="mn-hint" style="margin-top:18px">Las acciones de la grilla anterior se pasaron a esta lista (cada una al primer mes que tenía pendiente). La grilla original quedó guardada.</p>`:''}</div>
<aside class="mn-side">${revCard}${meta}${proyCard}${tasksCard}${histCard}</aside>
</div>`;
}

/* ---------- revisión mensual de todos ---------- */
function objRevision(){
  const cm=currentYM(), f=state.objRevFilt;
  let list=state.objetivos.slice();
  if(f==="sin") list=list.filter(o=>!objRevOf(o,cm));
  if(f==="late") list=list.filter(o=>objStats(o).late);
  const all=state.objetivos, rev=all.filter(o=>objRevOf(o,cm)).length, late=all.filter(o=>objStats(o).late).length;
  const insts=all.flatMap(o=>objInst(o).filter(x=>x.m===cm)), idone=insts.filter(x=>x.done).length;
  const rows=list.map(o=>{ const s=objStats(o), I=objInst(o).filter(x=>x.m<=cm&&(x.m===cm||!x.done)), rv=objRevOf(o,cm)||{};
    return `<div class="or"><span class="ob-pct" style="--oc:${avanceColor(s.pct)}">${s.pct}<small>%</small></span>
<div class="or-m"><div class="ob-t">${o.tag?`<span class="tag">${esc(o.tag)}</span>`:''}<button class="or-n" data-act="openObj" data-id="${o.id}">${esc(o.name||'(sin nombre)')}</button></div>
${I.map(x=>accRow(o,x.a,x.m,{ro:true,tag:x.m<cm&&!x.a.rec?'viene de '+mesNombre(x.m):''})).join("")||'<div class="mn-hint">Sin acciones para este mes.</div>'}
<div class="om-add sm"><span>＋</span><input placeholder="Acción para ${mesNombre(addM(cm,1))} y Enter" data-act="objAccAdd" data-o="${o.id}" data-m="${addM(cm,1)}" data-ev="keydown" data-addm="${o.id}"></div></div>
<div class="or-r"><div class="og-sem">${Object.entries(SEM).map(([k,v])=>`<button class="${rv.sem===k?'on '+k:''}" data-act="objRevSem" data-o="${o.id}" data-k="${k}">${v[0]}</button>`).join("")}</div><textarea class="mn-ta" rows="2" data-act="objRevNota" data-o="${o.id}" data-ev="input" placeholder="Una línea: qué avanzó o qué traba…">${esc(rv.nota||'')}</textarea></div></div>`; }).join("");
  const cerrada=state.objRev[cm];
  return `<div class="mn-bar"><button class="btn-ghost btn-sm" data-act="objRevClose0">← Objetivos</button></div>
<div class="or-head"><div class="hsec-h">Revisión mensual · 10 minutos</div><h2 class="big-h">${Cap(mesNombre(cm))}.</h2>
<p class="pp-txt">${all.length} objetivo${all.length===1?'':'s'} · <b>${rev} revisado${rev===1?'':'s'}</b> · ${insts.length} acci${insts.length===1?'ón':'ones'} para este mes, ${idone} cumplida${idone===1?'':'s'}${cerrada?` · <b>revisión cerrada el ${fmt(cerrada)}</b>`:''}</p>
<div class="or-f"><button class="fchip ${!f?'on':''}" data-act="objRevFilt" data-k="">Todos</button><button class="fchip ${f==='sin'?'on':''}" data-act="objRevFilt" data-k="sin">Sin revisar (${all.length-rev})</button><button class="fchip ${f==='late'?'on':''}" data-act="objRevFilt" data-k="late">Con acciones atrasadas (${late})</button></div></div>
<div class="or-list">${rows||'<div class="hempty">Nada en este filtro.</div>'}</div>
<div class="or-foot"><span class="mn-hint">Al cerrar, lo que quede sin tildar de este mes pasa a ${mesNombre(addM(cm,1))} marcado como atrasado. Las acciones mensuales no se mueven.</span><div class="spacer"></div><button class="btn-ghost" data-act="objRevMesa">Sumar a la próxima Mesa Ejecutiva</button><button class="btn-primary" data-act="objRevClose">${cerrada?'Volver a cerrar':'Cerrar revisión de '+mesNombre(cm)}</button></div>`;
}

/* ---------- Inicio: objetivos del mes ---------- */
function homeObjetivos(){
  if(!state.objetivos.length) return "";
  const cm=currentYM(), d=+today().slice(8,10), pm=addM(cm,-1);
  const items=state.objetivos.flatMap(o=>objInst(o).filter(x=>!x.done&&x.m<=cm).map(x=>({o,...x}))).sort((a,b)=>a.m.localeCompare(b.m));
  let aviso="";
  if(d<=10&&!state.objRev[pm]&&state.objetivos.some(o=>objInst(o).some(x=>x.m===pm))) aviso=`<button class="ho-av" data-act="objRevGo">Revisión de ${mesNombre(pm)} pendiente · hacerla ahora →</button>`;
  else if(d>=20&&!state.objRev[cm]) aviso=`<button class="ho-av" data-act="objRevGo">Revisión de ${mesNombre(cm)} pendiente · hacerla ahora →</button>`;
  if(!items.length&&!aviso) return "";
  const MAX=7, list=state.hoObjAll?items:items.slice(0,MAX);
  return `<section class="pp-sec"><div class="pp-h"><div><div class="hsec-h">Objetivos</div><h2 class="big-h">Este mes.</h2></div><p class="pp-txt">${items.length} acci${items.length===1?'ón':'ones'} de tus objetivos para ${mesNombre(cm)}${items.some(x=>x.m<cm)?', incluidas las atrasadas':''}. Tildalas a medida que las cumplís.</p></div>
${aviso}<div class="ho-list">${list.map(x=>accRow(x.o,x.a,x.m,{ro:true,tag:(x.o.tag||'')+(x.m<cm&&!x.a.rec?' · atrasada de '+mesNombre(x.m):'')})).join("")}</div>
${items.length>MAX?`<button class="pp-more" data-act="hoObjAll">${state.hoObjAll?'Ver menos':`Ver las ${items.length} →`}</button>`:''}<button class="pp-more" data-act="goCard" data-id="objetivos" style="margin-left:18px">Ir a Objetivos →</button></section>`;
}

/* ---------- acciones ---------- */
function taskFromAcc(o,a,m){
  if(!(a.t||"").trim()){ toast("Escribí la acción primero"); return null; }
  const due=lastDayOf(m)<today()?today():lastDayOf(m);
  const t={id:crypto.randomUUID(),n:state.seq++,created:today(),prio:"",log:[logEntry("new","Creada desde una acción del objetivo "+(o.tag||o.name))],title:a.t.trim(),status:"sin",due,area:state.areas.includes(o.area)?o.area:"",resp:a.resp||"",obj:o.tag||"",url:"",file:null,detail:`Acción del objetivo ${o.tag||''} · ${monthLabel(m)}`,recur:"",subs:[],cuad:""};
  state.tasks.unshift(t); saveTaskNow(t.id);
  if(a.rec){ a.taskIds=a.taskIds||{}; a.taskIds[m]=t.id; } else a.taskId=t.id;
  return t;
}
const findAcc=el=>{ const o=getObjById(el.dataset.o||state.objSel); if(!o)return [null,null]; return [o,objP(o).acciones.find(a=>a.id===el.dataset.a)]; };
function objRevSet(o,f,v){ const cm=currentYM(); o.reviews=o.reviews||[]; let r=objRevOf(o,cm); if(!r){ r={month:cm,sem:"",nota:""}; o.reviews.push(r); } r[f]=v; objSave(o); }
Object.assign(ACTIONS,{
  objAccChk:(el)=>{ const [o,a]=findAcc(el); if(!a)return; const m=el.dataset.m, t=taskById(accTaskId(a,m)), was=accDone(a,m);
    if(t) setField(t.id,'status',was?'sin':'comp');
    if(a.rec){ a.doneM=a.doneM||{}; if(was)delete a.doneM[m]; else a.doneM[m]=true; } else a.done=!was;
    objSave(o); render(); if(!was) toast(t?`Acción cumplida · ${taskCode(t)} completada`:"Acción cumplida"); },
  objAccTxt:(el)=>{ const [o,a]=findAcc(el); if(!a)return; a.t=el.value; const t=taskById(a.taskId); objSave(o); },
  objAccResp:(el)=>{ const [o,a]=findAcc(el); if(!a)return; a.resp=el.value; objSave(o); },
  objAccRec:(el)=>{ const [o,a]=findAcc(el); if(!a)return; a.rec=!a.rec; if(a.rec){ a.doneM=a.doneM||{}; if(a.done)a.doneM[a.mes]=true; } objSave(o); render(); toast(a.rec?`«${a.t||'Acción'}» se repite todos los meses desde ${mesNombre(a.mes)}`:"Dejó de repetirse"); },
  objAccDel:(el)=>{ const [o,a]=findAcc(el); if(!a)return; if((a.t||"").trim()&&!confirm(`¿Quitar la acción «${a.t}»?${a.rec?' Se quita de todos los meses.':''}`))return; const p=objP(o); p.acciones=p.acciones.filter(x=>x!==a); objSave(o); render(); },
  objAccMove:(el)=>{ const [o,a]=findAcc(el); if(!a)return; a.orig=a.orig||a.mes; a.mes=currentYM(); objSave(o); render(); },
  objAccTask:(el)=>{ const [o,a]=findAcc(el); if(!a)return; const t=taskFromAcc(o,a,el.dataset.m); if(t){ objSave(o); render(); toast(`Tarea ${taskCode(t)} creada · al completarla se tilda la acción`); } },
  objAccAdd:(el,e)=>{ if(e.key!=='Enter')return; const v=el.value.trim(); if(!v)return; const o=getObjById(el.dataset.o); if(!o)return; objP(o).acciones.push({id:newId(),t:v,resp:o.owner||"",mes:el.dataset.m,done:false,rec:false}); objSave(o); render(); focusSoon(`[data-addm="${el.dataset.addm}"]`); },
  objAddMonth:(el)=>{ if(!el.value)return; state.objAddM=el.dataset.o+"|"+el.value; render(); focusSoon(`[data-addm="${el.value}"]`); },
  objFold:(el)=>{ state.objFold[el.dataset.k]=!state.objFold[el.dataset.k]; render(); },
  objProy:(el)=>{ const o=getObjById(state.objSel); if(!o)return; objP(o).proyecto_id=el.value; objSave(o); render(); },
  objInd:(el)=>{ const o=getObjById(state.objSel); if(!o)return; o.indicators[+el.dataset.i][el.dataset.f]=el.value; objSave(o);
    const st=objStats(o), pg=document.getElementById("og-prog"); if(pg) pg.innerHTML=objProgHtml(st);
    const eb=document.querySelector(".og-head .ob-est"); if(eb){ const e=OBJ_EST[st.est]; eb.className="ob-est "+e[1]; eb.textContent=e[0]; } },
  objIndAdd:()=>{ const o=getObjById(state.objSel); if(!o)return; o.indicators=o.indicators||[]; o.indicators.push({name:"",unit:"",base:"",target:"",current:""}); objSave(o); render(); },
  objIndDel:(el)=>{ const o=getObjById(state.objSel); if(!o)return; o.indicators.splice(+el.dataset.i,1); objSave(o); render(); },
  objRevSem:(el)=>{ const o=getObjById(el.dataset.o); if(!o)return; const cur=(objRevOf(o,currentYM())||{}).sem; objRevSet(o,"sem",cur===el.dataset.k?"":el.dataset.k); render(); },
  objRevNota:(el)=>{ const o=getObjById(el.dataset.o); if(!o)return; objRevSet(o,"nota",el.value); },
  objRevOpen:()=>{ state.objRevView=true; state.objSel=null; render(); scrollTopPage(); },
  objRevGo:()=>{ state.view='objetivos'; state.objSel=null; state.objRevView=true; render(); scrollTopPage(); },
  objRevClose0:()=>{ state.objRevView=false; render(); },
  objRevFilt:(el)=>{ state.objRevFilt=el.dataset.k; render(); },
  objRevClose:()=>{ const cm=currentYM(), nx=addM(cm,1); let n=0;
    state.objetivos.forEach(o=>{ let ch=false; objP(o).acciones.forEach(a=>{ if(!a.rec&&(a.mes||cm)<=cm&&!accDone(a,a.mes)){ a.orig=a.orig||a.mes; a.mes=nx; n++; ch=true; } }); if(ch)objSave(o); });
    state.objRev[cm]=today(); scheduleSaveSettings(); render(); toast(n?`Revisión cerrada · ${n} acci${n===1?'ón pasó':'ones pasaron'} a ${mesNombre(nx)}`:`Revisión de ${mesNombre(cm)} cerrada`); },
  objRevMesa:()=>{ const cm=currentYM(), t0=today();
    const notas=state.objetivos.map(o=>{ const s=objStats(o), rv=objRevOf(o,cm)||{}; return `${o.tag||o.name}: ${s.pct}%${rv.sem?' · '+SEM[rv.sem][0]:''}${s.late?` · ${s.late} atrasada${s.late===1?'':'s'}`:''}${rv.nota?' — '+rv.nota:''}`; }).join("\n");
    const titulo=`Objetivos · revisión de ${mesNombre(cm)}`;
    const mesa=state.reuniones.filter(r=>r.area==='mesa'&&(r.tipo==='mesa'||!r.tipo));
    const prox=mesa.filter(r=>(r.fecha||'')>=t0).sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||''))[0];
    if(prox){ const m=reuM(prox); const ex=m.agenda.find(a=>a.t===titulo); if(ex) ex.notas=notas; else m.agenda.push({id:newId(),t:titulo,quien:"Alejandro",notas,dec:[],ok:false}); scheduleSaveReu(prox.id); toast(`Sumado al orden del día de la Mesa del ${fmt(prox.fecha)}`); return; }
    const ult=mesa.sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''))[0];
    if(ult){ const cur=(ult.pend||"").split("\n").filter(x=>x.trim()); if(!cur.includes(titulo))cur.push(titulo); ult.pend=cur.join("\n"); scheduleSaveReu(ult.id); toast("No hay una Mesa agendada: quedó como pendiente y se carga al crear la próxima"); return; }
    toast("Todavía no hay reuniones de Mesa Ejecutiva"); },
  objVerTareas:(el)=>{ state.filters={estado:"",area:"",resp:"",venc:"",q:"",prio:"",mine:"",proy:"",obj:el.dataset.id}; state.showDone=true; go("tareas"); state.taskView="tabla"; render(); toast("Mostrando las tareas del objetivo "+el.dataset.id+" · «Limpiar filtros» para ver todas"); },
  objDel:(el)=>{ const o=getObjById(el.dataset.id); if(!o)return; if(!confirm(`¿Eliminar el objetivo «${o.tag||o.name}»? No se puede deshacer.`))return; state.objetivos=state.objetivos.filter(x=>x!==o); if(typeof deleteObjDb==='function')deleteObjDb(o.id); state.objSel=null; render(); },
  hoObjAll:()=>{ state.hoObjAll=!state.hoObjAll; render(); },
});
