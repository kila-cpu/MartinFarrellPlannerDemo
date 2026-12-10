/* Shared by the office planner (admin.html) and the crew app (app.html): one localStorage store. */
/* ---------- dates ---------- */
const pad = n => String(n).padStart(2,'0');
const iso = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const add = (s,n) => { const d = parse(s); d.setDate(d.getDate()+n); return iso(d); };
const TODAY = iso(new Date());
const addWork = (s,n) => { let d = s, k = Math.abs(n), st = n<0?-1:1; while (k>0){ d = add(d,st); const w = parse(d).getDay(); if (w!==0 && w!==6) k--; } return d; };
const monOf = s => add(s, -((parse(s).getDay()+6)%7));
const DOW = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const fLong = s => { const d=parse(s); return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
const fShort = s => { const d=parse(s); return `${DOW[d.getDay()].slice(0,3)} ${d.getDate()} ${MON[d.getMonth()].slice(0,3)}`; };
const fDM = s => { const d=parse(s); return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`; };
const esc = s => String(s??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- reference data ---------- */
const EMP = ['Jimmy Roy','Donald','Jerick Solano','Conor','Pat','Mia Lee','Shannon Farrell','Eugene','Kieran Hobbs','Kathlyn','Darren','Richard Price','Sean','Dee Jay','Peter','Martin Mooney','Mathew Banawa','Luis Byrne','Colin McEvoy','Sophia Farrell','Lee Farrell','Gerard','Chris','Naven','Amy','Megan','Jeff','Gian']
  .map((n,i) => ({ id:'e'+(i+1), name:n, init:n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() }));
const E = id => EMP.find(e => e.id===id) || {name:'?', init:'?'};
const C = (...names) => names.map(n => (EMP.find(e => e.name.toLowerCase().startsWith(n.toLowerCase()))||{}).id).filter(Boolean);
const TYPES = { 'Pre-Poling':'#C21F1F', 'Switch Out':'#2C64D8', 'Traffic':'#D9820B', 'Fibres':'#7A3FC4', 'Pots':'#0E8C8C', 'Plant Hire':'#178A5B', 'OHL Traffic':'#B45309', 'Other':'#6b7280' };
const CLIENTS = ['ESB','KTL','Other'];
const ESB_TYPES = ['Switch Out','Traffic','Pre-Poling'];
const OHL = ['KTL',"Murphy's"];
const MACHINE_TYPES = ['JCB','Track','Mini','Hiab','Vac'];
const TRAFFIC_CUSTOMERS = ['Ormond Tree Care','Conal Tree Care'];
const CATS = { esb:'ESB', ohl:'OHL Contractor', traffic:'Non-ESB Traffic' };
const clientList = () => [...new Set(['ESB', ...OHL, ...TRAFFIC_CUSTOMERS, ...S.jobs.map(j => j.client)])];
const DIVS = ['Finglas','Portlaoise Dave','Kilkenny','Murphys'];
const ABS = { al:'A/L', sick:'Sick', unpaid:'Unpaid', other:'Other' };
const STATUS = { booked:['Booked','p-blue'], done:['Completed','p-green'], payment:['Gone for payment','p-pink'], cancelled:['Cancelled','p-grey'] };
const MATS = ['1x219','1x260','1x262','1x263','1x315','1x Stay','2x Stay','1x 45m','2x 45m','1x 25m','1x 15m','1x Coiled','1x Class 3','1x 45m Earth'];
const PLANT = ['JCB','TM','JCB + TM','Traffic','Vac','2x Track'];
// Subcontractors ("subbies") booked per job with a number per day, e.g. GKTM x3
const SUBBIES_DEFAULT = [
  { id:'s1', name:'GKTM', service:'Traffic management', contact:'' },
  { id:'s2', name:'CHM', service:'Traffic management', contact:'' },
  { id:'s3', name:'TMC', service:'Traffic management', contact:'' }
];
const SB = id => (S.subbies||[]).find(x => x.id===id) || { name:'?', service:'' };
const subsText = j => (j.subs||[]).filter(x => x.qty>0).map(x => `${SB(x.sub).name} x${x.qty}`).join(', ');
const subsOn = (date, filter) => { const t = {}; S.jobs.filter(j => j.date===date && j.status!=='cancelled' && (!filter || filter(j))).forEach(j => (j.subs||[]).forEach(x => { t[x.sub] = (t[x.sub]||0) + (+x.qty||0); })); return t; };
const APPJOBS = [
  {cu:'1344015 RATHVILLY', div:'Portlaoise Dave', mat:'2x262 1x260 1x219 2x stays 4x45m 1x15m'},
  {cu:'1344104 KILDANGAN', div:'Portlaoise Dave', mat:'1x262 2x45m'},
  {cu:'1338032 CHERRY ORCHARD', div:'Finglas', mat:'1x262 2x stays 25s copper'},
  {cu:'1342710 LEIXLIP', div:'Finglas', mat:'1x219'},
  {cu:'1340502 BALLYFERMOT', div:'Finglas', mat:'10x Class 3 6x219'},
  {cu:'1343089 BALBRIGGAN', div:'Finglas', mat:'3x262 1x260 1x263 8x stays 2x45m 2x25m'},
  {cu:'1343206 STRAFFAN', div:'Finglas', mat:'1x262 1x263 2x stay 1x15m'},
  {cu:'1343025 KILCOCK', div:'Finglas', mat:'10x260 9x262 1x263 25x stays 2x45m 3x25m'},
  {cu:'134099 NEWCASTLE', div:'Finglas', mat:'1x315 1x262 4x stays 2x25m'},
  {cu:'1337566 BALBRIGGAN', div:'Finglas', mat:'2x263 4x stays 2x25m'},
  {cu:'1333452', div:'Kilkenny', mat:''},
  {cu:'1342261', div:'Portlaoise Dave', mat:''}
];

const allJobs = () => APPJOBS.concat(S.extraJobs||[]);
/* ---------- state ---------- */
const KEY = 'mf-planner-v4';
function seed(){
  const D = o => addWork(TODAY, o-2);
  let n = 0; const jobs = [];
  const J = (o,x) => jobs.push(Object.assign({ id:'j'+(++n), date:D(o), client:'ESB', type:'Pre-Poling', area:'', division:'Finglas', cu:'', materials:'', equipment:'', picw:'', picwPhone:'', crew:[], notes:'', time:'07:30', status:'booked' }, x));
  // last week (completed, not yet gone for payment)
  J(-4,{type:'Pre-Poling', area:'Kildare', division:'Portlaoise Dave', cu:'1336120', materials:'1x262 1x Stay 1x 25m', crew:C('Kathlyn','Darren'), status:'done'});
  J(-4,{type:'Switch Out', area:'Tullamore', division:'Portlaoise Dave', cu:'1335477', equipment:'JCB + TM', materials:'1x Class 3', picw:'Martin Walsh', picwPhone:'087 000 1122', crew:C('Richard','Sean'), status:'done'});
  J(-3,{type:'Traffic', area:'Kilkenny', division:'Kilkenny', cu:'1333452', picw:'James Tobin', picwPhone:'086 000 4471', crew:C('Donald','Jerick'), status:'done'});
  J(-3,{type:'Pre-Poling', area:'Finglas', cu:'1337566 BALBRIGGAN', materials:'2x263 4x stays 2x25m', crew:C('Mia','Shannon'), status:'payment'});
  J(-3,{type:'Fibres', area:'Lucan', equipment:'TM', picw:'Karl Nolan', picwPhone:'085 000 3390', crew:C('Amy'), status:'done'});
  // Monday (from the March diary page)
  J(0,{type:'Traffic', area:'Dublin', cu:'1315144', picw:'Mark Nicholson', picwPhone:'087 000 2210', crew:C('Mia','Sophia'), status:'cancelled', time:'07:00'});
  J(0,{type:'Switch Out', area:'Dublin', cu:'1310296', equipment:'JCB + TM, TMC x2', picw:'Alex Paraschiv', picwPhone:'083 000 5521', crew:C('Jimmy'), status:'payment', time:'07:00'});
  J(0,{type:'Traffic', area:'Kilkenny', division:'Kilkenny', cu:'1319981', picw:'James Tobin', picwPhone:'086 000 4471', crew:C('Donald','Jerick'), status:'payment'});
  J(0,{type:'Fibres', area:'Dublin', equipment:'TM', picw:'Karl Nolan', picwPhone:'085 000 3390', crew:C('Amy'), status:'payment'});
  J(0,{type:'Pots', area:'Ballyfermot', equipment:'TMC x2', notes:'Concrete arrived 11:40, booked @ 2pm – Peter', crew:C('Dee Jay','Peter'), status:'done'});
  J(0,{type:'Pre-Poling', area:'Clondalkin', cu:'1320671', materials:'1x219 1x Coiled', crew:C('Conor','Pat'), status:'payment'});
  J(0,{type:'Pre-Poling', area:'Celbridge', cu:'1324709', materials:'1x219 1x 15m', equipment:'TM', crew:C('Mia','Shannon'), status:'payment'});
  J(0,{type:'Switch Out', area:'Naas – Danore', equipment:'Traffic, JCB', crew:[], status:'cancelled'});
  J(0,{type:'Pre-Poling', area:'Naas', cu:'1320573', materials:'1x262 2x 45m 1x Stay', crew:C('Eugene','Kieran'), status:'payment'});
  J(0,{type:'Pre-Poling', area:'Portlaoise', division:'Portlaoise Dave', cu:'1315980', materials:'1x219 1x Coiled', crew:C('Kathlyn','Darren'), status:'payment'});
  J(0,{type:'Pre-Poling', area:'Monasterevin', division:'Portlaoise Dave', cu:'1314791', materials:'1x315 2x Stay 1x 25m', crew:C('Richard','Sean'), status:'payment'});
  J(0,{type:'Pre-Poling', area:'Monasterevin', division:'Portlaoise Dave', cu:'1308550', materials:'1x262 1x260 2x Stay 2x 45m', crew:C('Richard','Sean'), status:'payment', time:'13:00'});
  // Tuesday (from the June diary page)
  J(1,{type:'Switch Out', area:'Dublin – Drumree', cu:'1309294', equipment:'JCB + TM, GKTM x3', materials:'1x Class 3', crew:C('Sean','Pat'), status:'payment', time:'07:00'});
  J(1,{type:'Switch Out', area:'Straffan', materials:'2x Stay', picw:'Sean McGoldrick', picwPhone:'087 000 7781', crew:C('Sean','Pat'), status:'payment', time:'12:30'});
  J(1,{type:'Pre-Poling', area:'Cullahill, Portlaoise', division:'Portlaoise Dave', cu:'1331453', materials:'1x262 2x Stay 2x 45m', crew:C('Gian','Conor'), status:'payment'});
  J(1,{type:'Switch Out', area:'Portlaoise – Brakelane', division:'Portlaoise Dave', cu:'F0912831', equipment:'JCB, Traffic, Vac', picw:'Martin Walsh', picwPhone:'087 000 1122', crew:C('Darren','Donald','Peter','Jerick','Jeff'), status:'done'});
  J(1,{type:'Switch Out', area:'Killeigh, Portlaoise', division:'Portlaoise Dave', cu:'1314771', equipment:'JCB, Traffic', materials:'1x262', notes:'260 spar keg', picw:'Adrienne Farrell', picwPhone:'089 000 6634', crew:C('Richard','Amy'), status:'payment'});
  J(1,{type:'Pre-Poling', area:'Blessington', cu:'1329038', materials:'1x260 1x Stay 1x 25m', crew:C('Naven','Kathlyn'), status:'payment'});
  J(1,{type:'Switch Out', area:'Naas – Saggart', cu:'1323199', equipment:'JCB, Traffic, GKTM x3', materials:'2x Class 3', crew:C('Mia','Shannon'), status:'done'});
  J(1,{type:'Switch Out', area:'Portlaoise', division:'Portlaoise Dave', materials:'1x 45m Earth', picw:'Kerran Kelly', picwPhone:'086 000 9902', crew:C('Colin','Luis'), status:'payment'});
  J(1,{type:'Switch Out', area:'Athy Road', division:'Portlaoise Dave', cu:'9018 33143', equipment:'JCB + TM, GKTM x3', materials:'1x260 1x Stay', notes:'Busy main road – Athy Road', crew:C('Megan','Shannon','Peter'), status:'payment'});
  // Wednesday (today) – jobs from the Jobs list
  J(2,{type:'Pre-Poling', area:'Rathvilly', division:'Portlaoise Dave', cu:'1344015 RATHVILLY', materials:'2x262 1x260 1x219 2x stays 4x45m 1x15m', equipment:'JCB + TM', crew:C('Kathlyn','Darren'), status:'booked'});
  J(2,{type:'Pre-Poling', area:'Kildangan', division:'Portlaoise Dave', cu:'1344104 KILDANGAN', materials:'1x262 2x45m', crew:C('Richard','Sean','Kieran'), status:'booked'});
  J(2,{type:'Pre-Poling', area:'Cherry Orchard', cu:'1338032 CHERRY ORCHARD', materials:'1x262 2x stays 25s copper', crew:C('Martin','Jeff'), status:'done', time:'07:00'});
  J(2,{type:'Pre-Poling', area:'Leixlip', cu:'1342710 LEIXLIP', materials:'1x219', crew:C('Conor','Pat'), status:'booked'});
  J(2,{type:'Switch Out', area:'Ballyfermot', cu:'1340502 BALLYFERMOT', materials:'10x Class 3 6x219', equipment:'TMC x2', picw:'Alex Paraschiv', picwPhone:'083 000 5521', crew:C('Jimmy','Dee Jay'), status:'booked'});
  J(2,{type:'Traffic', area:'Kilkenny', division:'Kilkenny', cu:'1333452', picw:'James Tobin', picwPhone:'086 000 4471', crew:C('Donald','Jerick'), status:'booked'});
  // Thursday / Friday – booked ahead
  J(3,{type:'Pre-Poling', area:'Balbriggan', cu:'1343089 BALBRIGGAN', materials:'3x262 1x260 1x263 8x stays 2x45m 2x25m', equipment:'JCB + TM', crew:C('Mia','Shannon'), status:'booked'});
  J(3,{type:'Pre-Poling', area:'Straffan', cu:'1343206 STRAFFAN', materials:'1x262 1x263 2x stay 1x15m', crew:C('Richard','Sean'), status:'booked'});
  J(3,{type:'Switch Out', area:'Naas', equipment:'JCB, Traffic', picw:'Sean McGoldrick', picwPhone:'087 000 7781', crew:C('Conor','Pat'), status:'booked'});
  J(4,{type:'Pre-Poling', area:'Kilcock', cu:'1343025 KILCOCK', materials:'10x260 9x262 1x263 25x stays 2x45m 3x25m', equipment:'JCB + TM, GKTM x3', crew:C('Mia','Richard','Sophia','Lee'), status:'booked'});
  J(4,{type:'Pre-Poling', area:'Newcastle', cu:'134099 NEWCASTLE', materials:'1x315 1x262 4x stays 2x25m', crew:[], status:'booked'});
  // OHL contractor plant (from the KTL weekly plant order / diary) and non-ESB traffic
  const O = (o, x) => J(o, Object.assign({ cat:'ohl', client:'KTL', type:'Plant Hire', division:'', qty:1, machine:'Track', picw:'Jose', picwPhone:'087 000 4410' }, x));
  [1,2,3].forEach(o => {
    O(o,{ area:'Athlone', machine:'Track', qty:3, crew:C('Lee','Mathew','Luis'), status: o<2 ? 'done' : 'booked' });
    O(o,{ area:'Portlaoise', machine:'Hiab', crew:C('Colin'), picw:'Steven', picwPhone:'086 000 2281', status: o<2 ? 'done' : 'booked' });
  });
  O(2,{ area:'Longford', machine:'Track', crew:C('Megan'), picw:'Steven', picwPhone:'086 000 2281' });
  O(3,{ client:"Murphy's", type:'OHL Traffic', area:'Kilkenny', machine:'', qty:0, crew:C('Jeff','Gerard'), picw:'Declan', picwPhone:'085 000 7720', notes:'2-man traffic crew' });
  J(2,{ cat:'traffic', client:'Ormond Tree Care', type:'Traffic', area:'Thomastown, Kilkenny', division:'', time:'10:00', finish:'15:00', crew:C('Naven','Amy','Gian'), picw:'Ormond site lead', picwPhone:'087 000 3318', notes:'3-man crew' });
  J(4,{ cat:'traffic', client:'Conal Tree Care', type:'Traffic', area:'Bray, Wicklow', division:'', time:'08:00', finish:'16:00', crew:C('Amy','Megan'), notes:'' });
  jobs.forEach(j => { if (!j.cat) j.cat = 'esb'; if (j.cat==='ohl' && j.machine) j.equipment = j.qty+'x '+j.machine; });
  // pull subby numbers out of the plant text into their own list
  const SUBN = { GKTM:'s1', CHM:'s2', TMC:'s3' };
  jobs.forEach(j => { j.subs = []; j.equipment = j.equipment.replace(/,?\s*(GKTM|CHM|TMC) x(\d+)/g, (m, nm, q) => { j.subs.push({ sub:SUBN[nm], qty:+q }); return ''; }).replace(/^,\s*/,'').trim(); });
  const addSub = (cu, sub, qty) => { const j = jobs.find(x => x.cu===cu); if (j) j.subs.push({ sub, qty }); };
  addSub('1320573','s2',2); addSub('1331453','s2',1); addSub('1344015 RATHVILLY','s2',2); addSub('1333452','s2',1); addSub('1343089 BALBRIGGAN','s1',2); addSub('1343206 STRAFFAN','s2',1);
  jobs.filter(j => j.client==='Ormond Tree Care').forEach(j => j.subs.push({ sub:'s2', qty:2 }));
  // crew who have opened today's booking in the app
  jobs.filter(j => j.date===D(2) && j.crew.length>1).slice(0,3).forEach(j => j.seen = [j.crew[0]]);
  return {
    jobs, seq:n, aseq:6, subbies:JSON.parse(JSON.stringify(SUBBIES_DEFAULT)), sbseq:3,
    absences:[
      {id:'a1', emp:C('Kieran')[0], type:'al', from:D(1), to:D(4), note:''},
      {id:'a2', emp:C('Eugene')[0], type:'sick', from:D(1), to:D(2), note:'Rang in sick'},
      {id:'a3', emp:C('Gerard')[0], type:'unpaid', from:D(2), to:D(2), note:''},
      {id:'a4', emp:C('Chris')[0], type:'al', from:D(0), to:D(4), note:'Week off'},
      {id:'a5', emp:C('Gian')[0], type:'al', from:D(4), to:D(4), note:''},
      {id:'a6', emp:C('Conor')[0], type:'al', from:D(7), to:D(8), note:'Wedding', pending:true}
    ],
    notes:{ [D(1)]:'Total 3 crews', [D(2)]:'Check materials for Kilcock' }
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch(e) {}
if (!S || !S.jobs) S = seed();
if (!S.subbies || !S.subbies.length){ S.subbies = JSON.parse(JSON.stringify(SUBBIES_DEFAULT)); S.sbseq = 3; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} };
const absOn = (date, emp) => S.absences.filter(a => a.from<=date && a.to>=date && (!emp || a.emp===emp));
