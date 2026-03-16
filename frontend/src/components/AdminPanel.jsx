import { useState, useEffect } from "react";
import { api } from "../api/client";

const BASE = "http://localhost:8000";
const G = {
  bg:"#F5F7F2", bg2:"#EEF2E8", white:"#FFFFFF",
  green:"#2D6A2D", greenMid:"#4A8C4A", greenLight:"#C8E6C9",
  greenPale:"#E8F5E9", greenTonal:"#D4EDDA",
  text:"#1B2E1B", textMid:"#4A6741", textLight:"#7A9A7A",
  border:"#C8DFC8", shadow:"rgba(45,106,45,0.12)",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');
  @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
  .ap{font-family:'DM Sans',sans-serif;color:${G.text};animation:fadeUp 0.4s ease both;}
  .ap-title{font-family:'DM Serif Display',serif;font-size:1.5rem;color:${G.text};margin-bottom:0.3rem;}
  .ap-sub{font-size:0.82rem;color:${G.textLight};margin-bottom:1.5rem;}
  .ap-tabs{display:flex;gap:0.5rem;background:${G.bg2};border-radius:100px;padding:0.3rem;width:fit-content;margin-bottom:1.5rem;}
  .ap-tab{background:transparent;border:none;color:${G.textMid};padding:0.55rem 1.3rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.88rem;font-weight:500;cursor:pointer;transition:all 0.2s;}
  .ap-tab.active{background:${G.white};color:${G.green};font-weight:600;box-shadow:0 2px 8px ${G.shadow};}
  .ap-card{background:${G.white};border-radius:20px;padding:2rem;box-shadow:0 4px 20px ${G.shadow};margin-bottom:1.2rem;}
  .ap-card-title{font-family:'DM Serif Display',serif;font-size:1.05rem;color:${G.text};margin-bottom:0.3rem;}
  .ap-card-sub{font-size:0.78rem;color:${G.textLight};margin-bottom:1.2rem;}
  .sub-tabs{display:flex;gap:0.4rem;margin-bottom:1.2rem;}
  .sub-tab{background:${G.bg};border:1.5px solid ${G.border};color:${G.textMid};padding:0.45rem 1rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.8rem;font-weight:500;cursor:pointer;transition:all 0.2s;}
  .sub-tab.active{background:${G.greenTonal};border-color:${G.greenLight};color:${G.green};font-weight:600;}
  .field{display:flex;flex-direction:column;gap:0.4rem;margin-bottom:1rem;}
  .lbl{font-size:0.72rem;font-weight:600;color:${G.textMid};}
  .inp{background:${G.bg};border:1.5px solid ${G.border};color:${G.text};padding:0.8rem 1rem;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:0.88rem;outline:none;transition:all 0.2s;width:100%;}
  .inp:focus{border-color:${G.green};background:${G.white};box-shadow:0 0 0 3px ${G.greenPale};}
  .inp::placeholder{color:${G.textLight};}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:1rem;}
  .upload-area{border:2px dashed ${G.border};border-radius:16px;padding:2.5rem;text-align:center;cursor:pointer;transition:all 0.2s;background:${G.bg};margin-bottom:1rem;}
  .upload-area:hover{border-color:${G.green};background:${G.greenPale};}
  .btn-add{background:${G.green};color:#fff;border:none;padding:0.8rem 1.8rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.88rem;font-weight:600;cursor:pointer;transition:all 0.25s;box-shadow:0 4px 14px ${G.shadow};}
  .btn-add:hover{background:${G.greenMid};transform:translateY(-1px);}
  .btn-add:disabled{opacity:0.6;cursor:not-allowed;transform:none;}
  .toast{border-radius:12px;padding:0.8rem 1rem;font-size:0.82rem;margin-bottom:1rem;}
  .toast.success{background:${G.greenPale};border:1.5px solid ${G.greenLight};color:${G.green};}
  .toast.error{background:#FEF2F2;border:1.5px solid #FCA5A5;color:#DC2626;}
  .corpus-item{display:flex;align-items:center;gap:1rem;padding:0.9rem 0;border-bottom:1px solid ${G.border};}
  .corpus-item:last-child{border-bottom:none;}
  .corpus-title{font-weight:600;font-size:0.88rem;color:${G.text};}
  .corpus-meta{display:flex;gap:0.5rem;margin-top:0.2rem;flex-wrap:wrap;}
  .corpus-tag{background:${G.bg2};color:${G.textLight};font-size:0.65rem;padding:0.15rem 0.5rem;border-radius:100px;font-weight:500;}
  .del-btn{background:${G.bg};border:1.5px solid ${G.border};color:${G.textLight};padding:0.35rem 0.7rem;border-radius:8px;cursor:pointer;transition:all 0.2s;flex-shrink:0;font-size:0.85rem;}
  .del-btn:hover{border-color:#FCA5A5;color:#DC2626;background:#FEF2F2;}
  .empty{text-align:center;padding:3rem;color:${G.textLight};font-size:0.88rem;}
  table{width:100%;border-collapse:collapse;}
  th{font-size:0.68rem;font-weight:700;color:${G.textLight};letter-spacing:1px;padding:0.8rem 1rem;text-align:left;border-bottom:1px solid ${G.border};background:${G.bg};}
  td{padding:0.85rem 1rem;border-bottom:1px solid ${G.border};font-size:0.88rem;}
  tr:last-child td{border-bottom:none;}
  tr:hover td{background:${G.greenPale};}
  .role-sel{background:${G.bg};border:1.5px solid ${G.border};color:${G.text};padding:0.35rem 0.7rem;border-radius:8px;font-family:'DM Sans',sans-serif;font-size:0.82rem;cursor:pointer;outline:none;}
  .role-sel:focus{border-color:${G.green};}
  .role-badge{font-size:0.68rem;font-weight:600;padding:0.2rem 0.6rem;border-radius:100px;}
`;

const roleBadgeStyle = {
  admin:{background:"#FEE2E2",color:"#DC2626"},
  reviewer:{background:"#EDE9FE",color:"#7C3AED"},
  editor:{background:G.greenTonal,color:G.green},
  client:{background:"#DBEAFE",color:"#2563EB"},
};

export default function AdminPanel({ auth }) {
  const [tab, setTab] = useState("corpus");
  const [corpusTab, setCorpusTab] = useState("file");
  const [corpus, setCorpus] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({text:"",type:""});
  const [fetchErr, setFetchErr] = useState("");
  const [form, setForm] = useState({title:"",content:"",category:"",source:""});
  const [fileForm, setFileForm] = useState({file:null,category:"",source:""});

  useEffect(() => {
    setFetchErr("");
    if (tab==="corpus") api.listCorpus(auth.token).then(d=>setCorpus(Array.isArray(d)?d:[])).catch(()=>setFetchErr("Failed to load corpus"));
    if (tab==="users") api.listUsers(auth.token).then(d=>setUsers(Array.isArray(d)?d:[])).catch(()=>setFetchErr("Failed to load users"));
  }, [tab]);

  const notify = (text, type="success") => { setMsg({text,type}); setTimeout(()=>setMsg({text:"",type:""}),3500); };

  const handleAddCorpus = async () => {
    if (!form.title||!form.content) { notify("Title and content required","error"); return; }
    setLoading(true);
    try {
      await api.addCorpus(form.title,form.content,form.category,form.source,auth.token);
      notify("Document added to corpus successfully!");
      setForm({title:"",content:"",category:"",source:""});
      api.listCorpus(auth.token).then(d=>setCorpus(Array.isArray(d)?d:[]));
    } catch { notify("Failed to add document","error"); }
    setLoading(false);
  };

  const handleFileUpload = async () => {
    if (!fileForm.file) { notify("Please select a file","error"); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file",fileForm.file);
      if (fileForm.category) fd.append("category",fileForm.category);
      if (fileForm.source) fd.append("source",fileForm.source);
      const res = await fetch(`${BASE}/admin/corpus/upload`,{method:"POST",headers:{Authorization:`Bearer ${auth.token}`},body:fd});
      const data = await res.json();
      if (data.message) { notify(data.message); setFileForm({file:null,category:"",source:""}); api.listCorpus(auth.token).then(d=>setCorpus(Array.isArray(d)?d:[])); }
      else notify(data.detail||"Upload failed","error");
    } catch { notify("Upload failed","error"); }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this document from corpus?")) return;
    try { await api.deleteCorpus(id,auth.token); setCorpus(corpus.filter(c=>c.id!==id)); notify("Document removed"); }
    catch { notify("Delete failed","error"); }
  };

  const handleRoleChange = async (userId, role) => {
    try { await api.changeRole(userId,role,auth.token); setUsers(users.map(u=>u.id===userId?{...u,role}:u)); notify("Role updated!"); }
    catch { notify("Failed to update role","error"); }
  };

  return (
    <>
      <style>{css}</style>
      <div className="ap">
        <div className="ap-title">Admin Panel</div>
        <div className="ap-sub">Manage corpus documents and user roles</div>
        <div className="ap-tabs">
          <button className={`ap-tab ${tab==="corpus"?"active":""}`} onClick={()=>setTab("corpus")}>📚 Corpus Manager</button>
          <button className={`ap-tab ${tab==="users"?"active":""}`} onClick={()=>setTab("users")}>👥 Users</button>
        </div>
        {msg.text && <div className={`toast ${msg.type}`}>{msg.type==="success"?"✓":"⚠"} {msg.text}</div>}
        {fetchErr && <div className="toast error">⚠ {fetchErr}</div>}

        {tab==="corpus" && <>
          <div className="ap-card">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:"0.8rem",marginBottom:"0.2rem"}}>
              <div>
                <div className="ap-card-title">Add to Corpus</div>
                <div className="ap-card-sub">Reference documents used for plagiarism comparison</div>
              </div>
              <div className="sub-tabs">
                <button className={`sub-tab ${corpusTab==="file"?"active":""}`} onClick={()=>setCorpusTab("file")}>📁 Upload File</button>
                <button className={`sub-tab ${corpusTab==="paste"?"active":""}`} onClick={()=>setCorpusTab("paste")}>📋 Paste Text</button>
              </div>
            </div>
            {corpusTab==="file" && <>
              <input type="file" id="cf" accept=".pdf,.docx,.txt" style={{display:"none"}} onChange={e=>setFileForm({...fileForm,file:e.target.files[0]})}/>
              <label htmlFor="cf" className="upload-area" style={{display:"block"}}>
                {fileForm.file
                  ? <><div style={{fontSize:"1.8rem",marginBottom:"0.4rem"}}>✅</div><div style={{fontWeight:600,color:G.text}}>{fileForm.file.name}</div><div style={{fontSize:"0.72rem",color:G.textLight,marginTop:"0.2rem"}}>{(fileForm.file.size/1024).toFixed(1)} KB</div></>
                  : <><div style={{fontSize:"1.8rem",marginBottom:"0.4rem"}}>📂</div><div style={{fontWeight:500,color:G.text}}>Click to select PDF, DOCX or TXT</div><div style={{fontSize:"0.78rem",color:G.textLight,marginTop:"0.3rem"}}>Text extracted automatically</div></>}
              </label>
              <div className="grid2">
                <div className="field"><label className="lbl">CATEGORY</label><input className="inp" placeholder="e.g. Computer Science" value={fileForm.category} onChange={e=>setFileForm({...fileForm,category:e.target.value})}/></div>
                <div className="field"><label className="lbl">SOURCE</label><input className="inp" placeholder="e.g. IEEE, Wikipedia" value={fileForm.source} onChange={e=>setFileForm({...fileForm,source:e.target.value})}/></div>
              </div>
              <div style={{display:"flex",justifyContent:"flex-end"}}><button className="btn-add" onClick={handleFileUpload} disabled={loading}>{loading?"Uploading...":"⬆ Upload to Corpus"}</button></div>
            </>}
            {corpusTab==="paste" && <>
              <div className="grid2">
                <div className="field"><label className="lbl">TITLE *</label><input className="inp" placeholder="Document title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></div>
                <div className="field"><label className="lbl">CATEGORY</label><input className="inp" placeholder="e.g. Computer Science" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></div>
                <div className="field" style={{gridColumn:"1/-1"}}><label className="lbl">SOURCE</label><input className="inp" placeholder="Wikipedia, arXiv, IEEE..." value={form.source} onChange={e=>setForm({...form,source:e.target.value})}/></div>
              </div>
              <div className="field"><label className="lbl">CONTENT *</label><textarea className="inp" rows={6} style={{resize:"vertical"}} placeholder="Paste document content here..." value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/></div>
              <div style={{display:"flex",justifyContent:"flex-end"}}><button className="btn-add" onClick={handleAddCorpus} disabled={loading}>{loading?"Adding...":"➕ Add to Corpus"}</button></div>
            </>}
          </div>
          <div className="ap-card">
            <div className="ap-card-title">Reference Corpus <span style={{fontWeight:300,fontSize:'0.85rem',color:G.textLight}}>({corpus.length} documents)</span></div>
            {corpus.length===0 ? <div className="empty">No corpus documents yet. Add documents above.</div>
            : corpus.map(doc=>(
              <div className="corpus-item" key={doc.id}>
                <span style={{fontSize:"1.1rem"}}>📄</span>
                <div style={{flex:1,minWidth:0}}>
                  <div className="corpus-title" style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{doc.title}</div>
                  <div className="corpus-meta">
                    {doc.category&&<span className="corpus-tag">{doc.category}</span>}
                    <span className="corpus-tag">{doc.word_count||0} words</span>
                    {doc.source&&<span className="corpus-tag">{doc.source}</span>}
                  </div>
                </div>
                <button className="del-btn" onClick={()=>handleDelete(doc.id)}>🗑</button>
              </div>
            ))}
          </div>
        </>}

        {tab==="users" && (
          <div className="ap-card">
            <div className="ap-card-title">Manage Users</div>
            {users.length===0 ? <div className="empty">Loading users...</div>
            : <div style={{overflowX:"auto"}}>
                <table>
                  <thead><tr>{["Name","Email","Current Role","Change Role"].map(h=><th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {users.map(u=>(
                      <tr key={u.id}>
                        <td style={{fontWeight:600,color:G.text}}>{u.full_name||u.username}</td>
                        <td style={{color:G.textLight,fontSize:'0.82rem'}}>{u.email}</td>
                        <td><span className="role-badge" style={roleBadgeStyle[u.role]||{background:G.bg2,color:G.textMid}}>{u.role}</span></td>
                        <td>
                          <select className="role-sel" value={u.role} onChange={e=>handleRoleChange(u.id,e.target.value)}>
                            {["admin","reviewer","editor","client"].map(r=><option key={r} value={r}>{r}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>}
          </div>
        )}
      </div>
    </>
  );
}
