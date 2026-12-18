"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import PriceChart from "@/components/PriceChart";

type Verdict = { state: string; side: string; confidence: string; reason: string; entryCondition: string; entryZone: string; sl: string; target1: string; target2: string; cancelRule: string; checklist: {trend:boolean;spread:boolean;news:boolean;risk:boolean}; mode?:string; note?:string };
const initialVerdict: Verdict = {
  state:"WAIT FOR PULLBACK", side:"NONE", confidence:"Medium",
  reason:"Trend thoda upar hai, par price abhi beech zone mein hai. Chase mat karo.",
  entryCondition:"1.0720–1.0718 zone ka retest aur bullish candle close ka wait.",
  entryZone:"1.0720 – 1.0718", sl:"Setup ke swing low ke neeche; approx 8–12 pips",
  target1:"10 pips", target2:"20 pips", cancelRule:"1.0715 ke neeche strong close aaye toh idea cancel.",
  checklist:{trend:true,spread:true,news:true,risk:true}, mode:"Demo rule engine"
};
const fmt = (n:number) => n.toFixed(5);
export default function Home() {
  const [candles,setCandles] = useState<any[]>([]);
  const [source,setSource] = useState("Loading market...");
  const [timeframe,setTimeframe] = useState("5m");
  const [showMA,setShowMA] = useState(true);
  const [tick,setTick] = useState(false);
  const [verdict,setVerdict] = useState<Verdict>(initialVerdict);
  const [busy,setBusy] = useState(false);
  const [redNews,setRedNews] = useState(false);
  const [spread,setSpread] = useState(1.2);
  const [tab,setTab] = useState("Risk Calculator");
  const [balance,setBalance] = useState(1000);
  const [risk,setRisk] = useState(1);
  const [slPips,setSlPips] = useState(12);
  const [dailyLimit,setDailyLimit] = useState(30);
  const [dailyLoss,setDailyLoss] = useState(0);
  const [journal,setJournal] = useState<any[]>([]);
  const [screenshot,setScreenshot] = useState("");
  const [clock,setClock] = useState(new Date());
  const [savedMsg,setSavedMsg] = useState("");
  const last = candles[candles.length-1]?.close ?? 1.0726;
  const riskAmount = balance * risk / 100;
  const lotSize = slPips > 0 ? riskAmount / (slPips * 10) : 0;
  const locked = risk > 2 || dailyLoss >= dailyLimit || redNews || spread > 2;
  const checklist = verdict.checklist || {trend:false,spread:false,news:false,risk:false};

  const loadMarket = useCallback(async () => {
    try {
      const r = await fetch("/api/market"); const j = await r.json();
      setCandles(j.candles || []); setSource(j.source + (j.cache === "cached" ? " · cached" : j.cache === "fallback" ? " · mock fallback" : ""));
    } catch { setSource("Mock data unavailable"); }
  }, []);
  useEffect(() => { loadMarket(); const id=setInterval(loadMarket,60000); return ()=>clearInterval(id); },[loadMarket]);
  useEffect(() => { const id=setInterval(()=>setClock(new Date()),1000); return ()=>clearInterval(id); },[]);
  useEffect(() => { try { setJournal(JSON.parse(localStorage.getItem("fxdost-journal") || "[]")); } catch {} },[]);
  const runAnalysis = async () => {
    setBusy(true);
    try {
      const r=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        candles,timeframe,spreadPips:spread,session:"London / New York overlap (mock session context)",riskPct:risk,dailyLossHit:dailyLoss>=dailyLimit,redNewsLock:redNews,screenshot
      })});
      const j=await r.json(); setVerdict(j);
    } catch { setVerdict({...initialVerdict,state:"NO-TRADE / RUKO",reason:"Analysis connect nahi hua. Data verify karo aur abhi trade mat lo."}); }
    setBusy(false);
  };
  const saveJournal = (result:string) => {
    const item={id:Date.now(),date:new Date().toLocaleString("en-IN"),result,pips:result==="Win"?10:result==="Loss"?-8:0,rr:result==="Win"?1.25:result==="Loss"?-1:0};
    const next=[item,...journal]; setJournal(next); localStorage.setItem("fxdost-journal",JSON.stringify(next)); setSavedMsg("Journal save ho gaya ✓"); setTimeout(()=>setSavedMsg(""),2500);
  };
  const winRate=journal.length?Math.round(journal.filter(x=>x.result==="Win").length/journal.length*100):0;
  const totalPips=journal.reduce((s,x)=>s+x.pips,0);
  const avgRR=journal.length?(journal.reduce((s,x)=>s+x.rr,0)/journal.length).toFixed(2):"0.00";
  const stateClass=verdict.state.includes("READY")?"green":verdict.state.includes("TRAP")?"red":verdict.state.includes("WAIT")?"yellow":"yellow";
  const scenarios=[
    {title:"Upar",desc:"1.0735 ke upar clean close + retest hold ho toh upside khul sakta hai.",tone:"green"},
    {title:"Neeche",desc:"1.0718 toot kar neeche hold hua toh 1.0700 support dekho.",tone:"red"},
    {title:"Ruko",desc:"Price dono levels ke beech phanse toh no-trade. Har candle par jump nahi karna.",tone:"yellow"}
  ];
  return <main className="shell">
    <header className="topbar">
      <div className="brand"><span className="brandMark">FX</span><div><b>FX Dost</b><small>PERSONAL FOREX DESK</small></div></div>
      <div className="pair"><b>EUR/USD</b><span className="pill neutral">77% payout demo ref</span><span className="pill green">DXY 104.2 ↘</span></div>
      <div className="clocks"><span>IST <b>{clock.toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata"})}</b></span><span>UTC <b>{clock.toLocaleTimeString("en-GB",{timeZone:"UTC"})}</b></span></div>
      <button className="primary" onClick={runAnalysis} disabled={busy}>{busy?"Check ho raha...":"Kya Abhi Entry Leni Hai?"}</button>
    </header>

    <nav className="tfbar">
      <div className="timeframes">{["5m","15m","1H","4H","1D"].map(t=><button key={t} className={timeframe===t?"active":""} onClick={()=>setTimeframe(t)}>{t}</button>)}</div>
      <span className="muted">Market context · EUR/USD</span><span className="dataState">● {source}</span>
    </nav>

    <section className="gridMain">
      <div className="panel chartPanel">
        <div className="panelHead"><div><h2>Price Action</h2><p>Mock / delayed feed · indicative only</p></div><div className="headActions"><button className={showMA?"toggle on":"toggle"} onClick={()=>setShowMA(!showMA)}>MA {showMA?"ON":"OFF"}</button><button className={tick?"toggle on":"toggle"} onClick={()=>setTick(!tick)}>Mock tick {tick?"ON":"OFF"}</button></div></div>
        <div className="priceRow"><strong>{fmt(last)}</strong><span className="greenText">+0.00018 (+0.02%)</span><span className="muted">Spread {spread.toFixed(1)} pips</span></div>
        <PriceChart candles={candles} showMA={showMA}/>
        <div className="chips"><span>RSI <b>54.8</b> · neutral</span><span>Volatility <b>Normal</b></span><span>Spread <b>{spread.toFixed(1)} pips</b></span><span>Session <b>London</b></span></div>
        <div className="rangeBox"><span>Support: <b>1.0670–1.0700</b></span><span>Current zone: <b>1.0718–1.0735</b></span><span>Upside: <b>1.0800–1.0900</b></span><span>Downside: <b>1.0600–1.0535</b></span></div>
        {tick&&<div className="mockNote">Mock tick mode ON — price movement simulated hai, real-time feed nahi.</div>}
      </div>

      <aside className="panel brain">
        <div className="panelHead"><div><h2>Pro Brain <span className="spark">✦</span></h2><p>Seedhi baat, no hawa-hawai signal</p></div><span className="pill neutral">{verdict.mode||"Rule engine"}</span></div>
        <div className={`verdict ${stateClass}`}><div><small>ENTRY VERDICT</small><h2>{verdict.state}</h2></div><span className="confidence">{verdict.confidence} confidence</span></div>
        <p className="reason">{verdict.reason}</p>
        {verdict.note&&<p className="note">{verdict.note}</p>}
        <div className="tradeDetails">
          <div><small>Entry condition</small><b>{verdict.entryCondition}</b></div>
          <div><small>Entry zone</small><b>{verdict.entryZone}</b></div>
          <div><small>Stop Loss</small><b>{verdict.sl}</b></div>
          <div className="targets"><span><small>Target 1</small><b>{verdict.target1}</b></span><span><small>Target 2</small><b>{verdict.target2}</b></span></div>
          <div><small>Cancel rule</small><b>{verdict.cancelRule}</b></div>
        </div>
        <h3>Pre-Entry Checklist</h3>
        <div className="checklist">{[["Trend",checklist.trend],["Spread",checklist.spread],["News",checklist.news],["Risk ≤ 2%",checklist.risk]].map(([name,ok]:any)=><span key={name} className={ok?"pass":"fail"}>{ok?"✓":"×"} {name}</span>)}</div>
        {locked&&<div className="lockNotice">🔒 Risk / news / spread lock active — entry block hai.</div>}
        <button className="primary full" onClick={runAnalysis} disabled={busy}>{busy?"Analysis chal rahi hai...":"Dobara Analysis Karo"}</button>
        <h3>3 Market Scenarios</h3>
        <div className="scenarioGrid">{scenarios.map(s=><div className={`scenario ${s.tone}`} key={s.title}><b>{s.title}</b><p>{s.desc}</p></div>)}</div>
        <label className="upload"><span>＋ Chart screenshot upload</span><small>Optional · AI ko visual context dene ke liye</small><input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>setScreenshot(String(reader.result));reader.readAsDataURL(f);}}/></label>
        {screenshot&&<small className="greenText">Screenshot ready — next analysis mein bheja jayega.</small>}
      </aside>
    </section>

    <section className="panel newsPanel">
      <div className="panelHead"><div><h2>News Radar</h2><p>Illustrative calendar — live event schedule nahi</p></div><label className="switchLabel">Red News Lock <input type="checkbox" checked={redNews} onChange={e=>setRedNews(e.target.checked)}/><span className="switch"></span></label></div>
      <div className="events"><div><span className="eventTime">12:30 IST</span><b>US data watch</b><small>USD impact · sample event</small></div><div><span className="eventTime">15:00 IST</span><b>Eurozone update</b><small>EUR impact · sample event</small></div><div><span className="eventTime">18:30 IST</span><b>Fed speaker</b><small>USD impact · sample event</small></div></div>
      {redNews&&<p className="lockNotice">Red News Lock ON — verdict ko NO-TRADE / RUKO karna zaroori hai.</p>}
    </section>

    <section className="panel bottomPanel">
      <div className="tabs">{["Risk Calculator","Simple Journal"].map(t=><button className={tab===t?"selected":""} key={t} onClick={()=>setTab(t)}>{t}</button>)}</div>
      {tab==="Risk Calculator"?<div className="riskGrid">
        <div className="field"><label>Account balance ($)</label><input type="number" value={balance} onChange={e=>setBalance(Number(e.target.value))}/></div>
        <div className="field"><label>Risk per trade (%)</label><input type="number" min="0" step=".25" value={risk} onChange={e=>setRisk(Number(e.target.value))}/></div>
        <div className="field"><label>Stop Loss (pips)</label><input type="number" min="1" value={slPips} onChange={e=>setSlPips(Number(e.target.value))}/></div>
        <div className="field"><label>Daily loss limit ($)</label><input type="number" value={dailyLimit} onChange={e=>setDailyLimit(Number(e.target.value))}/></div>
        <div className="field"><label>Today's loss ($)</label><input type="number" value={dailyLoss} onChange={e=>setDailyLoss(Number(e.target.value))}/></div>
        <div className="riskResult"><small>Estimated risk amount</small><strong>${riskAmount.toFixed(2)}</strong><small>Approx lot size (standard FX pip value assumption)</small><b>{lotSize.toFixed(3)} lots</b></div>
        <div className={`riskLock ${locked?"danger":"safe"}`}>{locked?"🔒 TRADE BLOCKED — risk/news/spread/loss rule fail":"✓ Risk guard active — pehle setup confirm karo"}</div>
        <p className="hint">Lot estimate educational approximation hai. Broker contract size, account currency aur pip value alag ho sakte hain.</p>
      </div>:<div className="journalWrap">
        <div className="stats"><div><small>Win rate</small><b>{winRate}%</b></div><div><small>Avg RR</small><b>{avgRR}</b></div><div><small>Total pips</small><b>{totalPips}</b></div><div><small>Trades</small><b>{journal.length}</b></div></div>
        <div className="journalActions"><button className="winBtn" onClick={()=>saveJournal("Win")}>＋ Save Win</button><button className="lossBtn" onClick={()=>saveJournal("Loss")}>＋ Save Loss</button><button className="flatBtn" onClick={()=>saveJournal("BE")}>＋ Save BE</button><span>{savedMsg}</span></div>
        {journal.slice(0,8).map(x=><div className="journalRow" key={x.id}><span>{x.date}</span><b>{x.result}</b><span>{x.pips>0?"+":""}{x.pips} pips</span></div>)}
        {!journal.length&&<p className="muted">Abhi journal khaali hai. Trade close hone ke baad result save karo.</p>}
      </div>}
    </section>
    <footer>Sirf seekhne aur personal madad ke liye, financial advice nahi. Free feeds delayed ho sakte hain; auto-trade nahi, final decision aapka.</footer>
  </main>;
}
