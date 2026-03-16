import { useState, useEffect } from "react";
import { api } from "../api/client";
import ResultCard from "../components/ResultCard";

export default function ReviewerPanel({ auth }) {
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.listSubmissions(auth.token).then(data => {
      setSubmissions(Array.isArray(data) ? data : []);
      setFetching(false);
    });
  }, []);

  const viewResult = async (sub) => {
    setSelected(sub);
    setResult(null);
    setLoading(true);
    const data = await api.getAnalysis(sub.id, auth.token);
    setResult(data);
    setLoading(false);
  };

  const filtered = submissions.filter(s =>
    (s.title||"Untitled").toLowerCase().includes(search.toLowerCase()) ||
    (s.username||"").toLowerCase().includes(search.toLowerCase())
  );

  const plagColor = l => ({clean:"#2dd4bf",low:"#f59e0b",medium:"#f0883e",high:"#f87171"}[l]||"#4a6080");
  const scoreColor = v => v>=70?"#2dd4bf":v>=40?"#f59e0b":"#f87171";

  return (
    <div style={s.wrap}>
      <style>{css}</style>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.heading}>Submission Review</h1>
          <p style={s.sub}>All submissions from all users — click any row to view full analysis</p>
        </div>
        <div style={s.statsRow}>
          <div style={s.statPill}><span style={{color:"#e2e8f0",fontWeight:700}}>{submissions.length}</span><span style={{color:"#4a6080",fontSize:"0.75rem",marginLeft:"0.3rem"}}>Total</span></div>
          <div style={s.statPill}><span style={{color:"#f87171",fontWeight:700}}>{submissions.filter(s=>s.plagiarism_label==="high").length}</span><span style={{color:"#4a6080",fontSize:"0.75rem",marginLeft:"0.3rem"}}>High Risk</span></div>
          <div style={s.statPill}><span style={{color:"#2dd4bf",fontWeight:700}}>{submissions.filter(s=>s.plagiarism_label==="clean").length}</span><span style={{color:"#4a6080",fontSize:"0.75rem",marginLeft:"0.3rem"}}>Clean</span></div>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.searchRow}>
          <input className="t-inp" style={s.searchInp} placeholder="🔍  Search by title or username…"
            value={search} onChange={e=>setSearch(e.target.value)} />
        </div>

        {fetching ? (
          <div style={s.empty}><div style={s.spinner}/>Loading submissions…</div>
        ) : filtered.length === 0 ? (
          <div style={s.empty}>No submissions found.</div>
        ) : (
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead>
              <tr>
                {["Document","Submitted By","Words","Plagiarism","AI Score","Overall","Date",""].map(h=>(
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((sub,i)=>(
                <tr key={sub.id} className="t-row" style={{borderBottom:"1px solid #1a2744",background:selected?.id===sub.id?"rgba(6,182,212,0.05)":"transparent"}}>
                  <td style={s.td}>
                    <div style={{color:"#e2e8f0",fontWeight:600,fontSize:"0.86rem",maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sub.title||"Untitled"}</div>
                  </td>
                  <td style={s.td}>
                    <span style={{background:"rgba(6,182,212,0.1)",border:"1px solid rgba(6,182,212,0.2)",color:"#06b6d4",borderRadius:6,padding:"0.15rem 0.5rem",fontSize:"0.75rem",fontWeight:600}}>
                      {sub.username||"unknown"}
                    </span>
                  </td>
                  <td style={{...s.td,color:"#4a6080",fontSize:"0.82rem"}}>{sub.word_count||"—"}</td>
                  <td style={s.td}>
                    {sub.plagiarism_label ? (
                      <span style={{background:plagColor(sub.plagiarism_label)+"18",color:plagColor(sub.plagiarism_label),border:`1px solid ${plagColor(sub.plagiarism_label)}30`,borderRadius:6,padding:"0.15rem 0.55rem",fontSize:"0.75rem",fontWeight:700,textTransform:"uppercase"}}>
                        {sub.plagiarism_label}
                      </span>
                    ) : <span style={{color:"#4a6080",fontSize:"0.8rem"}}>—</span>}
                  </td>
                  <td style={s.td}>
                    {sub.ai_score!=null ? (
                      <span style={{color:sub.ai_score<20?"#2dd4bf":sub.ai_score<50?"#f59e0b":"#f87171",fontWeight:700,fontSize:"0.86rem"}}>
                        {sub.ai_score.toFixed(1)}%
                      </span>
                    ) : <span style={{color:"#4a6080"}}>—</span>}
                  </td>
                  <td style={s.td}>
                    {sub.overall_score!=null ? (
                      <span style={{color:scoreColor(sub.overall_score),fontWeight:700,fontSize:"0.86rem"}}>{sub.overall_score.toFixed(1)}</span>
                    ) : <span style={{color:"#4a6080"}}>—</span>}
                  </td>
                  <td style={{...s.td,color:"#4a6080",fontSize:"0.78rem",whiteSpace:"nowrap"}}>
                    {sub.created_at ? new Date(sub.created_at).toLocaleDateString() : "—"}
                  </td>
                  <td style={s.td}>
                    <button className="t-view" style={s.viewBtn} onClick={()=>viewResult(sub)}>
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Panel */}
      {selected && (
        <div style={s.detailCard}>
          <div style={s.detailHeader}>
            <div>
              <h2 style={s.detailTitle}>{selected.title||"Untitled Document"}</h2>
              <p style={s.detailSub}>Submitted by <strong style={{color:"#06b6d4"}}>{selected.username||"unknown"}</strong> · {selected.created_at ? new Date(selected.created_at).toLocaleString() : ""}</p>
            </div>
            <button className="t-close" style={s.closeBtn} onClick={()=>{setSelected(null);setResult(null);}}>✕ Close</button>
          </div>
          {loading && (
            <div style={s.loadRow}><div style={s.spinner}/>Loading full analysis…</div>
          )}
          {result && <ResultCard result={result} auth={auth} />}
        </div>
      )}
    </div>
  );
}

const css = `
  .t-inp:focus{outline:none;border-color:#06b6d4!important;box-shadow:0 0 0 3px rgba(6,182,212,0.1)!important;}
  .t-row:hover td{background:rgba(6,182,212,0.03);}
  .t-view:hover{background:rgba(6,182,212,0.15)!important;color:#06b6d4!important;border-color:#06b6d4!important;}
  .t-close:hover{background:rgba(248,113,113,0.1)!important;color:#f87171!important;border-color:rgba(248,113,113,0.3)!important;}
  @keyframes spin{to{transform:rotate(360deg)}}
`;
const s = {
  wrap:{display:"flex",flexDirection:"column",gap:"1.2rem",fontFamily:"'Plus Jakarta Sans',sans-serif"},
  pageHeader:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:"1rem"},
  heading:{fontFamily:"'Syne',sans-serif",fontSize:"1.8rem",fontWeight:800,color:"#e2e8f0",marginBottom:"0.3rem"},
  sub:{color:"#4a6080",fontSize:"0.83rem"},
  statsRow:{display:"flex",gap:"0.6rem",flexWrap:"wrap"},
  statPill:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:8,padding:"0.5rem 1rem",display:"flex",alignItems:"center"},
  card:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:12,padding:"1.2rem",overflow:"auto"},
  searchRow:{marginBottom:"1rem"},
  searchInp:{background:"#060d18",border:"1px solid #1a2744",borderRadius:8,padding:"0.65rem 1rem",fontSize:"0.88rem",color:"#e2e8f0",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.2s",width:"100%",maxWidth:380},
  th:{padding:"0.6rem 0.8rem",textAlign:"left",fontSize:"0.68rem",textTransform:"uppercase",letterSpacing:"0.07em",color:"#4a6080",borderBottom:"1px solid #1a2744",whiteSpace:"nowrap"},
  td:{padding:"0.75rem 0.8rem",fontSize:"0.84rem",color:"#94a3b8",verticalAlign:"middle"},
  viewBtn:{background:"rgba(6,182,212,0.08)",border:"1px solid rgba(6,182,212,0.2)",borderRadius:6,padding:"0.3rem 0.8rem",color:"#06b6d4",cursor:"pointer",fontSize:"0.8rem",fontWeight:600,transition:"all 0.15s",fontFamily:"'Plus Jakarta Sans',sans-serif",whiteSpace:"nowrap"},
  empty:{textAlign:"center",padding:"3rem",color:"#4a6080",fontSize:"0.85rem",display:"flex",alignItems:"center",justifyContent:"center",gap:"0.7rem"},
  spinner:{width:20,height:20,border:"2px solid #1a2744",borderTopColor:"#06b6d4",borderRadius:"50%",animation:"spin 0.8s linear infinite",flexShrink:0},
  detailCard:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:12,padding:"1.5rem",display:"flex",flexDirection:"column",gap:"1rem"},
  detailHeader:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:"1rem",marginBottom:"0.5rem"},
  detailTitle:{fontFamily:"'Syne',sans-serif",fontSize:"1.3rem",fontWeight:800,color:"#e2e8f0"},
  detailSub:{color:"#4a6080",fontSize:"0.8rem",marginTop:"0.3rem"},
  loadRow:{display:"flex",alignItems:"center",gap:"0.7rem",color:"#4a6080",fontSize:"0.85rem",padding:"1rem 0"},
  closeBtn:{background:"transparent",border:"1px solid #1a2744",borderRadius:8,padding:"0.45rem 1rem",color:"#4a6080",cursor:"pointer",fontSize:"0.82rem",fontWeight:500,transition:"all 0.2s",fontFamily:"'Plus Jakarta Sans',sans-serif",flexShrink:0},
};
