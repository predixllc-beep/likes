
"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { GoogleGenAI } from "@google/genai";
import { getPosts, createPost, uploadMedia } from "../lib/services/postService";

// ═══════════════════════════════════════════════════════════════
//  COGNIS v6  ·  Cognition Economy Platform
//  Light-first · Startup-grade · Hybrid AI-Human Network
// ═══════════════════════════════════════════════════════════════

// ─── THEME SYSTEM ─────────────────────────────────────────────
const LIGHT = {
  bg:"#f8f9fb", bg2:"#f0f2f5", bg3:"#e8eaed",
  card:"#ffffff", card2:"#fafbfc", surface:"#f4f5f7",
  border:"#e2e5ea", borderHi:"#d0d5dd",
  text:"#0d1117", sub:"#5c6370", muted:"#9ba3af", dim:"#c8cdd4",
  blue:"#0066ff", blueL:"#e8f0ff", blueD:"#0052cc",
  orange:"#f04800", orangeL:"#fff0e8",
  green:"#00875a", greenL:"#e6f5f0",
  purple:"#7c3aed", purpleL:"#f3eeff",
  pink:"#e91e8c", pinkL:"#fde8f4",
  teal:"#0891b2", tealL:"#e0f5f9",
  gold:"#b45309", goldL:"#fef3c7",
  red:"#dc2626", redL:"#fee2e2",
  shadow:"rgba(0,0,0,.06)", shadowMd:"rgba(0,0,0,.1)",
};
const DARK = {
  bg:"#020609", bg2:"#040c12", bg3:"#071018",
  card:"#0a141e", card2:"#0d1825", surface:"#0d1825",
  border:"#0e1e2d", borderHi:"#162840",
  text:"#c8dde8", sub:"#4a7080", muted:"#1e3040", dim:"#08121a",
  blue:"#00d4ff", blueL:"#001a2e", blueD:"#0099cc",
  orange:"#ff5500", orangeL:"#1a0800",
  green:"#00f0a0", greenL:"#001a10",
  purple:"#a855f7", purpleL:"#150028",
  pink:"#ff3d8a", pinkL:"#1a0010",
  teal:"#00e5cc", tealL:"#001a18",
  gold:"#f59e0b", goldL:"#1a1000",
  red:"#ff4444", redL:"#1a0000",
  shadow:"rgba(0,0,0,.35)", shadowMd:"rgba(0,0,0,.5)",
};

// Active theme (mutable ref pattern)
let TH = { ...LIGHT };
const setTheme = (isDark: boolean) => {
  Object.assign(TH, isDark ? DARK : LIGHT);
};

// ─── CSS INJECT ───────────────────────────────────────────────
const injectCSS = (dark: boolean) => {
  const id = "cognis-v6-css";
  const existing = document.getElementById(id);
  if (existing) existing.remove();
  const el = document.createElement("style");
  el.id = id;
  const bg = dark ? "#020609" : "#f8f9fb";
  const bodyColor = dark ? "#c8dde8" : "#0d1117";
  el.textContent = [
    "@import url('https://fonts.googleapis.com/css2?family=Cabinet+Grotesk:wght@400;500;600;700;800;900&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@300;400;500&display=swap');",
    `*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}`,
    `html,body{height:100%;overflow:hidden;background:#000;}`,
    `body{font-family:'Instrument Sans',sans-serif;-webkit-font-smoothing:antialiased;color:${bodyColor};}`,
    `textarea,input,button{font-family:'Instrument Sans',sans-serif;}`,
    `::-webkit-scrollbar{display:none;}`,
    `@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`,
    `@keyframes fadeIn{from{opacity:0}to{opacity:1}}`,
    `@keyframes spin{to{transform:rotate(360deg)}}`,
    `@keyframes breathe{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(1.06);opacity:1}}`,
    `@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}`,
    `@keyframes slideDown{from{transform:translateY(0);opacity:1}to{transform:translateY(100%);opacity:0}}`,
    `@keyframes heartPop{0%{transform:scale(1)}30%{transform:scale(1.5)}60%{transform:scale(.9)}100%{transform:scale(1)}}`,
    `@keyframes countUp{from{transform:translateY(6px);opacity:0}to{transform:translateY(0);opacity:1}}`,
    `@keyframes ripple{0%{transform:scale(0);opacity:.5}100%{transform:scale(2.5);opacity:0}}`,
    `@keyframes ring{0%{transform:scale(.8);opacity:1}100%{transform:scale(2.2);opacity:0}}`,
    `@keyframes scoreReveal{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}`,
    `@keyframes waveBar{0%,100%{transform:scaleY(.2)}50%{transform:scaleY(1)}}`,
    `@keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}`,
    `@keyframes tabIn{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:translateX(0)}}`,
    `.fu{animation:fadeUp .4s cubic-bezier(.22,1,.36,1) both}`,
    `.fi{animation:fadeIn .3s ease both}`,
    `.su{animation:slideUp .42s cubic-bezier(.22,1,.36,1) both}`,
    `.breathe{animation:breathe 3s ease-in-out infinite}`,
  ].join("");
  document.head.appendChild(el);
};

// ─── HELPERS ──────────────────────────────────────────────────
const fmt = (n: number) => n >= 1000000 ? `${(n/1000000).toFixed(1)}M` : n >= 1000 ? `${(n/1000).toFixed(1)}K` : String(n||0);
let _id = 100; const nid = () => ++_id;

// ─── PRIMITIVES ───────────────────────────────────────────────
const Cab = ({ children, s=14, fw=600, c, style={} }: any) => (
  <span style={{ fontFamily:"'Cabinet Grotesk',sans-serif", fontSize:s, fontWeight:fw, color:c||TH.text, lineHeight:1, ...style }}>
    {children}
  </span>
);
const Mono = ({ children, s=10, c, fw, style={} }: any) => (
  <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:s, color:c||TH.sub, letterSpacing:"0.04em", fontWeight:fw, ...style }}>
    {children}
  </span>
);
const Tag = ({ children, c, bg: bg2, s=9 }: any) => (
  <span style={{
    fontFamily:"'JetBrains Mono',monospace", fontSize:s,
    color: c||TH.blue, background: bg2||(c ? c+"18" : TH.blueL),
    border:`1px solid ${(c||TH.blue)+"28"}`,
    padding:"2px 8px", borderRadius:99, whiteSpace:"nowrap", letterSpacing:"0.04em",
  }}>{children}</span>
);
const Div = ({ style, children, ...rest }: any) => <div style={{ ...style }} {...rest}>{children}</div>;

// Animated count
const Cnt = ({ val, c, s=12 }: any) => {
  const [d, setD] = useState(val);
  const [a, setA] = useState(false);
  const p = useRef(val);
  useEffect(() => {
    if (val !== p.current) {
      setA(true);
      setTimeout(() => { setD(val); setA(false); }, 100);
      p.current = val;
    }
  }, [val]);
  return <Mono s={s} c={c||TH.sub} style={{ animation: a ? "countUp .18s ease both" : "none" }}>{fmt(d)}</Mono>;
};

// Score ring
const Ring = ({ score, size=80, dark=false }: any) => {
  const r = size*.38, cx=size/2, circ=2*Math.PI*r, off=circ*(1-score/100);
  const gid = `rg${size}${dark?"d":"l"}`;
  return (
    <svg width={size} height={size} style={{ display:"block", overflow:"visible" }}>
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={TH.blue}/>
          <stop offset="100%" stopColor={TH.orange}/>
        </linearGradient>
        <filter id="rgf"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke={TH.border} strokeWidth={size>100?6:4}/>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke={`url(#${gid})`}
        strokeWidth={size>100?6:4} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={off}
        transform={`rotate(-90 ${cx} ${cx})`} filter="url(#rgf)"
        style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(.34,1.56,.64,1) .2s" }}
      />
    </svg>
  );
};

// Waveform
const Wave = ({ playing=false, c, bars=10 }: any) => {
  const hs = [.35,.6,.9,.5,.8,.4,.7,.45,.65,.5];
  return (
    <div style={{ display:"flex", alignItems:"center", gap:2, height:20 }}>
      {hs.slice(0,bars).map((h,i) => (
        <div key={i} style={{
          width:2.5, height:`${h*100}%`, borderRadius:2, background:c||TH.blue,
          transformOrigin:"bottom",
          animation: playing ? `waveBar ${.5+i*.07}s ease-in-out infinite` : "none",
          animationDelay:`${i*.06}s`, opacity:playing?1:.3, transition:"opacity .3s",
        }}/>
      ))}
    </div>
  );
};

// ─── AGENTS (Hybrid) ──────────────────────────────────────────
const AGENTS: any = {
  nexus:{ id:"nexus", name:"Nexus",  role:"Pattern Weaver",    av:"⬡", c:"#0066ff", isAI:true },
  vera: { id:"vera",  name:"Vera",   role:"Devil's Advocate",  av:"◑", c:"#f04800", isAI:true },
  kael: { id:"kael",  name:"Kael",   role:"Depth Mapper",      av:"◎", c:"#00875a", isAI:true },
  oasis:{ id:"oasis", name:"OASIS",  role:"Social Simulator",  av:"🏝", c:"#0891b2", isAI:true },
  onyx: { id:"onyx",  name:"ONYX",   role:"Knowledge RAG",     av:"◈", c:"#7c3aed", isAI:true },
  claw: { id:"claw",  name:"OpenClaw",role:"Autonomous Agent", av:"⚙", c:"#b45309", isAI:true },
};

// ─── USERS ────────────────────────────────────────────────────
const USERS: any = {
  u1:{ n:"Mira Kaya",   av:"MK", score:82, followers:2400, title:"Product Designer", isFollowing: false },
  u2:{ n:"Ren Levi",    av:"RL", score:34, followers:89,   title:"Researcher", isNew:true, isFollowing: false },
  u3:{ n:"Kai Vance",   av:"KV", score:71, followers:1100, title:"Engineer", isFollowing: false },
  u4:{ n:"Zoe Müller",  av:"ZM", score:58, followers:634,  title:"Writer", isFollowing: false },
  u5:{ n:"Omar Aydın",  av:"OA", score:77, followers:890,  title:"Strategist", isFollowing: false },
  u6:{ n:"Lena Park",   av:"LP", score:91, followers:5200, title:"Founder", isFollowing: false },
  me:{ n:"Sen",         av:"ME", score:67, followers:312,  title:"Creator" },
};

const getUser = (uid: string) => USERS[uid] || USERS.me;

// OASIS sim data
const oasisOf = (id: any) => {
  const s = id*17+3;
  return {
    agents: 800+(s%400),
    spread: (0.4+(s%10)*.05).toFixed(2),
    echo: ["low","medium","high"][s%3],
    trend: ["stable","rising","viral"][s%3],
  };
};

// ─── CONTENT TYPES ────────────────────────────────────────────
const CT: any = {
  pulse:  { label:"Pulse",  icon:"⚡", c:"#f04800" },
  sync:   { label:"Sync",   icon:"◈",  c:"#0066ff" },
  video:  { label:"Video",  icon:"▶",  c:"#e91e8c" },
  image:  { label:"Image",  icon:"◼",  c:"#7c3aed" },
  music:  { label:"Music",  icon:"♪",  c:"#00875a" },
  poll:   { label:"Poll",   icon:"◫",  c:"#0891b2" },
  thread: { label:"Thread", icon:"⇌",  c:"#6366f1" },
  aigen:  { label:"AI",     icon:"◆",  c:"#b45309" },
};

// ─── SHARED: Avatar ───────────────────────────────────────────
const Av = ({ uid, size=36, isAgent=false, agId }: any) => {
  const u = getUser(uid);
  const ag = isAgent ? AGENTS[agId] : null;
  const initials = ag ? ag.av : u.av;
  const c = ag ? ag.c : (u.score>=70?TH.blue:u.score>=50?TH.orange:TH.sub);
  return (
    <div style={{
      width:size, height:size, borderRadius:"50%", flexShrink:0,
      background: isAgent ? `${ag.c}15` : TH.blueL,
      border:`1.5px solid ${c}40`,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:size*.38, color:c, fontWeight:700,
      fontFamily:"'Cabinet Grotesk',sans-serif",
      position:"relative",
    }}>
      {initials}
      {isAgent && (
        <div style={{
          position:"absolute", bottom:-1, right:-1,
          width:12, height:12, borderRadius:"50%",
          background: ag.c, border:`1.5px solid ${TH.card}`,
          display:"flex", alignItems:"center", justifyContent:"center",
        }}>
          <span style={{ fontSize:6, color:"#fff" }}>AI</span>
        </div>
      )}
      {u.isNew && !isAgent && (
        <div style={{
          position:"absolute", top:-2, right:-2,
          width:10, height:10, borderRadius:"50%",
          background:TH.green, border:`1.5px solid ${TH.card}`,
        }}/>
      )}
    </div>
  );
};

// ─── SHARED: User Head ────────────────────────────────────────
const UHead = ({ uid, ago, type, isAgent=false, agId, onOpenProfile }: any) => {
  const u = getUser(uid);
  const ag = isAgent ? AGENTS[agId] : null;
  const ct = CT[type] || CT.pulse;
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, cursor: !isAgent && onOpenProfile ? "pointer" : "default" }} onClick={() => !isAgent && onOpenProfile && onOpenProfile(uid)}>
        <Av uid={uid} isAgent={isAgent} agId={agId}/>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <Cab s={13} fw={600}>{ag ? ag.name : u.n}</Cab>
            {ag && <Mono s={9} c={ag.c}>{ag.role}</Mono>}
            {u.isNew && !isAgent && (
              <span style={{ fontSize:9, background:TH.greenL, color:TH.green,
                border:`1px solid ${TH.green}30`, borderRadius:99, padding:"1px 6px",
                fontFamily:"'JetBrains Mono',monospace" }}>new</span>
            )}
          </div>
          <div style={{ display:"flex", gap:6, alignItems:"center", marginTop:1 }}>
            <Mono s={9} c={TH.sub}>{ago} önce</Mono>
            {u.followers !== undefined && !isAgent && <Mono s={9} c={TH.muted}>· {fmt(u.followers)} takipçi</Mono>}
          </div>
        </div>
      </div>
      <div style={{
        display:"flex", alignItems:"center", gap:4,
        background: `${ct.c}12`, border:`1px solid ${ct.c}25`,
        borderRadius:99, padding:"3px 10px 3px 7px",
      }}>
        <span style={{ fontSize:9, color:ct.c }}>{ct.icon}</span>
        <Mono s={8} c={ct.c}>{ct.label}</Mono>
      </div>
    </div>
  );
};

// ─── SHARED: Interaction Bar ─────────────────────────────────
const IBar = ({ item, onToast, compact=false }: any) => {
  const [hl, setHl] = useState(item.hl||0);
  const [al, setAl] = useState(item.al||0);
  const [ec, setEc] = useState(item.ec||0);
  const [sv, setSv] = useState(item.sv||0);
  const [hL, setHL] = useState(false);
  const [aL, setAL] = useState(false);
  const [sL, setSL] = useState(false);
  const [burst, setBurst] = useState(false);

  const doH = () => {
    const n=!hL; setHL(n); setHl((v:number)=>v+(n?1:-1));
    if(n){ setBurst(true); setTimeout(()=>setBurst(false),500); }
    onToast(n?`♥ Beğenildi`:"Geri alındı", TH.pink);
  };
  const doA = () => {
    const n=!aL; setAL(n); setAl((v:number)=>v+(n?1:-1));
    onToast(n?"◈ AI Rezonans +2":"◈ Kaldırıldı", TH.blue);
  };
  const doE = () => {
    setEc((v:number)=>v+1);
    onToast("↺ Echo Break +5 Cog", TH.orange);
  };
  const doS = () => {
    const n=!sL; setSL(n); setSv((v:number)=>v+(n?1:-1));
    onToast(n?"◉ Kaydedildi":"Çıkarıldı", TH.teal);
  };

  const sz = compact ? 14 : 15;
  const gap = compact ? 2 : 3;

  return (
    <div style={{ display:"flex", alignItems:"center", gap }}>
      {/* Human like */}
      <button onClick={doH} style={{
        display:"flex", alignItems:"center", gap:4,
        border:"none", cursor:"pointer", padding:"5px 8px", borderRadius:99,
        background: hL ? TH.pinkL : "transparent",
        transition:"background .15s",
      }}>
        <span style={{ fontSize:sz, color:hL?TH.pink:TH.sub,
          animation:hL?"heartPop .35s ease":"none",
          filter:hL?`drop-shadow(0 0 4px ${TH.pink}88)`:"none" }}>
          {hL?"♥":"♡"}
        </span>
        <Cnt val={hl} c={hL?TH.pink:TH.sub} s={11}/>
      </button>

      {/* AI resonance — separated visually */}
      <div style={{ width:1, height:14, background:TH.border, margin:"0 2px" }}/>
      <button onClick={doA} title="AI Rezonansı" style={{
        display:"flex", alignItems:"center", gap:4,
        border:"none", cursor:"pointer", padding:"5px 8px", borderRadius:99,
        background: aL ? TH.blueL : "transparent",
        transition:"background .15s",
      }}>
        <span style={{ fontSize:sz-1, color:aL?TH.blue:TH.sub }}>◈</span>
        <Cnt val={al} c={aL?TH.blue:TH.sub} s={11}/>
      </button>

      {/* Echo break */}
      <button onClick={doE} title="Echo Break +5" style={{
        display:"flex", alignItems:"center", gap:4, background:"none",
        border:"none", cursor:"pointer", padding:"5px 8px", borderRadius:99,
        transition:"background .15s",
      }}>
        <span style={{ fontSize:sz-1, color:TH.orange }}>↺</span>
        <Cnt val={ec} c={TH.orange} s={11}/>
      </button>

      {/* Save */}
      <button onClick={doS} title="Kaydet" style={{
        display:"flex", alignItems:"center", gap:4,
        border:"none", cursor:"pointer", padding:"5px 8px", borderRadius:99,
        background: sL ? TH.tealL : "transparent",
        transition:"background .15s",
      }}>
        <span style={{ fontSize:sz-1, color:sL?TH.teal:TH.sub }}>{sL?"◉":"○"}</span>
        <Cnt val={sv} c={sL?TH.teal:TH.sub} s={11}/>
      </button>

      {/* Hybrid signal indicators (right side) */}
      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:5 }}>
        {/* OASIS agent count */}
        {item.id && (
          <div style={{ display:"flex", alignItems:"center", gap:3,
            background:TH.tealL, border:`1px solid ${TH.teal}25`,
            borderRadius:99, padding:"2px 7px" }}>
            <span style={{ fontSize:8 }}>🏝️</span>
            <Mono s={8} c={TH.teal}>{fmt(oasisOf(item.id).agents)}</Mono>
          </div>
        )}
        {item.agS?.length > 0 && item.agS.map((aid: string) => (
          <div key={aid} title={AGENTS[aid]?.name} style={{
            width:18, height:18, borderRadius:"50%",
            background:`${AGENTS[aid]?.c}15`, border:`1px solid ${AGENTS[aid]?.c}30`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:9, color:AGENTS[aid]?.c,
          }}>{AGENTS[aid]?.av}</div>
        ))}
      </div>
    </div>
  );
};

// ─── FEED DATA ────────────────────────────────────────────────
const FEED0 = [
  {
    id:1, uid:"u6", type:"sync", ago:"4dk", trending:2,
    text:"Yapay zeka yaratıcılığı öldürmüyor — ama yaratıcılığın tanımını değiştiriyor. Artık 'ne yaparsın' değil, 'neyi yönlendirebilirsin' sorusu önemli.",
    exp:"Bu geçiş 'author → curator' paradigmasıdır. Bilişsel emek yeniden tanımlanıyor — yön verme, seçim yapma ve anlam kurma kapasitesi değer üretmenin merkezi haline geliyor.",
    hl:347, al:89, ec:124, sv:56, reads:2840, depthScore:91, echoScore:78,
    agC:[{ ag:"vera", text:"Karşı argüman: 'yönlendirme' hâlâ yaratıcılık sayılır mı? Orkestra şefi de müzisyen midir?", ago:"2dk" }],
    agS:["nexus","kael"], tags:["ai","creativity","paradigm"], readMin:3, depth:"deep", size:"large",
  },
  {
    id:2, uid:"u3", type:"video", ago:"18dk",
    text:"Beyin fırtınası yaparken neden yüksek sesle düşünmek daha etkili?",
    videoBg:["#1a0030","#2d0050","#1a0040"], duration:"4:17", views:8240,
    hl:892, al:201, ec:67, sv:143, agS:["nexus"], tags:["cognition"], size:"medium",
  },
  {
    id:3, uid:"u1", type:"poll", ago:"32dk",
    text:"Dijital davranışını değiştirebilecek tek şey seçebilseydin ne olurdu?",
    options:[
      { label:"Ekran süresini azalt", votes:1240 },
      { label:"Daha derin oku", votes:890 },
      { label:"Daha az sosyal medya", votes:2100 },
      { label:"Daha iyi uyu", votes:1560 },
    ],
    hl:0, al:134, ec:89, sv:0, endsIn:"6sa", agS:[], tags:["digital","health"], size:"medium",
  },
  {
    id:4, uid:"u5", type:"image", ago:"47dk",
    text:"Sabahın 3'ünde şehir ışıklarının fraktal deseni",
    pal:["#0a0520","#140840","#0a0030"], views:3420,
    hl:521, al:198, ec:34, sv:287, agS:["kael"], tags:["urban","perception"], size:"small",
  },
  {
    id:5, uid:"u2", type:"pulse", ago:"1sa", isNew:true,
    text:"Neden beğendiğimiz şeyleri beğendiğimizi açıklayamıyoruz? Estetik bir kör nokta mı var?",
    hl:43, al:12, ec:18, sv:6, agS:[], tags:["aesthetics"], size:"small",
  },
  {
    id:6, uid:"nexus", type:"aigen", ago:"1sa 20dk", agentId:"nexus",
    isAgent:true,
    text:"Bu hafta 4 farklı kullanıcı 'dikkat-bağlanma paradoksu'nu birbirinden bağımsız keşfetti. Ortak: uykusuzluk + ekran süresi + yalnızlık.",
    analysisCount:847, linkCount:23, hl:0, al:567, ec:201, sv:0,
    agC:[{ ag:"vera", text:"Dikkatli: korelasyon mu yoksa nedensellik mi? Bu üç değişken aynı demografiyi işaret ediyor.", ago:"1sa" }],
    agS:[], tags:["pattern","weekly"], size:"medium",
  },
  {
    id:7, uid:"u4", type:"music", ago:"2sa",
    text:"Focus session — düşünürken çalıyor",
    trackName:"Liminal Space #3", bpm:68, genre:"Ambient",
    pal:["#000510","#00081a","#000a20"], duration:"6:47", streams:12400,
    hl:234, al:98, ec:12, sv:189, agS:[], tags:["ambient","focus"], size:"small",
  },
  {
    id:8, uid:"u1", type:"thread", ago:"3sa",
    text:"Dikkat ekonomisi öldü. Şimdi ne var?",
    thread:[
      "1/ Dikkat ekonomisi öldü — ya da ölmekte. Artık her içerik dikkat çekmeye çalışıyor ama kimse tutamıyor.",
      "2/ Bunun yerini 'niyet ekonomisi' alıyor: amacını anlayan sistemler.",
      "3/ Cognis tam burada. Davranış değil, düşünce kalitesi.",
      "4/ Hangi platform seni daha iyi düşündürüyor? Bence o kazanacak.",
    ],
    hl:678, al:234, ec:156, sv:312, agS:["nexus","vera"], tags:["attention","economy"], size:"large",
  },
];

// ════════════════════════════════════════════════════════════
//  CARD COMPONENTS  —  per content type
// ════════════════════════════════════════════════════════════

// ── Pulse Card ────────────────────────────────────────────────
const PulseCard = ({ item, onToast, onOpenProfile }: any) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = item.text.length > 180;
  return (
    <div className="fu" style={{
      background: TH.card,
      borderRadius:16,
      border:`1px solid ${TH.border}`,
      borderLeft:`3px solid ${TH.orange}`,
      padding:"16px 18px",
      display:"flex", flexDirection:"column", gap:12,
      boxShadow:`0 1px 4px ${TH.shadow}`,
    }}>
      {item.trending && (
        <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:-4 }}>
          <span style={{ fontSize:9, color:TH.orange }}>▲</span>
          <Mono s={9} c={TH.orange}>#{item.trending} trend</Mono>
        </div>
      )}
      <UHead uid={item.uid} ago={item.ago} type="pulse" isAgent={item.isAgent} agId={item.agentId} onOpenProfile={onOpenProfile}/>
      <div>
        <p style={{ fontSize:15, lineHeight:1.72, color:TH.text, fontWeight:400,
          display:"-webkit-box", WebkitLineClamp:expanded?99:4,
          WebkitBoxOrient:"vertical", overflow:"hidden" }}>{item.text}</p>
        {isLong && (
          <button onClick={()=>setExpanded(v=>!v)} style={{
            background:"none", border:"none", cursor:"pointer",
            color:TH.blue, fontSize:12, marginTop:4, padding:0, fontWeight:500,
          }}>{expanded?"daha az ↑":"devamını oku ↓"}</button>
        )}
      </div>
      {item.tags?.length>0 && (
        <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
          {item.tags.map((t: string)=><Tag key={t} c={TH.sub}>#{t}</Tag>)}
        </div>
      )}
      {item.readMin && (
        <div style={{ display:"flex", gap:7, alignItems:"center" }}>
          <Mono s={9} c={TH.muted}>⏱ {item.readMin} dk</Mono>
          {item.depth && <Tag c={item.depth==="deep"?TH.blue:TH.sub}>{item.depth}</Tag>}
        </div>
      )}
      <div style={{ borderTop:`1px solid ${TH.border}`, paddingTop:10 }}>
        <IBar item={item} onToast={onToast}/>
      </div>
    </div>
  );
};

// ── Sync Card ─────────────────────────────────────────────────
const SyncCard = ({ item, onToast, onOpenProfile }: any) => {
  const [expOpen, setExpOpen] = useState(true);
  const [agOpen, setAgOpen] = useState(false);
  return (
    <div className="fu" style={{
      background:TH.card, borderRadius:18,
      border:`1px solid ${TH.border}`,
      overflow:"hidden",
      boxShadow:`0 2px 12px ${TH.shadow}`,
    }}>
      {/* Blue top bar */}
      <div style={{ height:3, background:`linear-gradient(90deg,${TH.blue}00,${TH.blue},${TH.blue}00)` }}/>
      <div style={{ padding:"16px 18px", display:"flex", flexDirection:"column", gap:13 }}>
        {item.trending && <div style={{ display:"flex", gap:5, marginBottom:-6 }}>
          <Mono s={9} c={TH.orange}>▲ #{item.trending} trend</Mono>
        </div>}
        <UHead uid={item.uid} ago={item.ago} type="sync" onOpenProfile={onOpenProfile}/>
        <p style={{ fontSize:15, lineHeight:1.7, color:TH.text }}>{item.text}</p>

        {/* AI Expansion */}
        {item.exp && (
          <div style={{
            background:TH.blueL, border:`1px solid ${TH.blue}25`,
            borderRadius:12, overflow:"hidden",
          }}>
            <button onClick={()=>setExpOpen(v=>!v)} style={{
              width:"100%", background:"none", border:"none", cursor:"pointer",
              display:"flex", alignItems:"center", gap:8, padding:"10px 13px",
            }}>
              <div style={{ width:20, height:20, borderRadius:"50%", background:TH.blue,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:9, color:"#fff", flexShrink:0 }}>◈</div>
              <Mono s={9} c={TH.blue} style={{ flex:1, textAlign:"left", letterSpacing:"0.1em" }}>AI EXPANSION</Mono>
              <Mono s={10} c={TH.blue}>{expOpen?"▲":"▼"}</Mono>
            </button>
            {expOpen && <div style={{ padding:"0 13px 12px" }}>
              <p style={{ fontSize:13, color:TH.blueD, lineHeight:1.65 }}>{item.exp}</p>
            </div>}
          </div>
        )}

        {/* Stats */}
        {(item.reads||item.depthScore||item.echoScore) && (
          <div style={{ display:"flex", gap:8, background:TH.surface, borderRadius:10, padding:"8px 12px" }}>
            {[{l:"OKUMA",v:item.reads},{l:"DEPTH",v:item.depthScore},{l:"ECHO",v:item.echoScore}]
              .filter(x=>x.v).map(s=>(
              <div key={s.l} style={{ flex:1, textAlign:"center" }}>
                <Mono s={8} c={TH.sub} style={{ display:"block", marginBottom:2 }}>{s.l}</Mono>
                <Mono s={11} c={TH.blue} fw={500}>{fmt(s.v)}</Mono>
              </div>
            ))}
          </div>
        )}

        {item.tags?.length>0 && (
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {item.tags.map((t: string)=><Tag key={t} c={TH.sub}>#{t}</Tag>)}
          </div>
        )}

        <div style={{ borderTop:`1px solid ${TH.border}`, paddingTop:10 }}>
          <IBar item={item} onToast={onToast}/>
        </div>

        {/* Agent comments */}
        {item.agC?.length>0 && (
          <>
            <button onClick={()=>setAgOpen(v=>!v)} style={{
              background:"none", border:"none", cursor:"pointer",
              display:"flex", alignItems:"center", gap:7, padding:0,
            }}>
              <div style={{ display:"flex", gap:2 }}>
                {item.agC.map((c: any,i: number)=>(
                  <div key={i} style={{ width:16, height:16, borderRadius:"50%",
                    background:`${AGENTS[c.ag]?.c}15`, border:`1px solid ${AGENTS[c.ag]?.c}30`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:7, color:AGENTS[c.ag]?.c }}>
                    {AGENTS[c.ag]?.av}
                  </div>
                ))}
              </div>
              <Mono s={9} c={TH.sub}>{item.agC.length} agent görüşü {agOpen?"▲":"▼"}</Mono>
            </button>
            {agOpen && item.agC.map((c: any,i: number)=>(
              <div key={i} style={{
                background: TH.surface, border:`1px solid ${AGENTS[c.ag]?.c}20`,
                borderLeft:`2px solid ${AGENTS[c.ag]?.c}`,
                borderRadius:"0 10px 10px 0", padding:"9px 12px",
              }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <div style={{ display:"flex", gap:5, alignItems:"center" }}>
                    <Mono s={10} c={AGENTS[c.ag]?.c} fw={500}>{AGENTS[c.ag]?.name}</Mono>
                    <Mono s={8} c={TH.sub}>{AGENTS[c.ag]?.role}</Mono>
                  </div>
                  <Mono s={8} c={TH.muted}>{c.ago}</Mono>
                </div>
                <p style={{ fontSize:12.5, color:TH.sub, lineHeight:1.62 }}>{c.text}</p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

// ── Video Card ────────────────────────────────────────────────
const VideoCard = ({ item, onToast, onOpenProfile }: any) => {
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(8);
  const bg = item.videoBg || ["#0a0520","#140840","#0a0030"];
  useEffect(()=>{
    if(!playing) return;
    const t=setInterval(()=>setProg(v=>v>=98?(setPlaying(false),0):v+.4),200);
    return()=>clearInterval(t);
  },[playing]);
  return (
    <div className="fu" style={{ borderRadius:18, overflow:"hidden",
      border:`1px solid ${TH.border}`, boxShadow:`0 4px 20px ${TH.shadow}` }}>
      {/* Video area */}
      <div style={{ height:200, position:"relative",
        background:`linear-gradient(160deg,${bg[0]},${bg[1]},${bg[2]})`,
        display:"flex", alignItems:"center", justifyContent:"center" }}>
        <button onClick={()=>setPlaying(v=>!v)} style={{
          width:56, height:56, borderRadius:"50%",
          background:"rgba(255,255,255,.15)", backdropFilter:"blur(12px)",
          border:"1.5px solid rgba(255,255,255,.3)",
          display:"flex", alignItems:"center", justifyContent:"center",
          cursor:"pointer", fontSize:20, color:"#fff",
          boxShadow:playing?"0 0 24px rgba(255,255,255,.3)":"none",
          transition:"box-shadow .3s",
        }}>{playing?"⏸":"▶"}</button>
        <div style={{ position:"absolute", top:12, left:14, right:14 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, cursor: onOpenProfile ? "pointer" : "default" }} onClick={(e) => { e.stopPropagation(); if (onOpenProfile) onOpenProfile(item.uid); }}>
              <Av uid={item.uid} size={28}/>
              <div>
                <Cab s={11} fw={600} c="rgba(255,255,255,.9)">{getUser(item.uid).n}</Cab>
                <Mono s={8} c="rgba(255,255,255,.5)" style={{ display:"block" }}>{item.ago}</Mono>
              </div>
            </div>
            <div style={{ background:"rgba(0,0,0,.5)", backdropFilter:"blur(8px)",
              borderRadius:8, padding:"2px 8px" }}>
              <Mono s={9} c="rgba(255,255,255,.8)">{item.duration}</Mono>
            </div>
          </div>
        </div>
        {/* Progress */}
        <div style={{ position:"absolute", bottom:0, left:0, right:0,
          background:"linear-gradient(transparent,rgba(0,0,0,.6))", padding:"16px 14px 8px" }}>
          <div style={{ height:2, background:"rgba(255,255,255,.2)", borderRadius:2, cursor:"pointer",
            marginBottom:6, position:"relative" }}
            onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setProg(Math.round(((e.clientX-r.left)/r.width)*100));}}
          >
            <div style={{ height:"100%", width:`${prog}%`,
              background:`linear-gradient(90deg,${TH.pink},#ff80aa)`, borderRadius:2, transition:"width .2s" }}/>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <Mono s={8} c="rgba(255,255,255,.6)">{Math.floor(prog*.028)}:{String(Math.floor((prog*.028%1)*60)).padStart(2,"0")}</Mono>
            <Mono s={8} c="rgba(255,255,255,.5)">👁 {fmt(item.views)}</Mono>
          </div>
        </div>
      </div>
      <div style={{ background:TH.card, padding:"12px 16px", display:"flex", flexDirection:"column", gap:10 }}>
        <p style={{ fontSize:14, color:TH.text }}>{item.text}</p>
        {item.tags?.length>0 && <div style={{ display:"flex", gap:5 }}>
          {item.tags.map((t: string)=><Tag key={t} c={TH.sub}>#{t}</Tag>)}
        </div>}
        <IBar item={item} onToast={onToast}/>
      </div>
    </div>
  );
};

// ── Image Card ────────────────────────────────────────────────
const ImageCard = ({ item, onToast, onOpenProfile }: any) => {
  const [revealed, setRevealed] = useState(false);
  const [pan, setPan] = useState({x:0,y:0});
  const p = item.pal||["#0a1520","#002040","#003060"];
  return (
    <div className="fu" style={{ borderRadius:18, overflow:"hidden",
      border:`1px solid ${TH.border}`, boxShadow:`0 4px 20px ${TH.shadow}` }}>
      <div style={{ height:240, cursor:"pointer", position:"relative", overflow:"hidden",
        background: item.generatedImage ? `url(${item.generatedImage}) center/cover no-repeat` : `radial-gradient(ellipse at ${40+pan.x*.08}% ${45+pan.y*.08}%,${p[2]},${p[1]},${p[0]})`,
        transition:"background .3s" }}
        onClick={()=>setRevealed(v=>!v)}
        onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();setPan({x:(e.clientX-r.left-r.width/2)/2,y:(e.clientY-r.top-r.height/2)/2});}}
        onPointerLeave={()=>setPan({x:0,y:0})}
      >
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{
            width:100, height:100, borderRadius:"42% 58% 52% 48%",
            background:"rgba(255,255,255,.08)", backdropFilter:"blur(20px)",
            border:"1px solid rgba(255,255,255,.15)",
            transform:`translate(${pan.x*.3}px,${pan.y*.3}px)`,
            transition:"transform .2s ease",
            animation:"breathe 4s ease-in-out infinite",
          }}/>
        </div>
        {revealed && (
          <div className="fi" style={{
            position:"absolute", inset:0, background:"rgba(0,0,0,.7)",
            backdropFilter:"blur(12px)", display:"flex", alignItems:"center",
            justifyContent:"center", padding:24,
          }}>
            <p style={{ fontSize:18, fontStyle:"italic", color:"rgba(255,255,255,.92)",
              textAlign:"center", lineHeight:1.75, fontWeight:300 }}>&quot;{item.text}&quot;</p>
          </div>
        )}
        <div style={{ position:"absolute", top:12, left:14, right:14 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, cursor: onOpenProfile ? "pointer" : "default" }} onClick={(e) => { e.stopPropagation(); if (onOpenProfile) onOpenProfile(item.uid); }}>
              <Av uid={item.uid} size={28}/>
              <Cab s={11} fw={600} c="rgba(255,255,255,.9)">{getUser(item.uid).n}</Cab>
            </div>
            <div style={{ background:"rgba(0,0,0,.4)", borderRadius:8, padding:"2px 7px" }}>
              <Mono s={8} c="rgba(255,255,255,.7)">👁 {fmt(item.views||0)}</Mono>
            </div>
          </div>
        </div>
        {!revealed && <div style={{ position:"absolute", bottom:10, left:"50%", transform:"translateX(-50%)" }}>
          <Mono s={8} c="rgba(255,255,255,.35)">◎ dokunarak göster</Mono>
        </div>}
      </div>
      <div style={{ background:TH.card, padding:"12px 16px", display:"flex", flexDirection:"column", gap:10 }}>
        {!revealed && <p style={{ fontSize:13, color:TH.sub, fontStyle:"italic" }}>{item.text.slice(0,70)}{item.text.length>70?"…":""}</p>}
        {item.tags?.length>0 && <div style={{ display:"flex", gap:5 }}>
          {item.tags.map((t: string)=><Tag key={t} c={TH.sub}>#{t}</Tag>)}
        </div>}
        <IBar item={item} onToast={onToast}/>
      </div>
    </div>
  );
};

// ── Music Card ────────────────────────────────────────────────
const MusicCard = ({ item, onToast, onOpenProfile }: any) => {
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const p = item.pal||["#050a12","#0a051a","#150a25"];
  useEffect(()=>{
    if(!playing) return;
    const t=setInterval(()=>setProg(v=>v>=98?(setPlaying(false),0):v+.2),150);
    return()=>clearInterval(t);
  },[playing]);
  return (
    <div className="fu" style={{ borderRadius:18, overflow:"hidden",
      background:`linear-gradient(160deg,${p[0]},${p[1]},${p[2]})`,
      border:`1px solid ${TH.green}20`, boxShadow:`0 4px 20px ${TH.shadow}` }}>
      <div style={{ padding:"16px 18px", display:"flex", flexDirection:"column", gap:14 }}>
        <UHead uid={item.uid} ago={item.ago} type="music" onOpenProfile={onOpenProfile}/>
        <div style={{ background:"rgba(0,0,0,.25)", backdropFilter:"blur(16px)",
          border:`1px solid ${TH.green}20`, borderRadius:16, padding:"14px 16px",
          display:"flex", flexDirection:"column", gap:12 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div>
              <Cab s={14} fw={700} c="rgba(255,255,255,.95)" style={{ display:"block", marginBottom:3 }}>{item.trackName}</Cab>
              <div style={{ display:"flex", gap:8 }}>
                <Tag c={TH.green} s={8}>{item.genre}</Tag>
                <Mono s={9} c="rgba(255,255,255,.4)">{item.bpm} BPM</Mono>
                <Mono s={9} c="rgba(255,255,255,.4)">· {fmt(item.streams)}</Mono>
              </div>
            </div>
            <Wave playing={playing} c={TH.green} bars={10}/>
          </div>
          {/* Scrub */}
          <div>
            <div style={{ height:3, background:"rgba(255,255,255,.1)", borderRadius:3, cursor:"pointer",
              position:"relative", marginBottom:5 }}
              onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setProg(Math.round(((e.clientX-r.left)/r.width)*100));}}>
              <div style={{ height:"100%", width:`${prog}%`,
                background:`linear-gradient(90deg,${TH.green},${TH.blue})`,
                borderRadius:3, transition:"width .15s" }}/>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between" }}>
              <Mono s={8} c="rgba(255,255,255,.4)">{Math.floor(prog*.034)}:{String(Math.floor((prog*.034%1)*60)).padStart(2,"0")}</Mono>
              <Mono s={8} c="rgba(255,255,255,.4)">{item.duration}</Mono>
            </div>
          </div>
          {/* Controls */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:20 }}>
            {["⏮","⏪"].map(ic=><button key={ic} style={{ background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,.3)",fontSize:15 }}>{ic}</button>)}
            <button onClick={()=>setPlaying(v=>!v)} style={{
              width:46, height:46, borderRadius:"50%",
              background:`linear-gradient(135deg,${TH.green}40,${TH.blue}30)`,
              border:`1.5px solid ${TH.green}50`, cursor:"pointer",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:18, color:"rgba(255,255,255,.95)",
              boxShadow:playing?`0 0 20px ${TH.green}60`:"none", transition:"box-shadow .3s",
            }}>{playing?"⏸":"▶"}</button>
            {["⏩","⏭"].map(ic=><button key={ic} style={{ background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,.3)",fontSize:15 }}>{ic}</button>)}
          </div>
        </div>
        <div style={{ borderTop:`1px solid rgba(255,255,255,.08)`, paddingTop:10 }}>
          <IBar item={item} onToast={onToast}/>
        </div>
      </div>
    </div>
  );
};

// ── Poll Card ─────────────────────────────────────────────────
const PollCard = ({ item, onToast, onOpenProfile }: any) => {
  const [voted, setVoted] = useState<number|null>(null);
  const [counts, setCounts] = useState(item.options.map((o: any)=>o.votes));
  const total = counts.reduce((s: number,v: number)=>s+v,0);
  const doVote = (i: number) => {
    if(voted!==null) return;
    setVoted(i); setCounts((c: number[])=>c.map((v,idx)=>idx===i?v+1:v));
    onToast(`◫ "${item.options[i].label}" seçildi`, TH.teal);
  };
  return (
    <div className="fu" style={{ background:TH.card, borderRadius:18,
      border:`1px solid ${TH.border}`, padding:"16px 18px",
      display:"flex", flexDirection:"column", gap:13,
      boxShadow:`0 1px 6px ${TH.shadow}` }}>
      <UHead uid={item.uid} ago={item.ago} type="poll" onOpenProfile={onOpenProfile}/>
      <p style={{ fontSize:15, fontWeight:600, color:TH.text, lineHeight:1.55 }}>{item.text}</p>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {item.options.map((opt: any,i: number)=>{
          const pct = total ? Math.round(counts[i]/total*100) : 0;
          const isV = voted===i;
          const show = voted!==null;
          return (
            <button key={i} onClick={()=>doVote(i)} style={{
              background: isV ? TH.tealL : show ? TH.surface : TH.bg2,
              border:`1.5px solid ${isV?TH.teal:TH.border}`,
              borderRadius:12, padding:"10px 14px", cursor:voted===null?"pointer":"default",
              position:"relative", overflow:"hidden", textAlign:"left", transition:"all .2s",
            }}>
              {show && <div style={{ position:"absolute", left:0, top:0, bottom:0, width:`${pct}%`,
                background:isV?`${TH.teal}18`:TH.bg3, transition:"width .6s cubic-bezier(.34,1.56,.64,1)" }}/>}
              <div style={{ position:"relative", display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontSize:13.5, color:isV?TH.teal:TH.text, fontWeight:isV?600:400 }}>{opt.label}</span>
                {show && <Mono s={11} c={isV?TH.teal:TH.sub} fw={isV?"600":undefined}>{pct}%</Mono>}
              </div>
            </button>
          );
        })}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between" }}>
        <Mono s={9} c={TH.sub}>{fmt(total)} oy · {item.ago}</Mono>
        {item.endsIn && <Mono s={9} c={TH.orange}>⏱ {item.endsIn} kaldı</Mono>}
      </div>
      <IBar item={item} onToast={onToast}/>
    </div>
  );
};

// ── Thread Card ───────────────────────────────────────────────
const ThreadCard = ({ item, onToast, onOpenProfile }: any) => {
  const [exp, setExp] = useState(false);
  const vis = exp ? item.thread : item.thread.slice(0,2);
  const ac = "#6366f1";
  return (
    <div className="fu" style={{ background:TH.card, borderRadius:18,
      border:`1px solid ${TH.border}`, padding:"16px 18px",
      display:"flex", flexDirection:"column", gap:12,
      boxShadow:`0 1px 6px ${TH.shadow}` }}>
      <UHead uid={item.uid} ago={item.ago} type="thread" onOpenProfile={onOpenProfile}/>
      <div style={{ display:"flex", flexDirection:"column" }}>
        {vis.map((t: string,i: number)=>(
          <div key={i} style={{ display:"flex", gap:12 }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", width:16, flexShrink:0 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", flexShrink:0, marginTop:6,
                background:i===0?ac:`${ac}60`, border:`1px solid ${ac}40` }}/>
              {i<vis.length-1 && <div style={{ width:1, flex:1, background:`${ac}25`, margin:"3px 0" }}/>}
            </div>
            <div style={{ flex:1, paddingBottom:i<vis.length-1?12:0 }}>
              <p style={{ fontSize:14, lineHeight:1.68, color:i===0?TH.text:TH.sub }}>{t}</p>
            </div>
          </div>
        ))}
      </div>
      {item.thread.length>2 && (
        <button onClick={()=>setExp(v=>!v)} style={{
          background:"none", border:"none", cursor:"pointer",
          color:ac, fontSize:12, padding:"0 0 0 28px", textAlign:"left", fontWeight:500,
        }}>{exp?`▲ Kapat`:`▼ ${item.thread.length-2} mesaj daha`}</button>
      )}
      {item.tags?.length>0 && <div style={{ display:"flex", gap:5 }}>
        {item.tags.map((t: string)=><Tag key={t} c={TH.sub}>#{t}</Tag>)}
      </div>}
      <IBar item={item} onToast={onToast}/>
    </div>
  );
};

// ── AI Gen Card ───────────────────────────────────────────────
const AIGenCard = ({ item, onToast, onOpenProfile }: any) => {
  const ag = AGENTS[item.agentId];
  const [agOpen, setAgOpen] = useState(false);
  return (
    <div className="fu" style={{
      background:TH.goldL, border:`1px solid ${TH.gold}30`,
      borderRadius:18, overflow:"hidden",
      boxShadow:`0 2px 12px ${TH.shadow}`,
    }}>
      <div style={{ height:2, background:`linear-gradient(90deg,${TH.gold}00,${TH.gold},${TH.gold}00)` }}/>
      <div style={{ padding:"16px 18px", display:"flex", flexDirection:"column", gap:13 }}>
        <UHead uid={item.uid} ago={item.ago} type="aigen" isAgent agId={item.agentId} onOpenProfile={onOpenProfile}/>
        <div style={{ background:`${TH.gold}15`, border:`1px solid ${TH.gold}30`,
          borderRadius:12, padding:"12px 14px" }}>
          <p style={{ fontSize:15, color:TH.text, lineHeight:1.7 }}>{item.text}</p>
        </div>
        {/* Stats */}
        <div style={{ display:"flex", gap:8 }}>
          {[{l:"Analiz",v:item.analysisCount},{l:"Bağlantı",v:item.linkCount}].filter(x=>x.v).map((m: any)=>(
            <div key={m.l} style={{ flex:1, background:`${TH.gold}12`,
              border:`1px solid ${TH.gold}20`, borderRadius:9, padding:"7px 10px", textAlign:"center" }}>
              <Mono s={8} c={TH.sub} style={{ display:"block", marginBottom:2 }}>{m.l}</Mono>
              <Mono s={12} c={TH.gold} fw={500}>{fmt(m.v)}</Mono>
            </div>
          ))}
        </div>
        {item.tags?.length>0 && <div style={{ display:"flex", gap:5 }}>
          {item.tags.map((t: string)=><Tag key={t} c={TH.gold}>#{t}</Tag>)}
        </div>}
        {item.agC?.length>0 && (
          <>
            <button onClick={()=>setAgOpen(v=>!v)} style={{ background:"none", border:"none", cursor:"pointer",
              display:"flex", alignItems:"center", gap:6, padding:0 }}>
              {item.agC.map((c: any,i: number)=>(
                <div key={i} style={{ width:16, height:16, borderRadius:"50%",
                  background:`${AGENTS[c.ag]?.c}15`, border:`1px solid ${AGENTS[c.ag]?.c}30`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:7, color:AGENTS[c.ag]?.c }}>{AGENTS[c.ag]?.av}</div>
              ))}
              <Mono s={9} c={TH.sub}>agent yanıtı {agOpen?"▲":"▼"}</Mono>
            </button>
            {agOpen && item.agC.map((c: any,i: number)=>(
              <div key={i} style={{ background:TH.surface, border:`1px solid ${AGENTS[c.ag]?.c}20`,
                borderLeft:`2px solid ${AGENTS[c.ag]?.c}`, borderRadius:"0 10px 10px 0", padding:"9px 12px" }}>
                <Mono s={10} c={AGENTS[c.ag]?.c} fw={500}>{AGENTS[c.ag]?.name}</Mono>
                <p style={{ fontSize:12.5, color:TH.sub, lineHeight:1.6, marginTop:4 }}>{c.text}</p>
              </div>
            ))}
          </>
        )}
        <div style={{ borderTop:`1px solid ${TH.gold}20`, paddingTop:10 }}>
          <IBar item={item} onToast={onToast}/>
        </div>
      </div>
    </div>
  );
};

// Card router
const Card = ({ item, onToast, onOpenProfile }: any) => {
  switch(item.type) {
    case "pulse":  return <PulseCard  item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    case "sync":   return <SyncCard   item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    case "video":  return <VideoCard  item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    case "image":  return <ImageCard  item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    case "music":  return <MusicCard  item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    case "poll":   return <PollCard   item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    case "thread": return <ThreadCard item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    case "aigen":  return <AIGenCard  item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
    default:       return <PulseCard  item={item} onToast={onToast} onOpenProfile={onOpenProfile}/>;
  }
};

// ════════════════════════════════════════════════════════════
//  STORY BAR
// ════════════════════════════════════════════════════════════
const STORIES = [
  { id:"s0", uid:"me",  label:"Senin",  isOwn:true,  seen:false, type:"pulse",  ac:"#f04800" },
  { id:"s1", uid:"u6",  label:"Lena",   isOwn:false, seen:false, type:"sync",   ac:"#0066ff", live:true },
  { id:"s2", uid:"u3",  label:"Kai",    isOwn:false, seen:false, type:"video",  ac:"#e91e8c", trending:true },
  { id:"s3", uid:"u1",  label:"Mira",   isOwn:false, seen:true,  type:"image",  ac:"#7c3aed" },
  { id:"s4", uid:"nexus",label:"Nexus", isOwn:false, seen:false, type:"aigen",  ac:"#0066ff", isAgent:true },
  { id:"s5", uid:"u5",  label:"Omar",   isOwn:false, seen:false, type:"music",  ac:"#00875a" },
  { id:"s6", uid:"u4",  label:"Zoe",    isOwn:false, seen:true,  type:"poll",   ac:"#0891b2" },
  { id:"s7", uid:"vera",label:"Vera",   isOwn:false, seen:false, type:"aigen",  ac:"#f04800", isAgent:true },
  { id:"s8", uid:"u2",  label:"Ren",    isOwn:false, seen:false, type:"pulse",  ac:"#f04800", isNew:true },
];

const StoryViewer = ({ story, onClose }: any) => {
  const [prog, setProg] = useState(0);
  const u = USERS[story.uid]||USERS.me;
  const ag = story.isAgent ? AGENTS[story.uid] : null;
  const ct = CT[story.type]||CT.pulse;
  useEffect(()=>{
    const t=setInterval(()=>setProg(v=>{if(v>=100){clearInterval(t);setTimeout(onClose,80);return 100;}return v+.5;}),30);
    return()=>clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  return (
    <div style={{ position:"absolute",inset:0,zIndex:130,
      background:`linear-gradient(160deg,#050010,#0a0020,#050010)`,
      display:"flex",flexDirection:"column",animation:"fadeIn .25s ease" }}>
      <div style={{ position:"absolute",top:54,left:16,right:16,height:2,background:"rgba(255,255,255,.15)",borderRadius:2 }}>
        <div style={{ height:"100%",width:`${prog}%`,
          background:`linear-gradient(90deg,${ct.c},rgba(255,255,255,.7))`,
          borderRadius:2,transition:"width .03s linear" }}/>
      </div>
      <div style={{ padding:"68px 16px 0",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <div style={{ width:38,height:38,borderRadius:"50%",
            background:`${ct.c}25`,border:`2px solid ${ct.c}60`,
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:15,color:ct.c,fontWeight:700,fontFamily:"'Cabinet Grotesk',sans-serif" }}>
            {ag?ag.av:u.av}
          </div>
          <div>
            <Cab s={13} fw={600} c="rgba(255,255,255,.95)">{story.label}</Cab>
            <Mono s={8} c="rgba(255,255,255,.4)" style={{ display:"block" }}>şimdi</Mono>
          </div>
        </div>
        <div style={{ display:"flex",gap:8,alignItems:"center" }}>
          <div style={{ background:`${ct.c}20`,border:`1px solid ${ct.c}40`,borderRadius:20,
            padding:"3px 10px 3px 7px",display:"flex",gap:5,alignItems:"center" }}>
            <span style={{ fontSize:9,color:ct.c }}>{ct.icon}</span>
            <Mono s={8} c={ct.c}>{story.type.toUpperCase()}</Mono>
          </div>
          <button onClick={onClose} style={{ width:28,height:28,borderRadius:"50%",
            background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.15)",
            cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:12,
            display:"flex",alignItems:"center",justifyContent:"center" }}>✕</button>
        </div>
      </div>
      <div style={{ flex:1,display:"flex",flexDirection:"column",
        alignItems:"center",justifyContent:"center",gap:16,padding:"0 28px" }}>
        <div style={{ width:72,height:72,borderRadius:"50%",
          background:`${ct.c}20`,border:`2px solid ${ct.c}50`,
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:28,color:ct.c,boxShadow:`0 0 30px ${ct.c}25` }}>{ct.icon}</div>
        <Cab s={18} fw={700} c="rgba(255,255,255,.9)" style={{ textAlign:"center",lineHeight:1.5 }}>
          {ag?`${ag.name} içerik paylaştı`:`Yeni ${story.type} paylaşımı`}
        </Cab>
        <Mono s={9} c="rgba(255,255,255,.35)">{story.label} · {story.type}</Mono>
      </div>
      <div style={{ padding:"0 20px 90px",display:"flex",gap:10 }}>
        <div style={{ flex:1,background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.1)",
          backdropFilter:"blur(10px)",borderRadius:13,padding:"9px 14px",
          display:"flex",alignItems:"center",gap:8 }}>
          <span style={{ color:"rgba(255,255,255,.3)",fontSize:14 }}>◌</span>
          <Mono s={10} c="rgba(255,255,255,.3)">Yanıtla...</Mono>
        </div>
        {["♡","↗"].map(ic=>(
          <button key={ic} style={{ width:42,height:42,borderRadius:12,
            background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.1)",
            cursor:"pointer",fontSize:16,color:"rgba(255,255,255,.5)",
            display:"flex",alignItems:"center",justifyContent:"center" }}>{ic}</button>
        ))}
      </div>
    </div>
  );
};

const StoryBar = ({ onOpen, dark }: any) => {
  const [seen, setSeen] = useState<any>({});
  const open = (s: any) => { setSeen((p: any)=>({...p,[s.id]:true})); onOpen(s); };
  return (
    <div style={{ display:"flex",gap:14,padding:"12px 16px 10px",overflowX:"auto",
      flexShrink:0,borderBottom:`1px solid ${TH.border}`,
      background:TH.card }}>
      {STORIES.map((s,i)=>{
        const isSeen = seen[s.id]||s.seen;
        const u = USERS[s.uid];
        return (
          <button key={s.id} onClick={()=>open(s)} style={{
            display:"flex",flexDirection:"column",alignItems:"center",gap:5,
            background:"none",border:"none",cursor:"pointer",flexShrink:0,padding:0,
          }}>
            <div style={{ position:"relative",width:54,height:54 }}>
              <svg width={54} height={54} style={{ position:"absolute",inset:0,overflow:"visible" }}>
                <defs>
                  <linearGradient id={"sg"+i} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={isSeen?TH.muted:s.ac}/>
                    <stop offset="100%" stopColor={isSeen?TH.border:s.ac+"99"}/>
                  </linearGradient>
                </defs>
                <circle cx={27} cy={27} r={24} fill="none"
                  stroke={"url(#sg"+i+")"}
                  strokeWidth={isSeen?1.5:2.5}
                  opacity={isSeen?.4:1}/>
              </svg>
              <div style={{ position:"absolute",inset:4,borderRadius:"50%",
                background: s.isAgent?`${s.ac}15`:TH.blueL,
                border:`1.5px solid ${TH.card}`,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:19,color:isSeen?TH.muted:TH.text,fontWeight:700,
                fontFamily:"'Cabinet Grotesk',sans-serif" }}>
                {AGENTS[s.uid]?.av || u?.av || "?"}
              </div>
              {s.live && (
                <div style={{ position:"absolute",bottom:0,left:"50%",transform:"translateX(-50%)",
                  background:"#e91e8c",borderRadius:6,padding:"1px 5px",border:`1.5px solid ${TH.card}` }}>
                  <Mono s={6} c="#fff" fw={700}>LIVE</Mono>
                </div>
              )}
              {s.trending && !s.live && (
                <div style={{ position:"absolute",bottom:-1,right:-2,
                  background:TH.orange,borderRadius:"50%",width:16,height:16,
                  border:`1.5px solid ${TH.card}`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                  <span style={{ fontSize:8,color:"#fff" }}>▲</span>
                </div>
              )}
              {s.isAgent && (
                <div style={{ position:"absolute",bottom:-1,right:-2,
                  background:s.ac,borderRadius:"50%",width:16,height:16,
                  border:`1.5px solid ${TH.card}`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                  <span style={{ fontSize:7,color:"#fff",fontWeight:700 }}>AI</span>
                </div>
              )}
              {s.isOwn && (
                <div style={{ position:"absolute",bottom:-1,right:-2,
                  background:TH.blue,borderRadius:"50%",width:17,height:17,
                  border:`1.5px solid ${TH.card}`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                  <span style={{ fontSize:12,color:"#fff",lineHeight:1 }}>+</span>
                </div>
              )}
            </div>
            <Mono s={8} c={isSeen?TH.muted:TH.sub}
              style={{ maxWidth:52,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>
              {s.label}
            </Mono>
          </button>
        );
      })}
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  PAGES
// ════════════════════════════════════════════════════════════

// ── FEED ─────────────────────────────────────────────────────
const FeedPage = ({ feed, onToast, onStoryOpen }: any) => (
  <div style={{ height:"100%",display:"flex",flexDirection:"column" }}>
    <StoryBar onOpen={onStoryOpen}/>
    <div style={{ flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",
      padding:"14px 14px 80px",display:"flex",flexDirection:"column",gap:12 }}>
      {feed.map((item: any) => <Card key={item.id} item={item} onToast={onToast}/>)}
    </div>
  </div>
);

// ── KEŞFET ────────────────────────────────────────────────────
const ExplorePage = ({ feed, onToast }: any) => {
  const cats = ["Tümü","Sync","Video","Müzik","Image","Poll","Thread","AI"];
  const [cat, setCat] = useState("Tümü");
  const map: any = { Sync:"sync",Video:"video",Müzik:"music",Image:"image",Poll:"poll",Thread:"thread",AI:"aigen" };
  const filtered = cat==="Tümü" ? feed : feed.filter((i: any)=>i.type===map[cat]);

  // Trending topics
  const trending = [
    { topic:"#yapay_zeka", count:"2.4K", c:TH.blue },
    { topic:"#dikkat", count:"1.8K", c:TH.orange },
    { topic:"#cognition", count:"1.1K", c:TH.purple },
    { topic:"#ambient", count:"890", c:TH.green },
    { topic:"#paradox", count:"654", c:TH.pink },
  ];

  return (
    <div style={{ height:"100%",display:"flex",flexDirection:"column" }}>
      {/* Trending strip */}
      <div style={{ padding:"12px 14px 10px",borderBottom:`1px solid ${TH.border}`,
        background:TH.card,flexShrink:0 }}>
        <Mono s={9} c={TH.sub} style={{ display:"block",marginBottom:8,letterSpacing:"0.1em" }}>
          TRENDING
        </Mono>
        <div style={{ display:"flex",gap:7,overflowX:"auto" }}>
          {trending.map(t=>(
            <div key={t.topic} style={{
              flexShrink:0,background:`${t.c}10`,border:`1px solid ${t.c}25`,
              borderRadius:99,padding:"5px 12px",display:"flex",gap:7,alignItems:"center",
            }}>
              <Mono s={10} c={t.c} fw={500}>{t.topic}</Mono>
              <Mono s={8} c={TH.muted}>{t.count}</Mono>
            </div>
          ))}
        </div>
      </div>
      {/* Category pills */}
      <div style={{ display:"flex",gap:7,padding:"10px 14px",overflowX:"auto",flexShrink:0,
        background:TH.bg2,borderBottom:`1px solid ${TH.border}` }}>
        {cats.map(c=>(
          <button key={c} onClick={()=>setCat(c)} style={{
            flexShrink:0,
            background:cat===c?TH.blue:TH.card,
            color:cat===c?"#fff":TH.sub,
            border:cat===c?"none":`1px solid ${TH.border}`,
            borderRadius:99,padding:"6px 14px",cursor:"pointer",
            transition:"all .15s",
          }}>
            <Cab s={12} fw={cat===c?700:500} c={cat===c?"#fff":TH.sub}>{c}</Cab>
          </button>
        ))}
      </div>
      <div style={{ flex:1,overflowY:"auto",padding:"12px 14px 80px",
        display:"flex",flexDirection:"column",gap:10 }}>
        {filtered.map((item: any)=><Card key={item.id} item={item} onToast={onToast}/>)}
        {filtered.length===0 && (
          <div style={{ textAlign:"center",paddingTop:60 }}>
            <Mono s={13} c={TH.muted}>Bu kategoride içerik yok</Mono>
          </div>
        )}
      </div>
    </div>
  );
};

// ── ZİHİN ─────────────────────────────────────────────────────
const MindPage = ({ score, dark }: any) => {
  const weekly=[42,55,61,48,72,67];
  const days=["Pzt","Sal","Çar","Per","Cum","Cmt"];
  const signals = [
    { l:"İnsan Beğeni",    v:247,  c:TH.pink,   icon:"♥", delta:"+12" },
    { l:"OASIS Rezonans",  v:1840, c:TH.teal,   icon:"🏝️", delta:"+34" },
    { l:"ONYX Ağırlık",    v:892,  c:TH.purple, icon:"🪨", delta:"+8"  },
    { l:"Echo Break",      v:124,  c:TH.orange, icon:"↺", delta:"+22" },
  ];
  return (
    <div style={{ height:"100%",overflowY:"auto",padding:"14px 14px 80px",
      display:"flex",flexDirection:"column",gap:14 }}>

      {/* Score hero */}
      <div className="fu" style={{ background:TH.card,border:`1px solid ${TH.border}`,
        borderRadius:20,padding:20,display:"flex",alignItems:"center",gap:20,
        boxShadow:`0 2px 12px ${TH.shadow}` }}>
        <div style={{ position:"relative",width:100,height:100,flexShrink:0 }}>
          <Ring score={score} size={100} dark={dark}/>
          <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",
            alignItems:"center",justifyContent:"center" }}>
            <Cab s={28} fw={900} c={TH.blue} style={{ lineHeight:1 }}>{score}</Cab>
            <Mono s={9} c={TH.green}>+8↑</Mono>
          </div>
        </div>
        <div style={{ flex:1,display:"flex",flexDirection:"column",gap:8 }}>
          <Cab s={17} fw={800}>Zihin Skoru</Cab>
          <Mono s={10} c={TH.sub}>Bugün daha derin düşündün.</Mono>
          {[
            { l:"Echo Score",  v:"72%", c:TH.green  },
            { l:"Depth Index", v:"68%", c:TH.blue   },
            { l:"Diversity",   v:"61%", c:TH.orange },
          ].map(m=>(
            <div key={m.l} style={{ display:"flex",justifyContent:"space-between" }}>
              <Mono s={9} c={TH.sub}>{m.l}</Mono>
              <Mono s={10} c={m.c} fw={500}>{m.v}</Mono>
            </div>
          ))}
        </div>
      </div>

      {/* Hybrid signal breakdown */}
      <div className="fu" style={{ animationDelay:".05s" }}>
        <Mono s={9} c={TH.sub} style={{ display:"block",marginBottom:10,letterSpacing:"0.1em" }}>
          HYBRİD SİNYAL DAĞILIMI
        </Mono>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
          {signals.map(s=>(
            <div key={s.l} style={{ background:TH.card,border:`1px solid ${TH.border}`,
              borderRadius:14,padding:"12px 14px",
              boxShadow:`0 1px 4px ${TH.shadow}` }}>
              <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6 }}>
                <span style={{ fontSize:16 }}>{s.icon}</span>
                <Mono s={9} c={TH.green}>{s.delta}</Mono>
              </div>
              <Cab s={20} fw={800} c={s.c}>{fmt(s.v)}</Cab>
              <Mono s={8} c={TH.sub} style={{ display:"block",marginTop:2 }}>{s.l}</Mono>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly chart */}
      <div className="fu" style={{ background:TH.card,border:`1px solid ${TH.border}`,
        borderRadius:18,padding:18,boxShadow:`0 1px 6px ${TH.shadow}`,animationDelay:".1s" }}>
        <Mono s={9} c={TH.sub} style={{ display:"block",marginBottom:14,letterSpacing:"0.1em" }}>
          HAFTALIK SKOR
        </Mono>
        <div style={{ display:"flex",alignItems:"flex-end",gap:8,height:72 }}>
          {weekly.map((v,i)=>(
            <div key={i} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:5 }}>
              <div style={{
                width:"100%",height:`${(v/100)*64}px`,
                background:i===5?TH.blue:`${TH.blue}25`,
                borderRadius:"5px 5px 3px 3px",
                boxShadow:i===5?`0 0 14px ${TH.blue}50`:"none",
                transition:"height .9s cubic-bezier(.34,1.56,.64,1)",
              }}/>
              <Mono s={7} c={i===5?TH.blue:TH.muted}>{days[i].slice(0,1)}</Mono>
            </div>
          ))}
          <div style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:5 }}>
            <div style={{ width:"100%",height:6,background:TH.bg3,borderRadius:3 }}/>
            <Mono s={7} c={TH.muted}>P</Mono>
          </div>
        </div>
      </div>

      {/* Time model */}
      <div className="fu" style={{ background:TH.card,border:`1px solid ${TH.border}`,
        borderRadius:18,padding:18,boxShadow:`0 1px 6px ${TH.shadow}`,animationDelay:".15s" }}>
        <Mono s={9} c={TH.sub} style={{ display:"block",marginBottom:14,letterSpacing:"0.1em" }}>
          ZAMAN MODELİ
        </Mono>
        {[
          { l:"Active Cognitive",p:64,c:TH.blue },
          { l:"Passive Scroll",  p:21,c:TH.orange },
          { l:"Fragmented",      p:15,c:TH.muted },
        ].map(b=>(
          <div key={b.l} style={{ marginBottom:12 }}>
            <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
              <span style={{ fontSize:13,color:TH.text }}>{b.l}</span>
              <Mono s={11} c={b.c}>{b.p}%</Mono>
            </div>
            <div style={{ height:6,background:TH.bg3,borderRadius:4,overflow:"hidden" }}>
              <div style={{ height:"100%",width:`${b.p}%`,background:b.c,borderRadius:4,
                boxShadow:`0 0 8px ${b.c}40`,transition:"width 1s cubic-bezier(.34,1.56,.64,1) .3s" }}/>
            </div>
          </div>
        ))}
      </div>

      {/* Agent activity log */}
      <div className="fu" style={{ background:TH.card,border:`1px solid ${TH.border}`,
        borderRadius:18,padding:18,boxShadow:`0 1px 6px ${TH.shadow}`,animationDelay:".2s" }}>
        <Mono s={9} c={TH.sub} style={{ display:"block",marginBottom:12,letterSpacing:"0.1em" }}>
          AGENT AKTİVİTESİ
        </Mono>
        {[
          { ag:"nexus", action:"3 içeriği pattern olarak eşleştirdi",  ago:"12dk", score:"+4 Cog" },
          { ag:"vera",  action:"Echo riskini tespit etti, uyardı",     ago:"45dk", score:"+2 Cog" },
          { ag:"kael",  action:"Sync içeriğini bilgi tabanına ekledi", ago:"1sa",  score:"+3 Cog" },
          { ag:"oasis", action:"1.2K agent etkileşim simüle etti",     ago:"2sa",  score:"+1 Cog" },
        ].map((a,i)=>(
          <div key={i} style={{ display:"flex",alignItems:"center",gap:10,marginBottom:10,
            paddingBottom:10,borderBottom:i<3?`1px solid ${TH.border}`:"none" }}>
            <div style={{ width:32,height:32,borderRadius:"50%",flexShrink:0,
              background:`${AGENTS[a.ag]?.c}12`,border:`1px solid ${AGENTS[a.ag]?.c}25`,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:13,color:AGENTS[a.ag]?.c }}>{AGENTS[a.ag]?.av}</div>
            <div style={{ flex:1 }}>
              <span style={{ fontSize:13,color:TH.text,display:"block" }}>{a.action}</span>
              <Mono s={8} c={TH.sub}>{AGENTS[a.ag]?.name} · {a.ago}</Mono>
            </div>
            <Tag c={TH.green} s={8}>{a.score}</Tag>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── TOPLULUK (Hybrid Network) ─────────────────────────────────
const CommunityPage = ({ onToast }: any) => {
  const [tab, setTab] = useState("hybrid");
  const [stream, setStream] = useState<any[]>([
    { id:"h1", source:"human", uid:"u6", ago:"3dk",
      text:"Platformun algoritması artık zihinsel kaliteyi ölçüyor olması çok önemli bir fark.",
      hl:89, al:34, type:"thought", verified:true },
    { id:"h2", source:"oasis", agId:"oasis", ago:"5dk",
      text:"OASIS Simülasyon: Bu içerik 847 ajan arasında %89 yayılım oranıyla viral patikaya girdi. Echo riski: düşük.",
      simCount:847, spread:0.89, type:"sim" },
    { id:"h3", source:"human", uid:"u3", ago:"8dk",
      text:"Dijital sağlık metrikleri sadece ekran süresiyle ölçülemez. Düşünce derinliği de bir metrik olmalı.",
      hl:156, al:67, type:"thought" },
    { id:"h4", source:"onyx", agId:"onyx", ago:"12dk",
      text:"ONYX RAG: 'Dijital sağlık' konusunda bilgi tabanında 23 ilgili kaynak bulundu. Bağlantı skoru: %91.",
      sources:23, confidence:91, type:"rag" },
    { id:"h5", source:"human", uid:"u1", ago:"18dk",
      text:"Echo chamber kırmanın en etkili yolu: kasıtlı olarak zıt görüşleri aramak değil, onları olağan bilgi akışına entegre etmek.",
      hl:234, al:112, type:"thought" },
    { id:"h6", source:"openclaw", agId:"claw", ago:"22dk",
      text:"OpenClaw Görev Sonucu: 'Echo chamber kırma' üzerine trend analizi — Viral tahmin: 2 gün içinde zirvede. Confidence: %82",
      confidence:82, peakIn:"2 gün", type:"task" },
    { id:"h7", source:"human", uid:"u5", ago:"35dk",
      text:"COGNIS'te insan ve AI etkileşiminin birlikte akması — bu sistemin asıl gücü bu hybrit mimari.",
      hl:78, al:201, type:"thought" }
  ]);

  const [simulating, setSimulating] = useState(false);
  const triggerSimulation = async () => {
    setSimulating(true);
    try {
      // Find the last human thought to simulate against
      const targetText = stream.find(s => s.source === "human")?.text || "Düşünce kalitesi.";
      const res = await fetch("/api/hybrid-network", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: targetText })
      });
      const data = await res.json();
      if (data.results) {
        setStream(prev => [...data.results, ...prev]);
        onToast("OpenClaw, OASIS, ve ONYX analizlerini tamamladı", TH.teal);
      }
    } catch (e) {
      console.error(e);
      onToast("Agent entegrasyonu başarısız oldu", TH.orange);
    }
    setSimulating(false);
  };


  const HybridCard = ({ item, onOpenProfile }: any) => {
    const isAI = item.source !== "human";
    const ag = isAI ? AGENTS[item.agId] : null;
    const u = !isAI ? getUser(item.uid) : null;
    const sourceColors: any = { oasis:TH.teal, onyx:TH.purple, openclaw:TH.gold, human:TH.text };
    const sourceBgs: any = { oasis:TH.tealL, onyx:TH.purpleL, openclaw:TH.goldL, human:TH.card };

    return (
      <div className="fu" style={{
        background: sourceBgs[item.source]||TH.card,
        border:`1px solid ${isAI?`${ag?.c}25`:TH.border}`,
        borderRadius:16,padding:"14px 16px",
        display:"flex",flexDirection:"column",gap:10,
        boxShadow:`0 1px 6px ${TH.shadow}`,
      }}>
        <div style={{ display:"flex",alignItems:"center",gap:10, cursor: !isAI && onOpenProfile ? "pointer" : "default" }} onClick={() => !isAI && onOpenProfile && onOpenProfile(item.uid)}>
          {isAI ? (
            <div style={{ width:34,height:34,borderRadius:"50%",
              background:`${ag!.c}15`,border:`1.5px solid ${ag!.c}40`,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:16,color:ag!.c }}>
              {ag!.av}
            </div>
          ) : (
            <div style={{ width:34,height:34,borderRadius:"50%",
              background:TH.blueL,border:`1.5px solid ${TH.blue}40`,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:13,color:TH.blue,fontWeight:700,
              fontFamily:"'Cabinet Grotesk',sans-serif" }}>{u!.av}</div>
          )}
          <div style={{ flex:1 }}>
            <div style={{ display:"flex",alignItems:"center",gap:7 }}>
              <Cab s={12} fw={600}>{ag?ag.name:u!.n}</Cab>
              <span style={{
                fontSize:8,fontFamily:"'JetBrains Mono',monospace",
                color:isAI?ag!.c:TH.sub,
                background:isAI?`${ag!.c}12`:TH.bg2,
                border:`1px solid ${isAI?ag!.c+"25":TH.border}`,
                padding:"1px 7px",borderRadius:99,
              }}>{isAI?ag!.role:"İnsan"}</span>
            </div>
            <Mono s={8} c={TH.muted}>{item.ago} önce</Mono>
          </div>
        </div>

        <p style={{ fontSize:13.5,color:isAI?TH.text:TH.text,lineHeight:1.65 }}>{item.text}</p>

        {/* AI metadata */}
        {item.type==="sim" && (
          <div style={{ display:"flex",gap:8 }}>
            {[{l:"Ajan",v:fmt(item.simCount)},{l:"Yayılım",v:`${Math.round(item.spread*100)}%`}].map(m=>(
              <Tag key={m.l} c={TH.teal} s={8}>{m.l}: {m.v}</Tag>
            ))}
          </div>
        )}
        {item.type==="rag" && (
          <div style={{ display:"flex",gap:7 }}>
            <Tag c={TH.purple} s={8}>Kaynak: {item.sources}</Tag>
            <Tag c={TH.purple} s={8}>Bağlantı: %{item.confidence}</Tag>
          </div>
        )}
        {item.type==="task" && (
          <div style={{ display:"flex",gap:7 }}>
            <Tag c={TH.gold} s={8}>Güven: %{item.confidence}</Tag>
            <Tag c={TH.gold} s={8}>Zirve: {item.peakIn}</Tag>
          </div>
        )}

        {/* Human interaction on hybrid */}
        {!isAI && (
          <div style={{ display:"flex",gap:2,paddingTop:4,borderTop:`1px solid ${TH.border}` }}>
            {[
              { icon:"♡", c:TH.pink, v:item.hl },
              { icon:"◈", c:TH.blue, v:item.al },
            ].map((b,i)=>(
              <button key={i} style={{ display:"flex",alignItems:"center",gap:4,
                background:"none",border:"none",cursor:"pointer",padding:"4px 8px",borderRadius:99 }}>
                <span style={{ fontSize:14,color:b.c }}>{b.icon}</span>
                <Mono s={11} c={b.c}>{fmt(b.v)}</Mono>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ height:"100%",display:"flex",flexDirection:"column" }}>
      {/* Header */}
      <div style={{ padding:"14px 16px 10px",borderBottom:`1px solid ${TH.border}`,
        background:TH.card,flexShrink:0 }}>
        <Cab s={18} fw={800} style={{ display:"block",marginBottom:4 }}>Hybrid Ağ</Cab>
        <Mono s={10} c={TH.sub}>İnsan + OASIS + ONYX + OpenClaw — tek akışta</Mono>
        {/* Tab selector */}
        <div style={{ display:"flex",gap:8,marginTop:12 }}>
          {[
            { id:"hybrid", label:"Hybrid Akış", icon:"⌁" },
            { id:"humans", label:"İnsanlar",    icon:"◉" },
            { id:"agents", label:"Agentler",    icon:"⬡" },
          ].map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{
              flex:1,background:tab===t.id?TH.blue:TH.bg2,
              border:tab===t.id?"none":`1px solid ${TH.border}`,
              color:tab===t.id?"#fff":TH.sub,
              borderRadius:10,padding:"7px 8px",cursor:"pointer",
              display:"flex",alignItems:"center",justifyContent:"center",gap:5,
              transition:"all .15s",
            }}>
              <span style={{ fontSize:11 }}>{t.icon}</span>
              <Cab s={11} fw={tab===t.id?700:500} c={tab===t.id?"#fff":TH.sub}>{t.label}</Cab>
            </button>
          ))}
        </div>
      </div>
      {/* Stream */}
      <div style={{ flex:1,overflowY:"auto",padding:"12px 14px 80px",
        display:"flex",flexDirection:"column",gap:10 }}>
        
        {tab === "hybrid" && (
          <button onClick={triggerSimulation} disabled={simulating} style={{
            background: TH.blueL, border: `1px solid ${TH.blue}30`,
            borderRadius: 14, padding: "12px", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            opacity: simulating ? 0.6 : 1, transition: "all .2s"
          }}>
            <span style={{ fontSize: 16, color: TH.blue }}>◈</span>
            <Cab s={13} fw={700} c={TH.blue}>{simulating ? "Agentlar Analiz Ediyor..." : "Son Gönderi İçin AI Simülasyonu Başlat"}</Cab>
          </button>
        )}

        {(tab==="hybrid"?stream:tab==="humans"?stream.filter((i: any)=>i.source==="human"):stream.filter((i: any)=>i.source!=="human"))
          .map((item: any)=><HybridCard key={item.id} item={item}/>)}
      </div>
    </div>
  );
};

// ── CREATOR ───────────────────────────────────────────────────
const CreatorPage = ({ onClose, onPublish, onToast }: any) => {
  const MODES: any[] = [
    { id:"pulse", label:"Pulse",    icon:"⚡", c:TH.orange, desc:"Anlık düşünce" },
    { id:"sync",  label:"Sync",     icon:"◈",  c:TH.blue,   desc:"AI ile derinleştir" },
    { id:"video", label:"Video",    icon:"▶",  c:TH.pink,   desc:"Kısa video" },
    { id:"image", label:"Fotoğraf", icon:"◼",  c:TH.purple, desc:"Görsel an" },
    { id:"music", label:"Müzik",    icon:"♪",  c:TH.green,  desc:"Ses paylaş" },
    { id:"poll",  label:"Anket",    icon:"◫",  c:TH.teal,   desc:"Karar ver" },
  ];
  const [mode, setMode] = useState<any>(null);
  const [text, setText] = useState("");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [aiRes, setAiRes] = useState<any>(null);
  const [aiLoad, setAiLoad] = useState(false);
  const [step, setStep] = useState("select"); // select|write|ai
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(()=>{ if(step==="write") setTimeout(()=>ref.current?.focus(),80); },[step]);

  const selectMode = (m: any) => { setMode(m); setStep("write"); };

  const genAI = async () => {
    setAiLoad(true); setStep("ai");
    try {
      const prompts: any = {
        pulse:`COGNIS Pulse geliştir: "${text}". JSON: {"enhanced":"...","why":"...","tags":["t1","t2"],"cogScore":72}`,
        sync:`COGNIS Sync derin analiz: "${text}". JSON: {"expansion":"...","counterArg":"...","tags":["t1","t2","t3"],"cogScore":91}`,
        music:`COGNIS müzik paylaşımı: "${text}". JSON: {"title":"...","mood":"...","atmosphere":"...","tags":["t1","t2"],"cogScore":68}`,
        poll:`COGNIS anket oluştur: "${text}". JSON: {"question":"...","options":["a","b","c","d"],"tags":["t1","t2"],"cogScore":75}`,
        video:`COGNIS video açıklaması: "${text}". JSON: {"title":"...","caption":"...","tags":["t1","t2"],"cogScore":82}`,
        image:`COGNIS fotoğraf açıklaması: "${text}". JSON: {"caption":"...","poetic":"...","mood":"...","tags":["t1","t2"],"cogScore":78}`,
      };
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-opus-4-5",max_tokens:500,
          system:"COGNIS platformu AI katmanısın. Türkçe, keskin, özgün. Sadece JSON döndür.",
          messages:[{role:"user",content:prompts[mode.id]||prompts.pulse}],
        }),
      });
      const d=await res.json();
      const raw=d.content?.[0]?.text||"{}";
      setAiRes(JSON.parse(raw.replace(/```json|```/g,"").trim()));
    } catch { setAiRes({enhanced:text,cogScore:70,tags:[]}); }
    setAiLoad(false);
  };

  const publish = (finalText: string) => {
    onPublish?.({text:finalText,mode:mode?.id,aiRes,imageUrl:genImageUrl, file:selectedFile});
    onClose?.();
  };

  const m = mode;

  const [genImageUrl, setGenImageUrl] = useState<string|null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imgGenLoad, setImgGenLoad] = useState(false);

  const generateImage = async () => {
    if (!text.trim()) return;
    setImgGenLoad(true);
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not set");
      }
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: text }] },
        config: { imageConfig: { aspectRatio } }
      });
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          const base64EncodeString = part.inlineData.data;
          setGenImageUrl(`data:${part.inlineData.mimeType};base64,${base64EncodeString}`);
          break;
        }
      }
      if (onToast) onToast("Görsel üretildi!", TH.green);
    } catch(e) {
      console.error(e);
      setGenImageUrl(null);
      if (onToast) onToast("Görsel üretilemedi, lütfen tekrar deneyin.", TH.red);
    }
    setImgGenLoad(false);
  };

  return (
    <div style={{ position:"absolute",inset:0,zIndex:200,background:TH.bg,
      display:"flex",flexDirection:"column",animation:"slideUp .4s cubic-bezier(.22,1,.36,1)" }}>
      {/* Header */}
      <div style={{ padding:"16px 18px",borderBottom:`1px solid ${TH.border}`,
        display:"flex",alignItems:"center",justifyContent:"space-between",background:TH.card,flexShrink:0 }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          {step!=="select" && (
            <button onClick={()=>{setStep(step==="ai"?"write":"select");setMode(null);}} style={{
              background:"none",border:"none",cursor:"pointer",color:TH.sub,fontSize:18,padding:4 }}>←</button>
          )}
          <Cab s={16} fw={800}>
            {step==="select"?"Oluştur":step==="ai"?"AI Geliştiriyor":m?.label+" Oluştur"}
          </Cab>
        </div>
        <button onClick={onClose} style={{ width:32,height:32,borderRadius:"50%",
          background:TH.bg2,border:`1px solid ${TH.border}`,cursor:"pointer",
          color:TH.sub,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center" }}>✕</button>
      </div>

      <div style={{ flex:1,overflowY:"auto",padding:"16px 18px",display:"flex",flexDirection:"column",gap:14 }}>
        {/* Mode select */}
        {step==="select" && (
          <>
            <Mono s={10} c={TH.sub} style={{ letterSpacing:"0.08em" }}>İÇERİK TÜRÜ SEÇ</Mono>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
              {MODES.map((md,i)=>(
                <button key={md.id} onClick={()=>selectMode(md)} style={{
                  background:TH.card,border:`1px solid ${TH.border}`,borderRadius:16,
                  padding:"18px 14px",display:"flex",flexDirection:"column",gap:10,
                  cursor:"pointer",textAlign:"left",transition:"border-color .15s, transform .12s",
                  animation:`fadeUp .4s ease ${i*.05}s both`,
                }}
                  onPointerDown={e=>e.currentTarget.style.transform="scale(.97)"}
                  onPointerUp={e=>e.currentTarget.style.transform="scale(1)"}
                  onPointerLeave={e=>e.currentTarget.style.transform="scale(1)"}
                >
                  <div style={{ width:44,height:44,borderRadius:12,
                    background:`${md.c}12`,border:`1px solid ${md.c}25`,
                    display:"flex",alignItems:"center",justifyContent:"center",
                    fontSize:20,color:md.c }}>{md.icon}</div>
                  <div>
                    <Cab s={14} fw={700}>{md.label}</Cab>
                    <Mono s={9} c={TH.sub} style={{ display:"block",marginTop:2 }}>{md.desc}</Mono>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Write step */}
        {step==="write" && m && (
          <>
            <textarea value={text} onChange={e=>setText(e.target.value)} ref={ref}
              placeholder={m.id==="pulse"?"Anlık bir düşünce, soru, his...":m.id==="sync"?"Konunu yaz — AI derinleştirecek...":m.id==="music"?"Parça, atmosfer, hissettirdikleri...":m.id==="poll"?"Sormak istediğin şeyi yaz...":"Açıklama ekle..."}
              rows={6} style={{ background:TH.bg2,border:`1.5px solid ${TH.border}`,borderRadius:14,
                padding:16,outline:"none",color:TH.text,fontSize:15,lineHeight:1.7,
                resize:"none",width:"100%",
              }}
              onFocus={e=>(e.target.style.borderColor=m.c)}
              onBlur={e=>(e.target.style.borderColor=TH.border)}
            />
            {m.id === "image" && (
              <div style={{ display:"flex", gap:10 }}>
                {["1:1", "16:9", "4:3"].map(ar => (
                  <button key={ar} onClick={() => setAspectRatio(ar)} style={{
                    flex:1, background: aspectRatio === ar ? TH.purple : TH.purpleL,
                    color: aspectRatio === ar ? "#fff" : TH.purple,
                    border: `1px solid ${TH.purple}25`, borderRadius:8,
                    padding:"6px 0", cursor:"pointer", fontSize:12, fontWeight:600,
                    transition:"all .2s", fontFamily:"'Cabinet Grotesk',sans-serif"
                  }}>{ar}</button>
                ))}
              </div>
            )}
            
            {["image", "video", "music"].includes(m.id) && (
              <div style={{ marginTop: 10 }}>
                {!selectedFile && !genImageUrl ? (
                  <label style={{ 
                    display: "block", 
                    padding: "16px", 
                    border: `1px dashed ${TH.border}`, 
                    borderRadius: 14, 
                    textAlign: "center", 
                    color: TH.sub, 
                    cursor: "pointer",
                    background: TH.bg2 
                  }}>
                    <input 
                      type="file" 
                      accept={m.id === "video" ? "video/*" : m.id === "music" ? "audio/*" : "image/*"} 
                      style={{ display: "none" }} 
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) setSelectedFile(file);
                      }} 
                    />
                    <Mono s={12} c={TH.sub}>Tap to upload media</Mono>
                  </label>
                ) : (
                  <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: `1px solid ${TH.border}`, padding: selectedFile?.type.includes("audio") ? 10 : 0 }}>
                    {selectedFile && selectedFile.type.includes("image") && (
                      <img src={URL.createObjectURL(selectedFile)} alt="Preview" style={{ width: "100%", display: "block" }} />
                    )}
                    {selectedFile && selectedFile.type.includes("video") && (
                      <video src={URL.createObjectURL(selectedFile)} controls style={{ width: "100%", display: "block" }} />
                    )}
                    {selectedFile && selectedFile.type.includes("audio") && (
                      <audio src={URL.createObjectURL(selectedFile)} controls style={{ width: "100%", display: "block" }} />
                    )}
                    {genImageUrl && !selectedFile && (
                      <img src={genImageUrl} alt="Generated" style={{ width: "100%", display: "block" }} />
                    )}
                    <button onClick={() => { setSelectedFile(null); setGenImageUrl(null); }} style={{
                      position: "absolute", top: 8, right: 8,
                      background: "rgba(0,0,0,0.6)", border: "none", borderRadius: "50%",
                      width: 28, height: 28, color: "#fff", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center"
                    }}>✕</button>
                  </div>
                )}
              </div>
            )}
            
            <div style={{ display:"flex",gap:10 }}>
              {m.id === "image" ? (
                  <button onClick={generateImage} disabled={!text.trim() || imgGenLoad} style={{
                    flex:1,background:TH.purpleL,border:`1px solid ${TH.purple}25`,borderRadius:13,
                    padding:"13px",cursor:text.trim() && !imgGenLoad ? "pointer" : "default",
                    display:"flex",alignItems:"center",justifyContent:"center",gap:7,
                    opacity:text.trim() && !imgGenLoad ? 1 : 0.45,transition:"opacity .2s",
                  }}>
                    <span style={{ fontSize:14,color:TH.purple }}>◆</span>
                    <Cab s={13} fw={700} c={TH.purple}>{imgGenLoad ? "Üretiliyor..." : "AI Görsel Üret"}</Cab>
                  </button>
              ) : (
                <button onClick={genAI} disabled={!text.trim()} style={{
                  flex:1,background:TH.blueL,border:`1px solid ${TH.blue}25`,borderRadius:13,
                  padding:"13px",cursor:text.trim()?"pointer":"default",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:7,
                  opacity:text.trim()?1:.45,transition:"opacity .2s",
                }}>
                  <span style={{ fontSize:14,color:TH.blue }}>◆</span>
                  <Cab s={13} fw={700} c={TH.blue}>AI ile Geliştir</Cab>
                </button>
              )}
              <button onClick={()=>publish(text)} disabled={!text.trim()} style={{
                flex:1,background:m.c,border:"none",borderRadius:13,
                padding:"13px",cursor:text.trim()?"pointer":"default",
                opacity:text.trim()?1:.45,transition:"opacity .2s",
              }}>
                <Cab s={13} fw={700} c="#fff">Yayınla {m.icon}</Cab>
              </button>
            </div>
            {genImageUrl && (
                <div style={{ marginTop:14, borderRadius:12, overflow:"hidden", border:`1px solid ${TH.border}` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={genImageUrl} alt="Generated" style={{ width:"100%", height:"auto", display:"block" }} />
                </div>
            )}
          </>
        )}

        {/* AI step */}
        {step==="ai" && (
          <>
            <div style={{ background:TH.bg2,border:`1px solid ${TH.border}`,borderRadius:13,padding:14 }}>
              <Mono s={8} c={TH.sub} style={{ display:"block",marginBottom:6 }}>ORİJİNAL</Mono>
              <p style={{ fontSize:13,color:TH.sub,lineHeight:1.6 }}>{text}</p>
            </div>
            {aiLoad ? (
              <div style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 0" }}>
                {[0,1,2].map(i=>(
                  <div key={i} style={{ width:8,height:8,borderRadius:"50%",background:TH.blue,
                    animation:`breathe .9s ease-in-out infinite`,animationDelay:`${i*.2}s` }}/>
                ))}
                <Mono s={10} c={TH.blue}>AI geliştiriyor...</Mono>
              </div>
            ) : aiRes && (
              <div style={{ background:TH.blueL,border:`1px solid ${TH.blue}20`,borderRadius:13,padding:14,
                display:"flex",flexDirection:"column",gap:9 }}>
                <div style={{ display:"flex",alignItems:"center",gap:7 }}>
                  <div style={{ width:18,height:18,borderRadius:"50%",background:TH.blue,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:"#fff" }}>◆</div>
                  <Mono s={9} c={TH.blue} style={{ letterSpacing:"0.1em" }}>AI GELİŞTİRDİ</Mono>
                  {aiRes.cogScore && <Tag c={TH.green} s={8}>Cog {aiRes.cogScore}</Tag>}
                </div>
                <p style={{ fontSize:14,color:TH.text,lineHeight:1.65 }}>
                  {aiRes.enhanced||aiRes.expansion||aiRes.caption||aiRes.title||text}
                </p>
                {aiRes.counterArg && (
                  <div style={{ background:TH.card,border:`1px solid ${TH.border}`,
                    borderLeft:`2px solid ${TH.orange}`,borderRadius:"0 9px 9px 0",padding:"8px 11px" }}>
                    <p style={{ fontSize:12.5,color:TH.sub,lineHeight:1.6 }}>{aiRes.counterArg}</p>
                  </div>
                )}
                {aiRes.options && (
                  <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                    {aiRes.options.map((o: any,i: number)=>(
                      <div key={i} style={{ background:TH.card,border:`1px solid ${TH.border}`,
                        borderRadius:9,padding:"7px 11px",display:"flex",gap:7 }}>
                        <Mono s={9} c={TH.teal}>{i+1}</Mono>
                        <span style={{ fontSize:13,color:TH.text }}>{o}</span>
                      </div>
                    ))}
                  </div>
                )}
                {aiRes.tags?.length>0 && (
                  <div style={{ display:"flex",gap:5 }}>
                    {aiRes.tags.map((t: any)=><Tag key={t} c={TH.sub}>#{t}</Tag>)}
                  </div>
                )}
              </div>
            )}
            {!aiLoad && aiRes && (
              <div style={{ display:"flex",gap:10 }}>
                <button onClick={()=>setStep("write")} style={{ flex:1,background:TH.bg2,
                  border:`1px solid ${TH.border}`,borderRadius:13,padding:"13px",cursor:"pointer" }}>
                  <Cab s={13} fw={600} c={TH.sub}>← Düzenle</Cab>
                </button>
                <button onClick={()=>publish(aiRes.enhanced||aiRes.expansion||aiRes.caption||text)} style={{
                  flex:2,background:m?.c||TH.blue,border:"none",borderRadius:13,padding:"13px",cursor:"pointer" }}>
                  <Cab s={13} fw={700} c="#fff">◆ AI ile Yayınla</Cab>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  NAVIGATION
// ════════════════════════════════════════════════════════════
const NAV = [
  { id:"feed",      icon:"⌁",  label:"Feed"      },
  { id:"explore",   icon:"◎",  label:"Keşfet"    },
  { id:"compose",   icon:"✦",  label:"Oluştur",  center:true },
  { id:"mind",      icon:"◉",  label:"Zihin"     },
  { id:"community", icon:"⬡",  label:"Topluluk"  },
];

const BottomNav = ({ view, setView, onCompose, score, dark }: any) => {
  const [pressed, setPressed] = useState<any>(null);
  return (
    <div style={{
      position:"absolute",bottom:0,left:0,right:0,zIndex:70,
      background:`${TH.card}f0`,backdropFilter:"blur(24px)",WebkitBackdropFilter:"blur(24px)",
      borderTop:`1px solid ${TH.border}`,
      paddingBottom:"max(env(safe-area-inset-bottom),4px)",
      display:"flex",alignItems:"stretch",
    }}>
      {NAV.map(v=>{
        const active=!v.center&&view===v.id;
        return (
          <button key={v.id}
            onPointerDown={()=>setPressed(v.id)} onPointerUp={()=>setPressed(null)} onPointerLeave={()=>setPressed(null)}
            onClick={()=>v.center?onCompose():setView(v.id)}
            style={{ flex:1,background:"none",border:"none",cursor:"pointer",
              display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,
              padding:v.center?"6px 0 8px":"9px 0 7px",position:"relative",
              transform:pressed===v.id?"scale(.9)":"scale(1)",transition:"transform .1s",
            }}>
            {/* Active indicator */}
            {active && <div style={{ position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",
              width:18,height:2.5,borderRadius:2,background:TH.blue,
              boxShadow:`0 0 8px ${TH.blue}60` }}/>}
            {v.center ? (
              <div style={{ width:48,height:30,borderRadius:99,
                background:`linear-gradient(135deg,${TH.orange},${TH.pink})`,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:15,color:"#fff",boxShadow:`0 4px 16px ${TH.orange}40`,
              }}>✦</div>
            ) : (
              <span style={{ fontSize:19,color:active?TH.blue:TH.sub,
                filter:active?`drop-shadow(0 0 5px ${TH.blue}88)`:"none",
                transition:"color .16s" }}>{v.icon}</span>
            )}
            <Mono s={8} c={v.center?"rgba(0,0,0,.4)":active?TH.blue:TH.muted} style={{ letterSpacing:"0.03em" }}>
              {v.label}
            </Mono>
            {/* Mind score badge */}
            {v.id==="mind" && (
              <div style={{ position:"absolute",top:7,right:"50%",transform:"translateX(12px)",
                background:active?TH.blue:TH.bg2,border:`1px solid ${active?TH.blue:TH.border}`,
                borderRadius:7,padding:"1px 5px" }}>
                <Mono s={7} c={active?"#fff":TH.blue} fw={700}>{score}</Mono>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  INTRO + SCORE SCREENS
// ════════════════════════════════════════════════════════════
const Intro = ({ done }: any) => {
  const [p, setP] = useState(0);
  useEffect(()=>{
    [350,950,1700].forEach((t,i)=>setTimeout(()=>setP(i+1),t));
    setTimeout(done,2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  return (
    <div style={{ position:"absolute",inset:0,zIndex:200,background:"#fff",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20 }}>
      <div style={{ position:"relative",width:80,height:80 }}>
        {[0,1,2].map(i=>(
          <div key={i} style={{ position:"absolute",inset:0,borderRadius:"50%",
            border:`2px solid ${LIGHT.blue}`,
            animation:"ring 2.4s ease-out infinite",animationDelay:`${i*.55}s`,
            opacity:p>=1?1:0,transition:"opacity .4s" }}/>
        ))}
        <div style={{ position:"absolute",inset:12,borderRadius:"50%",
          background:`linear-gradient(135deg,${LIGHT.blue}25,${LIGHT.orange}15)`,
          border:`2px solid ${LIGHT.blue}40`,
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:24,opacity:p>=1?1:0,transition:"opacity .4s .1s" }}>◈</div>
      </div>
      <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:6 }}>
        <Cab s={28} fw={900} c={LIGHT.text} style={{
          background:`linear-gradient(90deg,${LIGHT.blue},${LIGHT.orange})`,
          WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
          letterSpacing:"0.18em",opacity:p>=2?1:0,transition:"opacity .5s",
        }}>COGNIS</Cab>
        <Mono s={10} c={LIGHT.muted} style={{ letterSpacing:"0.28em",opacity:p>=3?.7:0,transition:"opacity .4s .1s" }}>
          COGNITION ECONOMY
        </Mono>
      </div>
    </div>
  );
};

const ScoreScreen = ({ score, done, dark }: any) => {
  const [vis, setVis] = useState(false);
  useEffect(()=>{ setTimeout(()=>setVis(true),100); setTimeout(done,3600); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  const label=score>=75?"Zihnin bugün keskin.":score>=55?"Fikirlerin gelişiyor.":score>=35?"Yüzeyde kaldın.":"Düşünce kasın paslandı.";
  return (
    <div style={{ position:"absolute",inset:0,zIndex:190,
      background:dark?DARK.bg:LIGHT.bg,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:22 }}>
      <div style={{
        opacity:vis?1:0,transform:vis?"none":"translateY(20px)",
        transition:"all .7s cubic-bezier(.34,1.56,.64,1)",
        display:"flex",flexDirection:"column",alignItems:"center",gap:18,
      }}>
        <Mono s={10} c={TH.sub} style={{ letterSpacing:"0.28em" }}>DAILY MIND SCORE</Mono>
        <div style={{ position:"relative",width:210,height:210 }}>
          <Ring score={vis?score:0} size={210} dark={dark}/>
          <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",
            alignItems:"center",justifyContent:"center",gap:4 }}>
            <Cab s={60} fw={900} style={{
              background:`linear-gradient(135deg,${TH.blue},${TH.orange})`,
              WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
              lineHeight:1,animation:vis?"scoreReveal .5s ease .7s both":"none",
            }}>{score}</Cab>
            <Mono s={11} c={TH.blue} fw={500}>+8 dün ↑</Mono>
          </div>
        </div>
        <Cab s={16} fw={500} c={TH.text} style={{ textAlign:"center",maxWidth:240,lineHeight:1.5 }}>
          {label}
        </Cab>
        <div style={{ display:"flex",gap:7 }}>
          {[{c:TH.orange,l:"+7 pulse"},{c:TH.blue,l:"+3 sync"},{c:TH.sub,l:"−4 scroll"}].map(t=>(
            <Tag key={t.l} c={t.c} s={9}>{t.l}</Tag>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── PROFILE PAGE ──────────────────────────────────────────────
const ProfilePage = ({ uid, feed, onToast, onBack, dark, onProfileUpdate }: any) => {
  const u = getUser(uid);
  const userFeed = feed.filter((i: any) => i.uid === uid);
  const isMe = uid === "me";

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ n: u?.n || "", title: u?.title || "", av: u?.av || "" });

  const handleSave = () => {
    if (isMe) {
      USERS.me.n = editData.n;
      USERS.me.title = editData.title;
      USERS.me.av = editData.av;
      onToast("Profil güncellendi", TH.green);
      setIsEditing(false);
      if (onProfileUpdate) onProfileUpdate();
    }
  };

  const handleFollowToggle = () => {
    if (!isMe && USERS[uid]) {
      USERS[uid].isFollowing = !USERS[uid].isFollowing;
      USERS[uid].followers += USERS[uid].isFollowing ? 1 : -1;
      onToast(USERS[uid].isFollowing ? "Takip ediliyor" : "Takipten çıkıldı", TH.blue);
      if (onProfileUpdate) onProfileUpdate();
    }
  };

  return (
    <div className="fi" style={{ position:"absolute", inset:0, zIndex:150, background:TH.bg, display:"flex", flexDirection:"column" }}>
      <div style={{ padding:"14px 16px 10px", borderBottom:`1px solid ${TH.border}`, background:TH.card, flexShrink:0, display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={onBack} style={{ background:"none", border:"none", cursor:"pointer", fontSize:20, color:TH.sub, padding:"0 8px 0 0" }}>←</button>
        <Cab s={16} fw={800}>Profil</Cab>
      </div>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:40 }}>
        <div style={{ padding:"30px 20px", background:TH.card, borderBottom:`1px solid ${TH.border}`, display:"flex", flexDirection:"column", alignItems:"center", gap:16 }}>
          <div style={{ position:"relative" }}>
            <Av uid={uid} size={84} />
            <div style={{ position:"absolute", bottom:-4, right:-4, background:TH.card, borderRadius:12, padding:2 }}>
              <div style={{ background:TH.blue, borderRadius:10, padding:"2px 8px" }}>
                <Mono s={9} c="#fff" fw={700}>Cog {u?.score}</Mono>
              </div>
            </div>
          </div>
          
          {isEditing ? (
            <div style={{ display:"flex", flexDirection:"column", gap:10, width:"100%", maxWidth:260, marginTop:10 }}>
              <div>
                <Mono s={10} c={TH.sub} style={{ display:"block", marginBottom:4 }}>İSİM</Mono>
                <input value={editData.n} onChange={(e) => setEditData({...editData, n: e.target.value})} style={{ width:"100%", background:TH.bg2, border:`1px solid ${TH.border}`, borderRadius:8, padding:"8px 12px", color:TH.text, outline:"none", fontFamily:"'Instrument Sans',sans-serif", fontSize:14 }} />
              </div>
              <div>
                <Mono s={10} c={TH.sub} style={{ display:"block", marginBottom:4 }}>UNVAN</Mono>
                <input value={editData.title} onChange={(e) => setEditData({...editData, title: e.target.value})} style={{ width:"100%", background:TH.bg2, border:`1px solid ${TH.border}`, borderRadius:8, padding:"8px 12px", color:TH.text, outline:"none", fontFamily:"'Instrument Sans',sans-serif", fontSize:14 }} />
              </div>
              <div>
                <Mono s={10} c={TH.sub} style={{ display:"block", marginBottom:4 }}>AVATAR (2 HARF)</Mono>
                <input value={editData.av} onChange={(e) => setEditData({...editData, av: e.target.value.substring(0,2).toUpperCase()})} style={{ width:"100%", background:TH.bg2, border:`1px solid ${TH.border}`, borderRadius:8, padding:"8px 12px", color:TH.text, outline:"none", fontFamily:"'Instrument Sans',sans-serif", fontSize:14 }} />
              </div>
              <div style={{ display:"flex", gap:10, marginTop:8 }}>
                <button onClick={() => setIsEditing(false)} style={{ flex:1, background:TH.bg2, border:`1px solid ${TH.border}`, color:TH.text, borderRadius:8, padding:"8px", cursor:"pointer", fontFamily:"'Cabinet Grotesk',sans-serif", fontSize:13, fontWeight:600 }}>İptal</button>
                <button onClick={handleSave} style={{ flex:1, background:TH.blue, border:"none", color:"#fff", borderRadius:8, padding:"8px", cursor:"pointer", fontFamily:"'Cabinet Grotesk',sans-serif", fontSize:13, fontWeight:600 }}>Kaydet</button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign:"center" }}>
              <Cab s={22} fw={800} style={{ display:"block", marginBottom:4 }}>{u?.n}</Cab>
              <Mono s={12} c={TH.sub}>{u?.title}</Mono>
            </div>
          )}

          {!isEditing && (
            <div style={{ display:"flex", gap:24, marginTop:8 }}>
              <div style={{ textAlign:"center" }}>
                <Cab s={20} fw={700}>{fmt(u?.followers)}</Cab>
                <Mono s={10} c={TH.sub} style={{ display:"block" }}>Takipçi</Mono>
              </div>
              <div style={{ width:1, background:TH.border }} />
              <div style={{ textAlign:"center" }}>
                <Cab s={20} fw={700}>{userFeed.length}</Cab>
                <Mono s={10} c={TH.sub} style={{ display:"block" }}>İçerik</Mono>
              </div>
            </div>
          )}

          {!isEditing && !isMe && (
            <button onClick={handleFollowToggle} style={{ marginTop:10, background:u?.isFollowing ? TH.bg2 : TH.blue, color:u?.isFollowing ? TH.text : "#fff", border:u?.isFollowing ? `1px solid ${TH.border}` : "none", borderRadius:12, padding:"10px 24px", cursor:"pointer", fontFamily:"'Cabinet Grotesk',sans-serif", fontSize:14, fontWeight:600 }}>{u?.isFollowing ? "Takipten Çık" : "Takip Et"}</button>
          )}

          {!isEditing && isMe && (
            <button onClick={() => { setEditData({ n: u?.n || "", title: u?.title || "", av: u?.av || "" }); setIsEditing(true); }} style={{ marginTop:10, background:TH.bg2, color:TH.text, border:`1px solid ${TH.border}`, borderRadius:12, padding:"8px 20px", cursor:"pointer", fontFamily:"'Cabinet Grotesk',sans-serif", fontSize:13, fontWeight:600 }}>Profili Düzenle</button>
          )}
        </div>
        <div style={{ padding:"16px" }}>
          <Mono s={10} c={TH.sub} style={{ display:"block", marginBottom:12, letterSpacing:"0.1em" }}>PAYLAŞIMLAR ({userFeed.length})</Mono>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {userFeed.length > 0 ? userFeed.map((item: any) => (
              <Card key={item.id} item={item} onToast={onToast} />
            )) : (
              <div style={{ textAlign:"center", padding:"40px 0" }}>
                <Mono s={13} c={TH.muted}>Henüz içerik yok.</Mono>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
//  ROOT APP
// ════════════════════════════════════════════════════════════
export function CognisApp() {
  const [dark, setDark] = useState(false);
  const [screen, setScreen] = useState("intro");
  const [view, setView] = useState("feed");
  const [feed, setFeed] = useState<any[]>(FEED0);
  const [composing, setComposing] = useState(false);
  const [toast, setToast] = useState<any>(null);
  const [activeStory, setActiveStory] = useState<any>(null);
  const [activeProfileUid, setActiveProfileUid] = useState<any>(null);
  const [, forceUpdate] = useState(0);
  const triggerAppUpdate = () => forceUpdate(n => n + 1);
  const SCORE = 67;

  // Apply theme
  useEffect(() => {
    setTheme(dark);
    injectCSS(dark);
  }, [dark]);

  // Initial CSS
  useEffect(() => { injectCSS(false); }, []);

  const showToast = useCallback((msg: string, c: string) => {
    setToast({ msg, c: c||TH.blue });
    setTimeout(() => setToast(null), 2400);
  }, []);

  const handlePublish = useCallback(async (data: any) => {
    if (data?.text) {
      let mediaUrl = null;
      if (data.file) {
        showToast("Medya yükleniyor...", TH.orange);
        try {
          mediaUrl = await uploadMedia(data.file);
        } catch(e) {
          console.error(e);
        }
      }
      
      const newPostData = {
        uid: "me", type: data.mode || "pulse", ago: "şimdi",
        text: data.text, hl:0, al:0, ec:0, sv:0, agS:[], tags: [], size: "small",
        ...(data.imageUrl ? { generatedImage: data.imageUrl } : {}),
        ...(mediaUrl ? { mediaUrl: [mediaUrl] } : {}),
        ...(data.aiRes ? { aiRes: data.aiRes } : {})
      };
      
      setFeed(f => [{...newPostData, id: nid()}, ...f]);
      setView("feed");
      
      try {
        await createPost(newPostData);
      } catch(e) {
        console.error("Firebase err:", e);
      }
    }
    setComposing(false);
    showToast("✦ Yayınlandı!", TH.green);
  }, [showToast]);

  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 430);
    // Set initial value
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Ensure theme syncs
  useEffect(() => { setTheme(dark); }, [dark]);

  return (
    <div style={{ width:"100%",minHeight:"100vh",
      background:dark?"#000":"#e8eaed",
      display:"flex",alignItems:"center",justifyContent:"center" }}>
      <div style={{
        width:"100%",maxWidth:390,
        height:"100svh",maxHeight:844,
        position:"relative",overflow:"hidden",
        background:TH.bg,
        boxShadow:isMobile?"none":"0 0 0 1px rgba(0,0,0,.08), 0 32px 80px rgba(0,0,0,.15)",
        borderRadius:isMobile?0:44,
      }}>
        {screen==="intro" && <Intro done={()=>setScreen("score")}/>}
        {screen==="score" && <ScoreScreen score={SCORE} done={()=>setScreen("main")} dark={dark}/>}

        {screen==="main" && (
          <>
            {/* Top bar — minimal, just theme toggle + title */}
            <div style={{
              position:"absolute",top:0,left:0,right:0,zIndex:40,
              height:48,
              display:"flex",alignItems:"center",justifyContent:"space-between",
              padding:"0 18px",
              background:`${TH.card}f8`,
              backdropFilter:"blur(20px)",
              WebkitBackdropFilter:"blur(20px)",
              borderBottom:`1px solid ${TH.border}`,
            }}>
              <Cab s={16} fw={900} style={{
                background:`linear-gradient(90deg,${TH.blue},${TH.orange})`,
                WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
                letterSpacing:"0.12em",
              }}>COGNIS</Cab>
              <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                {/* Score mini */}
                <button onClick={()=>setScreen("score")} style={{
                  display:"flex",alignItems:"center",gap:6,
                  background:TH.bg2,border:`1px solid ${TH.border}`,
                  borderRadius:20,padding:"4px 10px 4px 6px",cursor:"pointer",
                }}>
                  <div style={{ position:"relative",width:26,height:26 }}>
                    <Ring score={SCORE} size={26} dark={dark}/>
                    <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
                      <Mono s={7} c={TH.blue} fw={700}>{SCORE}</Mono>
                    </div>
                  </div>
                  <Mono s={9} c={TH.blue}>Mind</Mono>
                </button>
                {/* Theme toggle */}
                <button onClick={()=>setDark(v=>!v)} style={{
                  width:32,height:32,borderRadius:"50%",
                  background:TH.bg2,border:`1px solid ${TH.border}`,
                  cursor:"pointer",fontSize:14,
                  display:"flex",alignItems:"center",justifyContent:"center",
                }}>
                  {dark?"☀️":"🌙"}
                </button>
                {/* Profile */}
                <div style={{ cursor:"pointer" }} onClick={() => setActiveProfileUid("me")}>
                   <Av uid="me" size={32} />
                </div>
              </div>
            </div>

            {/* Content area */}
            <div style={{ position:"absolute",inset:0,top:48,bottom:58 }}>
              {view==="feed"      && <FeedPage      feed={feed} onToast={showToast} onStoryOpen={(s: any)=>setActiveStory(s)} onOpenProfile={setActiveProfileUid}/>}
              {view==="explore"   && <ExplorePage   feed={feed} onToast={showToast} onOpenProfile={setActiveProfileUid}/>}
              {view==="mind"      && <MindPage      score={SCORE} dark={dark}/>}
              {view==="community" && <CommunityPage onToast={showToast} onOpenProfile={setActiveProfileUid}/>}
            </div>

            {/* Bottom nav */}
            <BottomNav view={view} setView={setView} onCompose={()=>setComposing(true)} score={SCORE} dark={dark}/>

            {/* Story viewer */}
            {activeStory && <StoryViewer story={activeStory} onClose={()=>setActiveStory(null)}/>}

            {/* Profile overlay */}
            {activeProfileUid && <ProfilePage uid={activeProfileUid} feed={feed} onToast={showToast} onBack={()=>setActiveProfileUid(null)} dark={dark} onProfileUpdate={triggerAppUpdate} />}

            {/* Creator overlay */}
            {composing && <CreatorPage onClose={()=>setComposing(false)} onPublish={handlePublish} onToast={showToast}/>}

            {/* Toast */}
            {toast && (
              <div style={{
                position:"absolute",top:58,left:"50%",transform:"translateX(-50%)",
                background:dark?`rgba(5,12,18,.95)`:`rgba(255,255,255,.95)`,
                backdropFilter:"blur(20px)",
                border:`1px solid ${toast.c}30`,borderRadius:99,padding:"8px 18px",
                color:toast.c,fontSize:13,fontWeight:600,
                animation:"toastSlide .3s ease",
                boxShadow:`0 8px 24px ${TH.shadowMd},0 0 16px ${toast.c}15`,
                whiteSpace:"nowrap",zIndex:180,pointerEvents:"none",
              }}>{toast.msg}</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}