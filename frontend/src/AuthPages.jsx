import { useState } from "react";

const G = {
  bg:"#F5F7F2", white:"#FFFFFF", green:"#2D6A2D",
  greenMid:"#4A8C4A", greenLight:"#C8E6C9", greenPale:"#E8F5E9",
  greenTonal:"#D4EDDA", text:"#1B2E1B", textMid:"#4A6741",
  textLight:"#7A9A7A", border:"#C8DFC8", shadow:"rgba(45,106,45,0.12)",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;}
  body{background:${G.bg};color:${G.text};font-family:'DM Sans',sans-serif;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}

  .auth-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:2rem;background:linear-gradient(135deg,${G.white} 0%,${G.greenPale} 60%,${G.bg} 100%);position:relative;overflow:hidden;}
  .auth-blob{position:absolute;border-radius:50%;filter:blur(70px);pointer-events:none;}
  .auth-card{background:${G.white};border-radius:28px;padding:2.5rem;width:100%;max-width:460px;box-shadow:0 20px 60px ${G.shadow};position:relative;animation:fadeUp 0.5s ease both;}
  .back-btn{position:absolute;top:1.5rem;left:1.5rem;background:${G.greenTonal};border:none;color:${G.green};padding:0.4rem 1rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.78rem;font-weight:600;cursor:pointer;transition:all 0.2s;}
  .back-btn:hover{background:${G.greenLight};}
  .auth-logo{font-family:'DM Serif Display',serif;font-size:1.6rem;color:${G.green};text-align:center;margin-bottom:0.2rem;margin-top:0.5rem;}
  .auth-logo em{color:${G.greenMid};font-style:italic;}
  .auth-tag{text-align:center;color:${G.textLight};font-size:0.78rem;margin-bottom:2rem;}
  .auth-title{font-family:'DM Serif Display',serif;font-size:1.5rem;color:${G.text};margin-bottom:0.3rem;}
  .auth-sub{color:${G.textMid};font-size:0.88rem;margin-bottom:1.8rem;font-weight:300;}
  .field{display:flex;flex-direction:column;gap:0.4rem;margin-bottom:1rem;}
  .lbl{font-size:0.75rem;font-weight:600;color:${G.textMid};letter-spacing:0.5px;}
  .inp{background:${G.bg};border:1.5px solid ${G.border};color:${G.text};padding:0.85rem 1rem;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:0.9rem;outline:none;transition:all 0.2s;width:100%;}
  .inp:focus{border-color:${G.green};background:${G.white};box-shadow:0 0 0 3px ${G.greenPale};}
  .inp::placeholder{color:${G.textLight};}
  .select{background:${G.bg};border:1.5px solid ${G.border};color:${G.text};padding:0.85rem 1rem;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:0.9rem;outline:none;width:100%;cursor:pointer;}
  .select:focus{border-color:${G.green};}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:0.8rem;}
  .btn-submit{width:100%;background:${G.green};color:#fff;border:none;padding:1rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.95rem;font-weight:600;cursor:pointer;transition:all 0.25s;box-shadow:0 4px 16px ${G.shadow};margin-top:0.5rem;}
  .btn-submit:hover{background:${G.greenMid};transform:translateY(-1px);}
  .btn-submit:disabled{opacity:0.6;cursor:not-allowed;transform:none;}
  .divider{display:flex;align-items:center;gap:1rem;margin:1.2rem 0;}
  .div-line{flex:1;height:1px;background:${G.border};}
  .div-txt{color:${G.textLight};font-size:0.8rem;}
  .switch-row{text-align:center;font-size:0.88rem;color:${G.textMid};}
  .switch-link{color:${G.green};cursor:pointer;font-weight:600;text-decoration:underline;}
  .error-box{background:#FEF2F2;border:1.5px solid #FCA5A5;color:#DC2626;border-radius:12px;padding:0.8rem 1rem;font-size:0.82rem;margin-bottom:1rem;}
  .success-box{background:${G.greenPale};border:1.5px solid ${G.greenLight};color:${G.green};border-radius:12px;padding:0.8rem 1rem;font-size:0.82rem;margin-bottom:1rem;}
`;

export function LoginPage({ onLogin, onSwitch, onBack }) {
  const [form, setForm] = useState({ username:"", password:"" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!form.username || !form.password) { setErr("Please fill in all fields"); return; }
    setLoading(true); setErr("");
    try {
      const fd = new FormData();
      fd.append("username", form.username);
      fd.append("password", form.password);
      const res = await fetch("http://localhost:8000/auth/login", { method:"POST", body:fd });
      const data = await res.json();
      if (data.access_token) {
        onLogin({ token:data.access_token, role:data.role, username:form.username });
      } else {
        setErr(data.detail || "Invalid username or password");
      }
    } catch { setErr("Cannot connect to server. Is the backend running?"); }
    setLoading(false);
  };

  return (
    <>
      <style>{css}</style>
      <div className="auth-wrap">
        <div className="auth-blob" style={{width:'400px',height:'400px',background:'rgba(200,230,200,0.4)',top:'-100px',right:'-100px'}}/>
        <div className="auth-blob" style={{width:'250px',height:'250px',background:'rgba(168,213,168,0.3)',bottom:'0',left:'-50px'}}/>
        <div className="auth-card">
          <button className="back-btn" onClick={onBack}>← Home</button>
          <div className="auth-logo">Plag<em>ora</em></div>
          <div className="auth-tag">Intelligent Document Analysis System</div>
          <div className="auth-title">Welcome back</div>
          <div className="auth-sub">Sign in to your account to continue</div>
          {err && <div className="error-box">⚠ {err}</div>}
          <div className="field">
            <label className="lbl">USERNAME</label>
            <input className="inp" placeholder="Enter your username" value={form.username}
              onChange={e=>setForm({...form,username:e.target.value})}
              onKeyDown={e=>e.key==='Enter'&&handle()} />
          </div>
          <div className="field">
            <label className="lbl">PASSWORD</label>
            <input className="inp" type="password" placeholder="Enter your password" value={form.password}
              onChange={e=>setForm({...form,password:e.target.value})}
              onKeyDown={e=>e.key==='Enter'&&handle()} />
          </div>
          <button className="btn-submit" onClick={handle} disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
          <div className="divider"><div className="div-line"/><div className="div-txt">or</div><div className="div-line"/></div>
          <div className="switch-row">
            Don't have an account? <span className="switch-link" onClick={onSwitch}>Create one here</span>
          </div>
        </div>
      </div>
    </>
  );
}

export function RegisterPage({ onSuccess, onSwitch, onBack }) {
  const [form, setForm] = useState({ username:"", email:"", full_name:"", password:"", confirm:"", role:"client" });
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!form.username||!form.email||!form.password) { setErr("Please fill in all required fields"); return; }
    if (form.password !== form.confirm) { setErr("Passwords do not match"); return; }
    if (form.password.length < 6) { setErr("Password must be at least 6 characters"); return; }
    setLoading(true); setErr("");
    try {
      const res = await fetch("http://localhost:8000/auth/register", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ username:form.username, email:form.email, full_name:form.full_name, password:form.password, role:form.role })
      });
      const data = await res.json();
      if (data.id || data.username) {
        setSuccess("Account created successfully! Redirecting to login...");
        setTimeout(onSwitch, 1500);
      } else {
        setErr(data.detail || "Registration failed. Please try again.");
      }
    } catch { setErr("Cannot connect to server. Is the backend running?"); }
    setLoading(false);
  };

  return (
    <>
      <style>{css}</style>
      <div className="auth-wrap">
        <div className="auth-blob" style={{width:'400px',height:'400px',background:'rgba(200,230,200,0.4)',top:'-100px',right:'-100px'}}/>
        <div className="auth-blob" style={{width:'250px',height:'250px',background:'rgba(168,213,168,0.3)',bottom:'0',left:'-50px'}}/>
        <div className="auth-card">
          <button className="back-btn" onClick={onBack}>← Home</button>
          <div className="auth-logo">Plag<em>ora</em></div>
          <div className="auth-tag">Create your account</div>
          <div className="auth-title">Get started</div>
          <div className="auth-sub">Join the plagiarism detection platform</div>
          {err && <div className="error-box">⚠ {err}</div>}
          {success && <div className="success-box">✓ {success}</div>}
          <div className="grid2">
            <div className="field">
              <label className="lbl">USERNAME *</label>
              <input className="inp" placeholder="username" value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/>
            </div>
            <div className="field">
              <label className="lbl">FULL NAME</label>
              <input className="inp" placeholder="full name" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/>
            </div>
          </div>
          <div className="field">
            <label className="lbl">EMAIL *</label>
            <input className="inp" type="email" placeholder="email@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
          </div>
          <div className="field">
            <label className="lbl">ROLE</label>
            <select className="select" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              <option value="client">Client — Submit and view my own documents</option>
              <option value="reviewer">Reviewer — Monitor all submissions</option>
            </select>
          </div>
          <div className="grid2">
            <div className="field">
              <label className="lbl">PASSWORD *</label>
              <input className="inp" type="password" placeholder="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
            </div>
            <div className="field">
              <label className="lbl">CONFIRM *</label>
              <input className="inp" type="password" placeholder="confirm" value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})}/>
            </div>
          </div>
          <button className="btn-submit" onClick={handle} disabled={loading}>
            {loading ? "Creating account..." : "Create Account →"}
          </button>
          <div className="divider"><div className="div-line"/><div className="div-txt">or</div><div className="div-line"/></div>
          <div className="switch-row">
            Already have an account? <span className="switch-link" onClick={onSwitch}>Sign in here</span>
          </div>
        </div>
      </div>
    </>
  );
}
