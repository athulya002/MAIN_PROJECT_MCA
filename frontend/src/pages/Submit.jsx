import { useState } from "react";
import { api } from "../api/client";
import ResultCard from "../components/ResultCard";

export default function Submit({ auth }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("text");
  const [error, setError] = useState("");

  const reset = () => {
    setResult(null); setTitle(""); setText(""); setFile(null); setError("");
  };

  const submit = async () => {
    if (mode==="text"&&!text.trim()) { setError("Please enter some text"); return; }
    if (mode==="file"&&!file) { setError("Please select a file"); return; }
    setLoading(true); setResult(null); setError("");
    try {
      const sub = mode==="file"
        ? await api.uploadFile(file, title, auth.token)
        : await api.submitText(title, text, auth.token);
      if (sub.id) {
        const analysis = await api.getAnalysis(sub.id, auth.token);
        setResult(analysis);
      } else {
        setError(sub.detail || "Analysis failed");
      }
    } catch(e) { setError("Something went wrong. Please try again."); }
    setLoading(false);
  };

  return (
    <div>
      <style>{css}</style>

      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.heading}>Document Analysis</h1>
          <p style={s.sub}>Hybrid TF-IDF + N-gram + Sentence-BERT + AI Detection + Live Web Search</p>
        </div>
        <div style={s.badges}>
          {["TF-IDF","N-gram","SBERT","AI Detect","🌐 Web"].map(b=>(
            <span key={b} style={{...s.badge, ...(b==="🌐 Web"?{background:"rgba(167,139,250,0.1)",border:"1px solid rgba(167,139,250,0.25)",color:"#a78bfa"}:{})}}>{b}</span>
          ))}
        </div>
      </div>

      {/* Input card — hide after result */}
      {!result && (
        <div style={s.card}>
          <div style={s.modeTabs}>
            {[{id:"text",label:"📝 Paste Text"},{id:"file",label:"📁 Upload File"}].map(m=>(
              <button key={m.id}
                style={{...s.modeBtn,...(mode===m.id?s.modeBtnActive:{})}}
                onClick={()=>{setMode(m.id);setError("");}}>
                {m.label}
              </button>
            ))}
          </div>

          <input className="t-inp" style={s.inp}
            placeholder="Document title (optional)"
            value={title} onChange={e=>setTitle(e.target.value)} />

          {mode==="text" ? (
            <div style={{position:"relative"}}>
              <textarea className="t-inp" style={s.textarea}
                placeholder="Paste your document text here to analyze for plagiarism, AI content, readability and more…"
                value={text} onChange={e=>setText(e.target.value)} rows={9} />
              <span style={s.wc}>{text.trim().split(/\s+/).filter(Boolean).length} words</span>
            </div>
          ) : (
            <div>
              <input type="file" accept=".pdf,.docx,.txt" id="fi"
                onChange={e=>{setFile(e.target.files[0]);setError("");}}
                style={{display:"none"}} />
              <label htmlFor="fi" className="t-upload" style={s.uploadBox}>
                {file
                  ? <><span style={{fontSize:"1.4rem"}}>✅</span>
                      <div>
                        <div style={{color:"#e2e8f0",fontWeight:600}}>{file.name}</div>
                        <div style={{color:"#4a6080",fontSize:"0.78rem"}}>{(file.size/1024).toFixed(1)} KB</div>
                      </div></>
                  : <><span style={{fontSize:"1.8rem"}}>📂</span>
                      <div>
                        <div style={{color:"#e2e8f0",fontWeight:500}}>Click to upload file</div>
                        <div style={{color:"#4a6080",fontSize:"0.78rem"}}>PDF, DOCX or TXT — Max 10MB</div>
                      </div></>
                }
              </label>
            </div>
          )}

          {error && <div style={s.err}>{error}</div>}

          {/* Web search notice */}
          <div style={s.webNotice}>
            🌐 <strong style={{color:"#a78bfa"}}>Live Web Search</strong>
            <span style={{color:"#4a6080"}}> — analysis also searches the internet for matching sources (adds 15–20 sec)</span>
          </div>

          <div style={{display:"flex",justifyContent:"flex-end"}}>
            <button className="t-btn" style={{...s.btn,opacity:loading?.75:1}}
              onClick={submit} disabled={loading}>
              {loading
                ? <><span style={s.spinner}/>Analyzing…</>
                : "Analyze Document →"}
            </button>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={s.loadCard}>
          <div style={s.loadSpinner}/>
          <div>
            <div style={{color:"#e2e8f0",fontWeight:600,marginBottom:"0.3rem"}}>Running full analysis…</div>
            <div style={{color:"#4a6080",fontSize:"0.83rem"}}>TF-IDF → N-gram → SBERT → AI Detection → 🌐 Web Search</div>
          </div>
        </div>
      )}

      {/* Result + New Analysis button */}
      {result && !loading && (
        <>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem"}}>
            <div style={{color:"#2dd4bf",fontSize:"0.85rem",fontWeight:600}}>✅ Analysis complete</div>
            <button className="t-new" style={s.newBtn} onClick={reset}>
              ＋ New Analysis
            </button>
          </div>
          <ResultCard result={result} auth={auth} />
        </>
      )}
    </div>
  );
}

const css = `
  .t-inp:focus{outline:none;border-color:#06b6d4!important;box-shadow:0 0 0 3px rgba(6,182,212,0.1)!important;}
  .t-upload:hover{border-color:#06b6d4!important;}
  .t-btn:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(6,182,212,0.35)!important;}
  .t-new:hover{background:#1a2744!important;color:#e2e8f0!important;border-color:#06b6d4!important;}
  @keyframes spin{to{transform:rotate(360deg)}}
`;
const s = {
  pageHeader:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1.5rem",flexWrap:"wrap",gap:"1rem"},
  heading:{fontFamily:"'Syne',sans-serif",fontSize:"1.8rem",fontWeight:800,color:"#e2e8f0",marginBottom:"0.3rem"},
  sub:{color:"#4a6080",fontSize:"0.83rem"},
  badges:{display:"flex",gap:"0.4rem",flexWrap:"wrap",paddingTop:"0.3rem"},
  badge:{background:"rgba(6,182,212,0.08)",border:"1px solid rgba(6,182,212,0.2)",color:"#06b6d4",borderRadius:100,padding:"0.25rem 0.7rem",fontSize:"0.72rem",fontWeight:600},
  card:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:12,padding:"1.5rem",display:"flex",flexDirection:"column",gap:"1rem",marginBottom:"1.5rem"},
  modeTabs:{display:"flex",gap:"0.5rem"},
  modeBtn:{padding:"0.45rem 1.1rem",borderRadius:8,border:"1px solid #1a2744",background:"transparent",cursor:"pointer",fontSize:"0.83rem",fontWeight:500,color:"#4a6080",transition:"all 0.15s",fontFamily:"'Plus Jakarta Sans',sans-serif"},
  modeBtnActive:{border:"1px solid #06b6d4",background:"rgba(6,182,212,0.08)",color:"#06b6d4"},
  inp:{background:"#060d18",border:"1px solid #1a2744",borderRadius:8,padding:"0.72rem 1rem",fontSize:"0.9rem",color:"#e2e8f0",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.2s",width:"100%"},
  textarea:{background:"#060d18",border:"1px solid #1a2744",borderRadius:8,padding:"0.8rem 1rem",fontSize:"0.9rem",color:"#e2e8f0",resize:"vertical",width:"100%",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.2s"},
  wc:{position:"absolute",bottom:"0.6rem",right:"0.8rem",color:"#4a6080",fontSize:"0.72rem"},
  uploadBox:{display:"flex",alignItems:"center",justifyContent:"center",gap:"1rem",border:"2px dashed #1a2744",borderRadius:10,padding:"2rem",cursor:"pointer",transition:"all 0.2s",background:"#060d18"},
  webNotice:{background:"rgba(167,139,250,0.06)",border:"1px solid rgba(167,139,250,0.15)",borderRadius:8,padding:"0.55rem 0.9rem",fontSize:"0.78rem"},
  btn:{background:"linear-gradient(135deg,#06b6d4,#0d9488)",color:"#fff",border:"none",borderRadius:8,padding:"0.75rem 1.8rem",cursor:"pointer",fontWeight:600,fontSize:"0.9rem",transition:"all 0.2s",fontFamily:"'Plus Jakarta Sans',sans-serif",display:"flex",alignItems:"center",gap:"0.5rem",boxShadow:"0 4px 16px rgba(6,182,212,0.2)"},
  newBtn:{background:"transparent",border:"1px solid #1a2744",borderRadius:8,padding:"0.5rem 1.2rem",cursor:"pointer",color:"#4a6080",fontSize:"0.83rem",fontWeight:600,transition:"all 0.2s",fontFamily:"'Plus Jakarta Sans',sans-serif"},
  err:{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:8,padding:"0.65rem 1rem",color:"#f87171",fontSize:"0.83rem"},
  loadCard:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:12,padding:"1.5rem",display:"flex",alignItems:"center",gap:"1.2rem",marginBottom:"1.5rem"},
  loadSpinner:{width:32,height:32,border:"3px solid #1a2744",borderTopColor:"#06b6d4",borderRadius:"50%",animation:"spin 0.8s linear infinite",flexShrink:0},
  spinner:{width:14,height:14,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.8s linear infinite",display:"inline-block"},
};
