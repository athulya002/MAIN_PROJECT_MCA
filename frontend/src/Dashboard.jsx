import { useState } from "react";
import { api } from "./api/client";
import ResultCard from "./components/ResultCard";

const G = {
  bg:"#F5F7F2", bg2:"#EEF2E8", white:"#FFFFFF",
  green:"#2D6A2D", greenMid:"#4A8C4A", greenLight:"#C8E6C9",
  greenPale:"#E8F5E9", greenTonal:"#D4EDDA",
  text:"#1B2E1B", textMid:"#4A6741", textLight:"#7A9A7A",
  border:"#C8DFC8", shadow:"rgba(45,106,45,0.12)",
  red:"#DC2626", amber:"#D97706",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;}
  body{background:${G.bg};color:${G.text};font-family:'DM Sans',sans-serif;}
  ::-webkit-scrollbar{width:6px;}
  ::-webkit-scrollbar-track{background:${G.bg};}
  ::-webkit-scrollbar-thumb{background:${G.greenLight};border-radius:3px;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}

  .layout{display:flex;min-height:100vh;}
  .sidebar{width:260px;background:${G.white};border-right:1px solid ${G.border};display:flex;flex-direction:column;position:fixed;top:0;left:0;bottom:0;z-index:10;box-shadow:4px 0 20px ${G.shadow};}
  .sidebar-top{padding:1.8rem 1.5rem;border-bottom:1px solid ${G.border};}
  .s-logo{font-family:'DM Serif Display',serif;font-size:1.4rem;color:${G.green};}
  .s-logo em{color:${G.greenMid};font-style:italic;}
  .s-sub{font-size:0.72rem;color:${G.textLight};margin-top:0.2rem;}
  .nav-sec{padding:1rem 0.8rem;flex:1;}
  .nav-lbl{font-size:0.65rem;font-weight:700;color:${G.textLight};letter-spacing:2px;padding:0.5rem 0.8rem;margin-bottom:0.3rem;}
  .nav-item{display:flex;align-items:center;gap:0.8rem;padding:0.75rem 0.8rem;border-radius:12px;cursor:pointer;transition:all 0.2s;font-size:0.88rem;color:${G.textMid};font-weight:500;margin-bottom:0.2rem;}
  .nav-item:hover{background:${G.greenPale};color:${G.green};}
  .nav-item.active{background:${G.greenTonal};color:${G.green};font-weight:600;}
  .nav-icon{font-size:1rem;width:20px;text-align:center;}
  .sidebar-bot{padding:1.2rem 1.5rem;border-top:1px solid ${G.border};}
  .user-chip{display:flex;align-items:center;gap:0.8rem;margin-bottom:0.8rem;}
  .user-avatar{width:36px;height:36px;background:${G.greenTonal};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1rem;}
  .user-name{font-size:0.88rem;font-weight:600;color:${G.text};}
  .user-role{font-size:0.72rem;color:${G.green};font-weight:500;}
  .logout-btn{width:100%;background:${G.bg};border:1.5px solid ${G.border};color:${G.textMid};padding:0.55rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.82rem;font-weight:500;cursor:pointer;transition:all 0.2s;}
  .logout-btn:hover{border-color:${G.green};color:${G.green};background:${G.greenPale};}

  .main{margin-left:260px;flex:1;}
  .topbar{background:${G.white};border-bottom:1px solid ${G.border};padding:1rem 2rem;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:5;box-shadow:0 2px 8px ${G.shadow};}
  .page-title{font-family:'DM Serif Display',serif;font-size:1.2rem;color:${G.text};}
  .algo-chips{display:flex;gap:0.4rem;flex-wrap:wrap;}
  .algo-chip{background:${G.greenPale};color:${G.green};font-size:0.68rem;font-weight:600;padding:0.25rem 0.7rem;border-radius:100px;border:1px solid ${G.greenLight};}
  .content{padding:2rem;}

  .submit-card{background:${G.white};border-radius:20px;padding:2rem;box-shadow:0 4px 20px ${G.shadow};margin-bottom:1.5rem;animation:fadeUp 0.4s ease both;}
  .sub-tabs{display:flex;gap:0.5rem;margin-bottom:1.5rem;background:${G.bg};border-radius:100px;padding:0.3rem;width:fit-content;}
  .sub-tab{background:transparent;border:none;color:${G.textMid};padding:0.5rem 1.2rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.85rem;font-weight:500;cursor:pointer;transition:all 0.2s;}
  .sub-tab.active{background:${G.white};color:${G.green};font-weight:600;box-shadow:0 2px 8px ${G.shadow};}
  .field{display:flex;flex-direction:column;gap:0.4rem;margin-bottom:1rem;}
  .lbl{font-size:0.75rem;font-weight:600;color:${G.textMid};}
  .inp{background:${G.bg};border:1.5px solid ${G.border};color:${G.text};padding:0.85rem 1rem;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:0.9rem;outline:none;transition:all 0.2s;width:100%;}
  .inp:focus{border-color:${G.green};background:${G.white};box-shadow:0 0 0 3px ${G.greenPale};}
  .inp::placeholder{color:${G.textLight};}
  .word-count{font-size:0.72rem;color:${G.textLight};text-align:right;margin-top:0.2rem;}
  .upload-area{border:2px dashed ${G.border};border-radius:16px;padding:3rem;text-align:center;cursor:pointer;transition:all 0.2s;background:${G.bg};margin-bottom:1rem;}
  .upload-area:hover{border-color:${G.green};background:${G.greenPale};}
  .web-notice{background:${G.greenPale};border:1px solid ${G.greenLight};border-radius:12px;padding:0.8rem 1rem;font-size:0.82rem;color:${G.textMid};margin-bottom:1.5rem;display:flex;gap:0.5rem;align-items:center;}
  .web-notice-dot{color:${G.green};font-weight:700;}
  .btn-analyze{background:${G.green};color:#fff;border:none;padding:0.9rem 2rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.9rem;font-weight:600;cursor:pointer;transition:all 0.25s;box-shadow:0 4px 16px ${G.shadow};float:right;}
  .btn-analyze:hover{background:${G.greenMid};transform:translateY(-1px);}
  .btn-analyze:disabled{opacity:0.6;cursor:not-allowed;transform:none;}
  .err-box{background:#FEF2F2;border:1.5px solid #FCA5A5;color:#DC2626;border-radius:12px;padding:0.8rem 1rem;font-size:0.82rem;margin-bottom:1rem;}

  .loading-card{background:${G.white};border-radius:20px;padding:3rem;text-align:center;box-shadow:0 4px 20px ${G.shadow};}
  .loading-title{font-family:'DM Serif Display',serif;font-size:1.2rem;color:${G.green};margin-bottom:1.5rem;}
  .loading-step{font-size:0.85rem;color:${G.textMid};margin:0.4rem 0;display:flex;align-items:center;gap:0.5rem;justify-content:center;}
  .loading-dot{width:6px;height:6px;background:${G.green};border-radius:50%;flex-shrink:0;}

  .table-card{background:${G.white};border-radius:20px;box-shadow:0 4px 20px ${G.shadow};overflow:hidden;}
  .table-hdr{padding:1.2rem 1.5rem;border-bottom:1px solid ${G.border};display:flex;justify-content:space-between;align-items:center;}
  .table-title{font-family:'DM Serif Display',serif;font-size:1rem;color:${G.text};}
  .table-count{font-size:0.8rem;color:${G.textLight};}
  table{width:100%;border-collapse:collapse;}
  th{font-size:0.72rem;font-weight:700;color:${G.textLight};letter-spacing:1px;padding:0.8rem 1.2rem;text-align:left;border-bottom:1px solid ${G.border};background:${G.bg};}
  td{padding:0.9rem 1.2rem;border-bottom:1px solid ${G.border};font-size:0.88rem;color:${G.textMid};}
  tr:last-child td{border-bottom:none;}
  tr:hover td{background:${G.greenPale};}
  .status-chip{font-size:0.72rem;font-weight:600;padding:0.2rem 0.7rem;border-radius:100px;}
  .status-done{background:${G.greenPale};color:${G.green};}
  .status-pend{background:#FEF3C7;color:#D97706;}
  .plag-chip{font-size:0.72rem;font-weight:600;padding:0.2rem 0.7rem;border-radius:100px;}
  .empty-row{text-align:center;padding:3rem;color:${G.textLight};font-size:0.9rem;}
`;

const PAGES = {
  client:[{id:"submit",icon:"⚡",label:"Check Document"},{id:"history",icon:"📋",label:"My Submissions"}],
  reviewer:[{id:"submit",icon:"⚡",label:"Check Document"},{id:"all",icon:"👁",label:"All Submissions"}],
  editor:[{id:"submit",icon:"⚡",label:"Check Document"},{id:"corpus",icon:"📚",label:"Corpus Manager"}],
  admin:[{id:"submit",icon:"⚡",label:"Check Document"},{id:"all",icon:"👁",label:"All Submissions"},{id:"admin",icon:"⚙️",label:"Admin Panel"}],
};

function getPlagStyle(label) {
  if (!label) return {background:"#F3F4F6",color:"#6B7280"};
  const l = label.toLowerCase();
  if (l.includes("high")) return {background:"#FEE2E2",color:"#DC2626"};
  if (l.includes("medium")) return {background:"#FEF3C7",color:"#D97706"};
  if (l.includes("low")) return {background:"#DCFCE7",color:"#16A34A"};
  return {background:G.greenPale,color:G.green};
}

function SubmitPage({ auth }) {
  const [tab, setTab] = useState("paste");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [err, setErr] = useState("");

  const reset = () => { setResult(null); setSubmission(null); setText(""); setTitle(""); setFile(null); setErr(""); };

  const analyze = async () => {
    if (tab==="paste" && !text.trim()) { setErr("Please enter some text to analyze"); return; }
    if (tab==="file" && !file) { setErr("Please select a file to upload"); return; }
    setLoading(true); setErr("");
    try {
      let sub = tab==="paste"
        ? await api.submitText(title, text, auth.token)
        : await api.uploadFile(file, title, auth.token);
      if (sub.detail) { setErr(sub.detail); setLoading(false); return; }
      let analysis = null;
      for (let i=0; i<20; i++) {
        await new Promise(r=>setTimeout(r,1500));
        const a = await api.getAnalysis(sub.id, auth.token);
        if (a && a.plagiarism_score !== undefined) { analysis=a; break; }
      }
      if (!analysis) { setErr("Analysis timed out. Please try again."); setLoading(false); return; }
      setSubmission(sub); setResult(analysis);
    } catch(e) { setErr(e.message); }
    setLoading(false);
  };

  if (result) return <ResultCard analysis={result} submission={submission} auth={auth} onNew={reset} />;

  return (
    <div>
      <div className="submit-card">
        <div className="sub-tabs">
          <button className={`sub-tab ${tab==="paste"?"active":""}`} onClick={()=>setTab("paste")}>📋 Paste Text</button>
          <button className={`sub-tab ${tab==="file"?"active":""}`} onClick={()=>setTab("file")}>📁 Upload File</button>
        </div>
        {err && <div className="err-box">⚠ {err}</div>}
        <div className="field">
          <label className="lbl">DOCUMENT TITLE (OPTIONAL)</label>
          <input className="inp" placeholder="Enter document title..." value={title} onChange={e=>setTitle(e.target.value)}/>
        </div>
        {tab==="paste" ? (
          <div className="field">
            <label className="lbl">DOCUMENT CONTENT *</label>
            <textarea className="inp" rows={10} style={{resize:"vertical"}}
              placeholder="Paste your document text here to analyze for plagiarism, AI content, readability and more..."
              value={text} onChange={e=>setText(e.target.value)}/>
            <div className="word-count">{text.trim()?text.trim().split(/\s+/).length:0} words</div>
          </div>
        ) : (
          <>
            <input type="file" id="f-inp" accept=".pdf,.docx,.txt" style={{display:"none"}} onChange={e=>setFile(e.target.files[0])}/>
            <label htmlFor="f-inp" className="upload-area" style={{display:"block"}}>
              {file ? (
                <><div style={{fontSize:"2rem",marginBottom:"0.5rem"}}>✅</div>
                  <div style={{fontWeight:600,color:G.text}}>{file.name}</div>
                  <div style={{fontSize:"0.78rem",color:G.textLight,marginTop:"0.2rem"}}>{(file.size/1024).toFixed(1)} KB</div></>
              ) : (
                <><div style={{fontSize:"2rem",marginBottom:"0.5rem"}}>📂</div>
                  <div style={{fontWeight:500,color:G.text}}>Click to select PDF, DOCX or TXT</div>
                  <div style={{fontSize:"0.82rem",color:G.textLight,marginTop:"0.3rem"}}>Text extracted automatically</div></>
              )}
            </label>
          </>
        )}
        <div className="web-notice">
          <span className="web-notice-dot">🌐</span>
          <span><strong style={{color:G.green}}>Live Web Search</strong> — analysis also searches the internet for matching sources (adds 15–20 sec)</span>
        </div>
        <div style={{display:"flex",justifyContent:"flex-end"}}>
          <button className="btn-analyze" onClick={analyze} disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Document →"}
          </button>
        </div>
      </div>
      {loading && (
        <div className="loading-card">
          <div className="loading-title">Running Analysis...</div>
          {["Running TF-IDF cosine similarity","Running N-gram Jaccard matching","Encoding SBERT semantic vectors","Checking 24 AI linguistic signals","Searching DuckDuckGo for web matches"].map((s,i)=>(
            <div className="loading-step" key={i}><div className="loading-dot"/>{s}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function SubmissionsTable({ auth, all=false }) {
  const [subs, setSubs] = useState(null);
  const [loaded, setLoaded] = useState(false);
  if (!loaded) { setLoaded(true); api.listSubmissions(auth.token).then(d=>setSubs(Array.isArray(d)?d:[])).catch(()=>setSubs([])); }
  return (
    <div className="table-card">
      <div className="table-hdr">
        <div className="table-title">{all?"All Submissions":"My Submissions"}</div>
        <div className="table-count">{subs?`${subs.length} records`:"Loading..."}</div>
      </div>
      {!subs ? <div className="empty-row">Loading submissions...</div>
      : subs.length===0 ? <div className="empty-row">No submissions found</div>
      : <div style={{overflowX:"auto"}}>
          <table>
            <thead><tr>{["Title","Status","Plagiarism","AI Score","Overall","Date"].map(h=><th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {subs.map(s=>(
                <tr key={s.id}>
                  <td style={{color:G.text,fontWeight:600,maxWidth:"180px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.title||"Untitled"}</td>
                  <td><span className={`status-chip ${s.status==="completed"?"status-done":"status-pend"}`}>{s.status}</span></td>
                  <td>{s.analysis?<span className="plag-chip" style={getPlagStyle(s.analysis?.plagiarism_label)}>{s.analysis?.plagiarism_label||"—"}</span>:"—"}</td>
                  <td style={{color:s.analysis?.ai_score>=50?G.red:G.green,fontWeight:600}}>{s.analysis?.ai_score?.toFixed(1)??"—"}%</td>
                  <td style={{fontWeight:600,color:G.text}}>{s.analysis?.overall_score?.toFixed(1)??"—"}</td>
                  <td style={{color:G.textLight}}>{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    </div>
  );
}

export default function Dashboard({ auth, onLogout }) {
  const navItems = PAGES[auth?.role]||PAGES.client;
  const [activePage, setActivePage] = useState("submit");
  const [AdminPanel, setAdminPanel] = useState(null);

  const handleNav = async (id) => {
    setActivePage(id);
    if (id==="admin" && !AdminPanel) {
      const mod = await import("./components/AdminPanel");
      setAdminPanel(()=>mod.default);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="layout">
        <div className="sidebar">
          <div className="sidebar-top">
            <div className="s-logo">Plag<em>ora</em></div>
            <div className="s-sub">Document Analysis System</div>
          </div>
          <div className="nav-sec">
            <div className="nav-lbl">NAVIGATION</div>
            {navItems.map(item=>(
              <div key={item.id} className={`nav-item ${activePage===item.id?"active":""}`} onClick={()=>handleNav(item.id)}>
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="sidebar-bot">
            <div className="user-chip">
              <div className="user-avatar">👤</div>
              <div>
                <div className="user-name">{auth?.username}</div>
                <div className="user-role">{auth?.role?.toUpperCase()}</div>
              </div>
            </div>
            <button className="logout-btn" onClick={onLogout}>Sign Out</button>
          </div>
        </div>
        <div className="main">
          <div className="topbar">
            <div className="page-title">{navItems.find(n=>n.id===activePage)?.label||"Dashboard"}</div>
            <div className="algo-chips">
              {["TF-IDF","N-Gram","SBERT","AI Detect","Web"].map(b=><span className="algo-chip" key={b}>{b}</span>)}
            </div>
          </div>
          <div className="content">
            {activePage==="submit" && <SubmitPage auth={auth}/>}
            {activePage==="history" && <SubmissionsTable auth={auth}/>}
            {activePage==="all" && <SubmissionsTable auth={auth} all/>}
            {activePage==="admin" && AdminPanel && <AdminPanel auth={auth}/>}
          </div>
        </div>
      </div>
    </>
  );
}
