import React, { useMemo, useState } from "react";
import "./App.css";

const seed = [
  {id:1,name:"FO Tank 1",type:"Fuel Oil",capacity:100,qty:85,action:"",remarks:""},
  {id:2,name:"FO Tank 2",type:"Fuel Oil",capacity:100,qty:110,action:"Reduce filling",remarks:"Check overflow"},
  {id:3,name:"FW Tank 1",type:"Fresh Water",capacity:80,qty:60,action:"",remarks:""},
  {id:4,name:"Ballast Tank 1",type:"Ballast Water",capacity:150,qty:140,action:"Monitor level",remarks:"Verify sounding"},
  {id:5,name:"LO Tank 1",type:"Lubricating Oil",capacity:30,qty:25,action:"",remarks:""},
  {id:6,name:"POL Tank 1",type:"POL",capacity:20,qty:5,action:"Top up tank",remarks:""}
];
const status = t => {
  const p = t.capacity > 0 ? t.qty / t.capacity * 100 : 0;
  return p > 100 ? "Over Limit" : p >= 90 ? "High" : p <= 25 ? "Low" : "Normal";
};

function ShipPlan({ tanks, selected, select }) {
  const spots = [[190,76],[267,76],[344,76],[421,76],[267,142],[344,142]];
  const colors = ["#e4a91c","#27b9e9","#e84949","#35b34c","#b86a1b","#8b4bd0"];
  return <svg viewBox="0 0 590 230" className="ship-svg" aria-label="Schematic ship tank layout">
    <path d="M45 115 L112 27 Q125 14 165 14 L480 14 Q548 25 570 115 Q548 205 480 216 L165 216 Q125 216 112 203 Z" fill="#7198b8" fillOpacity=".18" stroke="#a9c9e2" strokeWidth="3"/>
    <path d="M70 115 L128 36 L128 194 Z" fill="#91b5d0" fillOpacity=".2" stroke="#9abbd5"/>
    <path d="M143 22V208 M171 17V213 M493 20V210" stroke="#9abbd5" strokeOpacity=".45" strokeDasharray="5 5"/>
    {tanks.slice(0,6).map((t,i)=><g key={t.id} onClick={()=>select(t.id)} style={{cursor:"pointer"}}>
      <rect x={spots[i][0]} y={spots[i][1]} width="67" height="52" rx="5" fill={colors[i%6]} stroke={selected===t.id?"white":"#d7e8f5"} strokeWidth={selected===t.id?3:1.2}/>
      <text x={spots[i][0]+33.5} y={spots[i][1]+21} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#071522">{t.name.split(" ")[0]}</text>
      <text x={spots[i][0]+33.5} y={spots[i][1]+37} textAnchor="middle" fontSize="10" fill="#071522">{t.name.split(" ").slice(1).join(" ")}</text>
    </g>)}
    <text x="310" y="228" textAnchor="middle" fill="#9db5c8" fontSize="10">TOP VIEW · SELECT A TANK</text>
  </svg>;
}

export default function App() {
  const [tanks,setTanks] = useState(seed);
  const [selected,setSelected] = useState(2);
  const [filter,setFilter] = useState("");
  const [notice,setNotice] = useState("System online · Tank data ready");
  const totals = useMemo(()=>{
    const capacity=tanks.reduce((s,t)=>s+Number(t.capacity||0),0);
    const quantity=tanks.reduce((s,t)=>s+Number(t.qty||0),0);
    return {capacity,quantity,remaining:capacity-quantity,util:capacity?quantity/capacity*100:0};
  },[tanks]);
  const current=tanks.find(t=>t.id===selected);
  const update=(field,value)=>setTanks(old=>old.map(t=>t.id===selected?{...t,[field]:value}:t));
  const add=()=>{const id=Math.max(0,...tanks.map(t=>t.id))+1;setTanks([...tanks,{id,name:`New Tank ${id}`,type:"Other",capacity:0,qty:0,action:"",remarks:""}]);setSelected(id);};
  const remove=()=>{setTanks(old=>old.filter(t=>t.id!==selected));setSelected(tanks.find(t=>t.id!==selected)?.id??null);};
  const save=()=>{
    const report={title:"Ship Tank Monitoring Report",generatedAt:new Date().toISOString(),summary:totals,
      tanks:tanks.map(t=>({...t,level:t.capacity?+(t.qty/t.capacity*100).toFixed(1):0,status:status(t)}))};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="Tank_Monitoring_Report.json";a.click();URL.revokeObjectURL(url);
    setNotice("Report saved as JSON.");
  };
  const csv=()=>{
    const rows=[["ID","Tank","Type","Capacity MT","Quantity MT","Level %","Status","Corrective Action","Remarks"],
      ...tanks.map(t=>[t.id,t.name,t.type,t.capacity,t.qty,t.capacity?(t.qty/t.capacity*100).toFixed(1):0,status(t),t.action,t.remarks])];
    const data=rows.map(r=>r.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");
    const url=URL.createObjectURL(new Blob([data],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="Tank_Monitoring.csv";a.click();URL.revokeObjectURL(url);
    setNotice("CSV exported.");
  };
  const visible=tanks.filter(t=>(t.name+" "+t.type).toLowerCase().includes(filter.toLowerCase()));
  const alerts=tanks.filter(t=>status(t)!=="Normal");
  return <div className="app">
    <header className="topbar"><div className="helm">⚓</div><div className="brand"><b>Ship Stability Monitoring System</b><small>Integrated Platform · React.js</small></div><div className="vessel">🚢　<b>MV Samudra</b><small>　IMO : 9876543</small></div><div className="online">🟢 System Online<small>{new Date().toLocaleString()}</small></div><div>♧　⚙</div></header>
    <aside className="sidebar"><nav><div className="active">▣　Tank Monitoring</div><div>⚖　Stability</div><div>⬡　3D View</div><div>▤　Reports</div><div>⚙　Settings</div><div>ⓘ　About</div></nav><div className="ship-photo">🚢<b>Safe Ship...<br/>Secure Voyage...</b></div></aside>
    <main><div className="page-title"><h1>▣　Tank Monitoring System</h1><label>Select Deck　<select><option>All Decks</option><option>Main Deck</option><option>Lower Deck</option></select></label></div>
      <div className="grid">
        <section className="panel tank"><div className="panel-head"><h2>☷　Tank List</h2><div><button className="green" onClick={add}>＋ Add Tank</button> <button className="red" onClick={remove} disabled={!current}>－ Remove</button></div></div>
          <input className="search" placeholder="Search tank..." value={filter} onChange={e=>setFilter(e.target.value)}/>
          <div className="table-scroll"><table><thead><tr><th>#</th><th>Tank Name</th><th>Tank Type</th><th>Capacity (MT)</th><th>Current Qty (MT)</th><th>Level</th><th>Status</th><th>Corrective Action</th></tr></thead><tbody>
            {visible.map((t,i)=><tr key={t.id} onClick={()=>setSelected(t.id)} className={selected===t.id?"chosen":""}><td>{i+1}</td><td>{t.name}</td><td>{t.type}</td><td>{Number(t.capacity).toFixed(1)}</td><td>{Number(t.qty).toFixed(1)}</td><td>{t.capacity?(t.qty/t.capacity*100).toFixed(0):0}%</td><td><span className={"state "+status(t).toLowerCase().replace(" ","-")}>● {status(t)}</span></td><td>{t.action||"—"}</td></tr>)}
          </tbody></table></div><small className="hint">Select a row to edit tank details and corrective action.</small>
        </section>
        <section className="panel layout"><div className="panel-head"><h2>♧　Tank Layout</h2><small>Top view</small></div><ShipPlan tanks={tanks} selected={selected} select={setSelected}/><div className="legend"><span>🟢 Normal</span><span>🟡 High</span><span>🔵 Low</span><span>🔴 Over limit</span></div></section>
        <section className="panel summary"><div className="panel-head"><h2>▥　Calculation Summary</h2></div><div className="metrics">
          <div className="metric"><i>▣</i><small>Total Capacity</small><b>{totals.capacity.toFixed(1)} MT</b></div>
          <div className="metric"><i>◉</i><small>Total Quantity</small><b>{totals.quantity.toFixed(1)} MT</b></div>
          <div className="metric"><div className="ring" style={{"--pct":`${Math.min(100,Math.max(0,totals.util))}%`}}>{totals.util.toFixed(1)}%</div><small>Overall Utilization</small></div>
          <div className="metric"><i>≋</i><small>Remaining Capacity</small><b>{totals.remaining.toFixed(1)} MT</b></div>
        </div><small className="hint">Totals update automatically when tank quantities or capacities change.</small></section>
        <section className="panel corrective"><div className="panel-head"><h2>▤　Corrective Actions</h2></div><div className="alerts">{alerts.length?alerts.map(t=><div className="alert" key={t.id}><b>⚠</b><span><strong>{t.name}: {status(t)} ({t.capacity?(t.qty/t.capacity*100).toFixed(1):0}%)</strong><small>Action: {t.action||"Review tank condition and record action."}</small></span></div>):<small>No alerts at present.</small>}</div>
          {current&&<div className="editor"><small>Selected tank: <b>{current.name}</b></small><div className="fields">
            <label>Tank name<input value={current.name} onChange={e=>update("name",e.target.value)}/></label>
            <label>Tank type<select value={current.type} onChange={e=>update("type",e.target.value)}>{["Fuel Oil","Fresh Water","Ballast Water","Lubricating Oil","POL","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
            <label>Capacity (MT)<input type="number" min="0" value={current.capacity} onChange={e=>update("capacity",Number(e.target.value))}/></label>
            <label>Current Qty (MT)<input type="number" min="0" value={current.qty} onChange={e=>update("qty",Number(e.target.value))}/></label>
            <label className="wide">Corrective action<input value={current.action} onChange={e=>update("action",e.target.value)} placeholder="Enter corrective action..."/></label>
            <label className="wide">Remarks<input value={current.remarks} onChange={e=>update("remarks",e.target.value)} placeholder="Enter remarks..."/></label>
          </div></div>}
        </section>
        <section className="panel trend"><div className="panel-head"><h2>⌁　Tank Level Overview</h2><small>Current level by tank</small></div><div className="bars">{tanks.slice(0,8).map((t,i)=>{const p=t.capacity?t.qty/t.capacity*100:0;return <div className="bar-row" key={t.id}><span>{t.name}</span><div><i className={`bar c${i%6}`} style={{width:`${Math.max(0,Math.min(100,p))}%`}}/></div><b>{p.toFixed(0)}%</b></div>})}</div></section>
        <section className="actions"><button className="calc" onClick={()=>setNotice("Tank totals recalculated.")}>▦<b>Calculate<br/>Total</b></button><button className="save" onClick={save}>▣<b>Save<br/>Report</b></button><button className="pdf" onClick={()=>window.print()}>▤<b>Export<br/>PDF</b></button><button className="csv" onClick={csv}>Export CSV</button></section>
      </div><footer><span>{notice}</span><span>Prototype UI · Verify vessel data and approved limits before operational use.</span></footer>
    </main>
  </div>;
}
