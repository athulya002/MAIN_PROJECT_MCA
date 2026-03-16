import { useState } from "react";
import { api } from "../api/client";

export default function Login({ onLogin, onSwitch }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true); setError("");
    const data = await api.login(form.username, form.password);
    if (data.access_token) onLogin(data.access_token, data.role, data.username);
    else setError("Invalid username or password");
    setLoading(false);
  };

  return (
    <div style={s.root}>
      <style>{css}</style>
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.brand}><div style={s.brandIcon}>P</div><span style={s.brandName}>Plagora</span></div>
          <h1 style={s.hero}>Advanced Plagiarism Detection with <span style={s.grad}>Multi-Layer AI</span></h1>
          <p style={s.heroSub}>TF-IDF + Semantic SBERT + N-gram Analysis + AI Content Detection</p>
          <div style={s.statGrid}>
            {[["3-Layer","Detection","TF-IDF, Semantic, N-gram"],["SBERT","AI Engine","Semantic similarity"],["PDF","Reports","Detailed analysis"]].map(([n,l,d])=>(
              <div key={l} style={s.statCard}>
                <div style={s.statNum}>{n}</div>
                <div style={s.statLabel}>{l}</div>
                <div style={s.statDesc}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={s.right}>
        <div className="fade-up" style={s.card}>
          <div style={s.brand}><div style={{...s.brandIcon,width:30,height:30,fontSize:"0.85rem"}}>P</div><span style={s.brandName}>Plagora</span></div>
          <h2 style={s.cardTitle}>Sign in</h2>
          <p style={s.cardSub}>Welcome back to your account</p>
          <div style={s.field}><label style={s.lbl}>Username</label><input className="t-inp" style={s.inp} placeholder="Enter username" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} /></div>
          <div style={s.field}><label style={s.lbl}>Password</label><input className="t-inp" style={s.inp} type="password" placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} onKeyDown={e=>e.key==="Enter"&&submit()} /></div>
          {error && <div style={s.err}>{error}</div>}
          <button className="t-btn" style={{...s.btn,opacity:loading?.8:1}} onClick={submit} disabled={loading}>{loading?"Signing in…":"Sign In →"}</button>
          <p style={s.switchTxt}>Don't have an account? <span className="t-lnk" style={s.lnk} onClick={onSwitch}>Create one</span></p>
        </div>
      </div>
    </div>
  );
}

const css = `
  .t-inp:focus{outline:none;border-color:#06b6d4!important;box-shadow:0 0 0 3px rgba(6,182,212,0.12)!important;}
  .t-btn:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(6,182,212,0.35)!important;}
  .t-lnk:hover{color:#06b6d4!important;}
`;
const s = {
  root:{display:"flex",minHeight:"100vh",width:"100vw",fontFamily:"'Plus Jakarta Sans',sans-serif",background:"#0a0f1a"},
  left:{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"3rem",background:"linear-gradient(135deg,#0a0f1a 0%,#0d1520 100%)",borderRight:"1px solid #1a2744"},
  leftInner:{maxWidth:480},
  brand:{display:"flex",alignItems:"center",gap:"0.7rem",marginBottom:"2.5rem"},
  brandIcon:{width:34,height:34,borderRadius:8,background:"linear-gradient(135deg,#06b6d4,#0d9488)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:"0.9rem",flexShrink:0,boxShadow:"0 0 14px rgba(6,182,212,0.3)"},
  brandName:{fontFamily:"'Syne',sans-serif",fontSize:"1rem",fontWeight:800,color:"#e2e8f0"},
  hero:{fontFamily:"'Syne',sans-serif",fontSize:"2.4rem",fontWeight:800,color:"#e2e8f0",lineHeight:1.2,marginBottom:"1rem"},
  grad:{background:"linear-gradient(90deg,#06b6d4,#2dd4bf)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"},
  heroSub:{color:"#4a6080",fontSize:"0.92rem",lineHeight:1.7,marginBottom:"2.5rem"},
  statGrid:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem"},
  statCard:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:12,padding:"1.2rem"},
  statNum:{fontFamily:"'Syne',sans-serif",fontSize:"1.5rem",fontWeight:800,background:"linear-gradient(90deg,#06b6d4,#2dd4bf)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",marginBottom:"0.2rem"},
  statLabel:{color:"#e2e8f0",fontWeight:600,fontSize:"0.85rem",marginBottom:"0.3rem"},
  statDesc:{color:"#4a6080",fontSize:"0.75rem"},
  right:{width:480,display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem",background:"#0a0f1a"},
  card:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:16,padding:"2.5rem",width:"100%",display:"flex",flexDirection:"column",gap:"1.2rem"},
  cardTitle:{fontFamily:"'Syne',sans-serif",fontSize:"1.8rem",fontWeight:800,color:"#e2e8f0"},
  cardSub:{color:"#4a6080",fontSize:"0.85rem",marginTop:"-0.5rem"},
  field:{display:"flex",flexDirection:"column",gap:"0.45rem"},
  lbl:{color:"#4a6080",fontSize:"0.75rem",fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"},
  inp:{background:"#060d18",border:"1px solid #1a2744",borderRadius:8,padding:"0.75rem 1rem",fontSize:"0.92rem",color:"#e2e8f0",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.2s"},
  btn:{background:"linear-gradient(135deg,#06b6d4,#0d9488)",color:"#fff",border:"none",borderRadius:8,padding:"0.85rem",fontSize:"0.95rem",cursor:"pointer",fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:"0 4px 16px rgba(6,182,212,0.22)",transition:"all 0.2s"},
  err:{background:"rgba(248,113,113,0.1)",border:"1px solid rgba(248,113,113,0.3)",borderRadius:8,padding:"0.65rem 1rem",color:"#f87171",fontSize:"0.83rem"},
  switchTxt:{textAlign:"center",color:"#4a6080",fontSize:"0.83rem"},
  lnk:{color:"#06b6d4",cursor:"pointer",fontWeight:500,transition:"color 0.2s"},
};
