import { useState } from "react";
import { api } from "../api/client";

export default function Register({ onSwitch }) {
  const [form, setForm] = useState({ email:"", username:"", password:"", full_name:"", role:"client" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!form.email||!form.username||!form.password) { setError("Please fill all required fields"); return; }
    setLoading(true); setError("");
    const data = await api.register(form);
    if (data.id) { setSuccess("✅ Account created! Redirecting…"); setTimeout(()=>onSwitch(),2000); }
    else setError(data.detail||"Registration failed");
    setLoading(false);
  };

  return (
    <div style={s.root}>
      <style>{css}</style>
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.brand}><div style={s.brandIcon}>P</div><span style={s.brandName}>Plagora</span></div>
          <h1 style={s.hero}>Join <span style={s.grad}>Plagora</span></h1>
          <p style={s.heroSub}>Create your account and start detecting plagiarism with cutting-edge AI technology.</p>
          <p style={s.roleTitle}>Choose your role</p>
          {[{id:"client",icon:"🎓",name:"Client",desc:"Submit documents for analysis"},{id:"reviewer",icon:"🔍",name:"Reviewer",desc:"Review submissions & manage corpus"}].map(r=>(
            <div key={r.id} style={{...s.roleCard,...(form.role===r.id?s.roleActive:{})}} onClick={()=>setForm({...form,role:r.id})}>
              <span style={{fontSize:"1.3rem"}}>{r.icon}</span>
              <div><div style={{color:"#e2e8f0",fontWeight:600,fontSize:"0.9rem"}}>{r.name}</div><div style={{color:"#4a6080",fontSize:"0.78rem",marginTop:"0.15rem"}}>{r.desc}</div></div>
              {form.role===r.id&&<div style={s.roleCheck}>✓</div>}
            </div>
          ))}
        </div>
      </div>
      <div style={s.right}>
        <div className="fade-up" style={s.card}>
          <div style={s.brand}><div style={{...s.brandIcon,width:30,height:30,fontSize:"0.85rem"}}>P</div><span style={s.brandName}>Plagora</span></div>
          <h2 style={s.cardTitle}>Create account</h2>
          <p style={s.cardSub}>Fill in your details to get started</p>
          <div style={s.grid2}>
            <div style={s.field}><label style={s.lbl}>Full Name</label><input className="t-inp" style={s.inp} placeholder="Jane Doe" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} /></div>
            <div style={s.field}><label style={s.lbl}>Username *</label><input className="t-inp" style={s.inp} placeholder="janedoe" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} /></div>
          </div>
          <div style={s.field}><label style={s.lbl}>Email *</label><input className="t-inp" style={s.inp} placeholder="jane@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
          <div style={s.field}><label style={s.lbl}>Password *</label><input className="t-inp" style={s.inp} type="password" placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
          <div style={s.field}><label style={s.lbl}>Role</label>
            <select className="t-inp" style={{...s.inp,cursor:"pointer"}} value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              <option value="client">Client</option><option value="reviewer">Reviewer</option>
            </select>
          </div>
          {error&&<div style={s.err}>{error}</div>}
          {success&&<div style={s.succ}>{success}</div>}
          <button className="t-btn" style={{...s.btn,opacity:loading?.8:1}} onClick={submit} disabled={loading}>{loading?"Creating…":"Create Account →"}</button>
          <p style={s.switchTxt}>Already have an account? <span className="t-lnk" style={s.lnk} onClick={onSwitch}>Sign in</span></p>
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
  left:{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"3rem",background:"linear-gradient(135deg,#0a0f1a,#0d1520)",borderRight:"1px solid #1a2744"},
  leftInner:{maxWidth:420},
  brand:{display:"flex",alignItems:"center",gap:"0.7rem",marginBottom:"2rem"},
  brandIcon:{width:34,height:34,borderRadius:8,background:"linear-gradient(135deg,#06b6d4,#0d9488)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:"0.9rem",flexShrink:0,boxShadow:"0 0 14px rgba(6,182,212,0.3)"},
  brandName:{fontFamily:"'Syne',sans-serif",fontSize:"1rem",fontWeight:800,color:"#e2e8f0"},
  hero:{fontFamily:"'Syne',sans-serif",fontSize:"2.2rem",fontWeight:800,color:"#e2e8f0",lineHeight:1.2,marginBottom:"0.8rem"},
  grad:{background:"linear-gradient(90deg,#06b6d4,#2dd4bf)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"},
  heroSub:{color:"#4a6080",fontSize:"0.9rem",lineHeight:1.7,marginBottom:"1.5rem"},
  roleTitle:{color:"#4a6080",fontSize:"0.7rem",fontWeight:600,letterSpacing:"0.07em",textTransform:"uppercase",marginBottom:"0.6rem"},
  roleCard:{display:"flex",alignItems:"center",gap:"0.9rem",background:"#0d1520",border:"1px solid #1a2744",borderRadius:10,padding:"1rem 1.2rem",cursor:"pointer",transition:"all 0.2s",position:"relative",marginBottom:"0.6rem"},
  roleActive:{border:"1px solid rgba(6,182,212,0.4)",background:"rgba(6,182,212,0.06)"},
  roleCheck:{position:"absolute",right:"1rem",color:"#06b6d4",fontWeight:700},
  right:{width:500,display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem",background:"#0a0f1a"},
  card:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:16,padding:"2.2rem",width:"100%",display:"flex",flexDirection:"column",gap:"1rem"},
  cardTitle:{fontFamily:"'Syne',sans-serif",fontSize:"1.7rem",fontWeight:800,color:"#e2e8f0"},
  cardSub:{color:"#4a6080",fontSize:"0.85rem",marginTop:"-0.4rem"},
  grid2:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.8rem"},
  field:{display:"flex",flexDirection:"column",gap:"0.4rem"},
  lbl:{color:"#4a6080",fontSize:"0.72rem",fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase"},
  inp:{background:"#060d18",border:"1px solid #1a2744",borderRadius:8,padding:"0.72rem 1rem",fontSize:"0.9rem",color:"#e2e8f0",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.2s"},
  btn:{background:"linear-gradient(135deg,#06b6d4,#0d9488)",color:"#fff",border:"none",borderRadius:8,padding:"0.85rem",fontSize:"0.95rem",cursor:"pointer",fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:"0 4px 16px rgba(6,182,212,0.22)",transition:"all 0.2s"},
  err:{background:"rgba(248,113,113,0.1)",border:"1px solid rgba(248,113,113,0.3)",borderRadius:8,padding:"0.65rem 1rem",color:"#f87171",fontSize:"0.83rem"},
  succ:{background:"rgba(45,212,191,0.1)",border:"1px solid rgba(45,212,191,0.3)",borderRadius:8,padding:"0.65rem 1rem",color:"#2dd4bf",fontSize:"0.83rem"},
  switchTxt:{textAlign:"center",color:"#4a6080",fontSize:"0.83rem"},
  lnk:{color:"#06b6d4",cursor:"pointer",fontWeight:500,transition:"color 0.2s"},
};
