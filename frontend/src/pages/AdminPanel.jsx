import { useState, useEffect } from "react";
import { api } from "../api/client";

const BASE = "http://localhost:8000";

export default function AdminPanel({ auth }) {
  const [tab, setTab] = useState("corpus");
  const [users, setUsers] = useState([]);
  const [corpus, setCorpus] = useState([]);
  const [corpusTab, setCorpusTab] = useState("file");
  const [form, setForm] = useState({ title:"", content:"", category:"", source:"" });
  const [fileForm, setFileForm] = useState({ file:null, category:"", source:"" });
  const [msg, setMsg] = useState({ text:"", type:"" });
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    setFetchError("");
    if (tab==="users") {
      api.listUsers(auth.token)
        .then(d => setUsers(Array.isArray(d) ? d : []))
        .catch(() => setFetchError("Failed to load users"));
    }
    if (tab==="corpus") {
      api.listCorpus(auth.token)
        .then(d => setCorpus(Array.isArray(d) ? d : []))
        .catch(() => setFetchError("Failed to load corpus"));
    }
  }, [tab]);

  const notify = (text, type="success") => {
    setMsg({text, type});
    setTimeout(() => setMsg({text:"",type:""}), 3500);
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.changeRole(userId, role, auth.token);
      setUsers(users.map(u => u.id===userId ? {...u, role} : u));
      notify("Role updated!");
    } catch { notify("Failed to update role","error"); }
  };

  const handleAddCorpus = async () => {
    if (!form.title||!form.content) { notify("Title and content required","error"); return; }
    setLoading(true);
    try {
      await api.addCorpus(form.title, form.content, form.category, form.source, auth.token);
      notify("Document added to corpus!");
      setForm({title:"",content:"",category:"",source:""});
      api.listCorpus(auth.token).then(d => setCorpus(Array.isArray(d)?d:[]));
    } catch { notify("Failed to add document","error"); }
    setLoading(false);
  };

  const handleFileUpload = async () => {
    if (!fileForm.file) { notify("Please select a file","error"); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", fileForm.file);
      if (fileForm.category) fd.append("category", fileForm.category);
      if (fileForm.source) fd.append("source", fileForm.source);
      const res = await fetch(`${BASE}/admin/corpus/upload`,{
        method:"POST",
        headers:{Authorization:`Bearer ${auth.token}`},
        body: fd
      });
      const data = await res.json();
      if (data.message) {
        notify(data.message);
        setFileForm({file:null,category:"",source:""});
        api.listCorpus(auth.token).then(d => setCorpus(Array.isArray(d)?d:[]));
      } else {
        notify(data.detail||"Upload failed","error");
      }
    } catch { notify("Upload failed","error"); }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this document from corpus?")) return;
    try {
      await api.deleteCorpus(id, auth.token);
      setCorpus(corpus.filter(c=>c.id!==id));
      notify("Document removed");
    } catch { notify("Delete failed","error"); }
  };

  const roleColors = {admin:"#f87171",reviewer:"#a78bfa",editor:"#f87171",client:"#06b6d4"};

  return (
    <div style={{fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
      <style>{css}</style>

      {/* Header */}
      <div style={{marginBottom:"1.5rem"}}>
        <h1 style={s.heading}>Admin Panel</h1>
        <p style={s.sub}>Manage corpus documents and user roles</p>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:"0.5rem",marginBottom:"1.2rem"}}>
        {[{id:"corpus",icon:"📚",label:"Corpus Manager"},{id:"users",icon:"👥",label:"Users"}].map(t=>(
          <button key={t.id}
            style={{...s.tab,...(tab===t.id?s.tabActive:{})}}
            onClick={()=>setTab(t.id)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Toast */}
      {msg.text && (
        <div style={{...s.toast,
          background:msg.type==="error"?"rgba(248,113,113,0.1)":"rgba(45,212,191,0.1)",
          borderColor:msg.type==="error"?"rgba(248,113,113,0.3)":"rgba(45,212,191,0.3)",
          color:msg.type==="error"?"#f87171":"#2dd4bf"}}>
          {msg.text}
        </div>
      )}
      {fetchError && (
        <div style={{...s.toast,background:"rgba(248,113,113,0.1)",borderColor:"rgba(248,113,113,0.3)",color:"#f87171"}}>
          {fetchError}
        </div>
      )}

      {/* ===== CORPUS TAB ===== */}
      {tab==="corpus" && (
        <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>

          {/* Add to Corpus */}
          <div style={s.card}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"0.8rem",marginBottom:"0.5rem"}}>
              <div>
                <h3 style={s.cardTitle}>Add to Corpus</h3>
                <p style={s.cardSub}>Reference documents used for plagiarism comparison</p>
              </div>
              <div style={{display:"flex",gap:"0.4rem"}}>
                {[{id:"file",label:"📁 Upload File"},{id:"paste",label:"📋 Paste Text"}].map(t=>(
                  <button key={t.id}
                    style={{...s.subTab,...(corpusTab===t.id?s.subTabActive:{})}}
                    onClick={()=>setCorpusTab(t.id)}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload File tab */}
            {corpusTab==="file" && (
              <div style={{display:"flex",flexDirection:"column",gap:"0.8rem"}}>
                <input type="file" accept=".pdf,.docx,.txt" id="cf"
                  onChange={e=>setFileForm({...fileForm,file:e.target.files[0]})}
                  style={{display:"none"}} />
                <label htmlFor="cf" className="t-upload" style={s.uploadLbl}>
                  {fileForm.file
                    ? <><span style={{fontSize:"1.4rem"}}>✅</span>
                        <div>
                          <div style={{color:"#e2e8f0",fontWeight:600}}>{fileForm.file.name}</div>
                          <div style={{color:"#4a6080",fontSize:"0.78rem"}}>{(fileForm.file.size/1024).toFixed(1)} KB</div>
                        </div></>
                    : <><span style={{fontSize:"1.5rem"}}>📂</span>
                        <div>
                          <div style={{color:"#e2e8f0",fontWeight:500}}>Click to select PDF, DOCX or TXT</div>
                          <div style={{color:"#4a6080",fontSize:"0.78rem",marginTop:"0.15rem"}}>Text extracted automatically</div>
                        </div></>
                  }
                </label>
                <div style={s.grid2}>
                  <div style={s.field}>
                    <label style={s.lbl}>Category</label>
                    <input className="t-inp" style={s.inp} placeholder="e.g. Computer Science"
                      value={fileForm.category} onChange={e=>setFileForm({...fileForm,category:e.target.value})} />
                  </div>
                  <div style={s.field}>
                    <label style={s.lbl}>Source</label>
                    <input className="t-inp" style={s.inp} placeholder="e.g. IEEE, Wikipedia"
                      value={fileForm.source} onChange={e=>setFileForm({...fileForm,source:e.target.value})} />
                  </div>
                </div>
                <div style={{display:"flex",justifyContent:"flex-end"}}>
                  <button className="t-btn" style={{...s.btn,opacity:loading?0.75:1}}
                    onClick={handleFileUpload} disabled={loading}>
                    {loading?"Uploading…":"⬆ Upload to Corpus"}
                  </button>
                </div>
              </div>
            )}

            {/* Paste Text tab */}
            {corpusTab==="paste" && (
              <div style={{display:"flex",flexDirection:"column",gap:"0.8rem"}}>
                <div style={s.grid2}>
                  <div style={s.field}>
                    <label style={s.lbl}>Title *</label>
                    <input className="t-inp" style={s.inp} placeholder="Document title"
                      value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
                  </div>
                  <div style={s.field}>
                    <label style={s.lbl}>Category</label>
                    <input className="t-inp" style={s.inp} placeholder="e.g. Computer Science"
                      value={form.category} onChange={e=>setForm({...form,category:e.target.value})} />
                  </div>
                  <div style={{...s.field,gridColumn:"1/-1"}}>
                    <label style={s.lbl}>Source</label>
                    <input className="t-inp" style={s.inp} placeholder="Wikipedia, arXiv, IEEE…"
                      value={form.source} onChange={e=>setForm({...form,source:e.target.value})} />
                  </div>
                </div>
                <div style={s.field}>
                  <label style={s.lbl}>Content *</label>
                  <textarea className="t-inp" style={{...s.inp,resize:"vertical"}} rows={6}
                    placeholder="Paste document content here…"
                    value={form.content} onChange={e=>setForm({...form,content:e.target.value})} />
                </div>
                <div style={{display:"flex",justifyContent:"flex-end"}}>
                  <button className="t-btn" style={{...s.btn,opacity:loading?0.75:1}}
                    onClick={handleAddCorpus} disabled={loading}>
                    {loading?"Adding…":"➕ Add to Corpus"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Corpus List */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>
              Reference Corpus
              <span style={{color:"#4a6080",fontWeight:400,fontSize:"0.85rem",marginLeft:"0.5rem"}}>({corpus.length} documents)</span>
            </h3>
            {corpus.length===0
              ? <div style={{color:"#4a6080",fontSize:"0.85rem",textAlign:"center",padding:"2rem 0"}}>
                  No corpus documents yet. Add documents above to improve detection accuracy.
                </div>
              : corpus.map((doc,i)=>(
                <div key={doc.id} style={{display:"flex",alignItems:"center",gap:"0.8rem",padding:"0.85rem 0",
                  ...(i>0?{borderTop:"1px solid #1a2744"}:{})}}>
                  <span style={{fontSize:"1.2rem"}}>📄</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{color:"#e2e8f0",fontWeight:600,fontSize:"0.88rem",
                      overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{doc.title}</div>
                    <div style={{display:"flex",gap:"0.5rem",marginTop:"0.25rem",flexWrap:"wrap",alignItems:"center"}}>
                      {doc.category&&<span style={{background:"#111827",border:"1px solid #1a2744",
                        borderRadius:4,padding:"0.1rem 0.5rem",fontSize:"0.68rem",color:"#4a6080"}}>{doc.category}</span>}
                      <span style={{color:"#4a6080",fontSize:"0.72rem"}}>{doc.word_count||0} words</span>
                      {doc.source&&<span style={{color:"#4a6080",fontSize:"0.72rem"}}>· {doc.source}</span>}
                    </div>
                  </div>
                  <button className="t-del" style={s.delBtn} onClick={()=>handleDelete(doc.id)}>🗑</button>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* ===== USERS TAB ===== */}
      {tab==="users" && (
        <div style={s.card}>
          <h3 style={{...s.cardTitle,marginBottom:"1rem"}}>Manage Users</h3>
          {users.length===0
            ? <div style={{color:"#4a6080",fontSize:"0.85rem",textAlign:"center",padding:"2rem"}}>Loading users…</div>
            : <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",minWidth:500}}>
                  <thead>
                    <tr>{["Name","Email","Role","Change Role"].map(h=>(
                      <th key={h} style={s.th}>{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody>
                    {users.map(u=>(
                      <tr key={u.id} style={{borderBottom:"1px solid #1a2744"}}>
                        <td style={s.td}>
                          <span style={{color:"#e2e8f0",fontWeight:600}}>{u.full_name||u.username}</span>
                        </td>
                        <td style={{...s.td,color:"#4a6080",fontSize:"0.82rem"}}>{u.email}</td>
                        <td style={s.td}>
                          <span style={{borderRadius:6,padding:"0.2rem 0.6rem",fontSize:"0.72rem",fontWeight:700,
                            background:(roleColors[u.role]||"#4a6080")+"18",
                            color:roleColors[u.role]||"#4a6080",
                            border:`1px solid ${(roleColors[u.role]||"#4a6080")}30`}}>
                            {u.role}
                          </span>
                        </td>
                        <td style={s.td}>
                          <select value={u.role}
                            onChange={e=>handleRoleChange(u.id,e.target.value)}
                            style={s.sel}>
                            {["admin","reviewer","editor","client"].map(r=>(
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          }
        </div>
      )}
    </div>
  );
}

const css = `
  .t-inp:focus{outline:none;border-color:#06b6d4!important;box-shadow:0 0 0 3px rgba(6,182,212,0.1)!important;}
  .t-btn:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(6,182,212,0.3)!important;}
  .t-upload:hover{border-color:#06b6d4!important;background:rgba(6,182,212,0.03)!important;}
  .t-del:hover{background:rgba(248,113,113,0.1)!important;color:#f87171!important;border-color:rgba(248,113,113,0.3)!important;}
`;
const s = {
  heading:{fontFamily:"'Syne',sans-serif",fontSize:"1.8rem",fontWeight:800,color:"#e2e8f0",marginBottom:"0.3rem"},
  sub:{color:"#4a6080",fontSize:"0.83rem"},
  tab:{padding:"0.5rem 1.1rem",borderRadius:8,border:"1px solid #1a2744",background:"transparent",
    cursor:"pointer",fontSize:"0.83rem",fontWeight:500,color:"#4a6080",transition:"all 0.15s",
    fontFamily:"'Plus Jakarta Sans',sans-serif"},
  tabActive:{border:"1px solid #06b6d4",background:"rgba(6,182,212,0.08)",color:"#06b6d4"},
  toast:{border:"1px solid",borderRadius:8,padding:"0.65rem 1rem",fontSize:"0.83rem",marginBottom:"1rem"},
  card:{background:"#0d1520",border:"1px solid #1a2744",borderRadius:12,padding:"1.5rem",
    display:"flex",flexDirection:"column",gap:"0.8rem"},
  cardTitle:{fontFamily:"'Syne',sans-serif",fontSize:"1.1rem",fontWeight:700,color:"#e2e8f0"},
  cardSub:{color:"#4a6080",fontSize:"0.78rem",marginTop:"0.1rem"},
  subTab:{padding:"0.4rem 0.9rem",borderRadius:6,border:"1px solid #1a2744",background:"transparent",
    cursor:"pointer",fontSize:"0.78rem",color:"#4a6080",transition:"all 0.15s",
    fontFamily:"'Plus Jakarta Sans',sans-serif"},
  subTabActive:{border:"1px solid #06b6d4",background:"rgba(6,182,212,0.08)",color:"#06b6d4"},
  uploadLbl:{display:"flex",alignItems:"center",gap:"1rem",border:"2px dashed #1a2744",
    borderRadius:8,padding:"1.5rem",cursor:"pointer",transition:"all 0.2s",background:"#060d18"},
  grid2:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.8rem"},
  field:{display:"flex",flexDirection:"column",gap:"0.4rem"},
  lbl:{color:"#4a6080",fontSize:"0.7rem",fontWeight:600,letterSpacing:"0.06em",textTransform:"uppercase"},
  inp:{background:"#060d18",border:"1px solid #1a2744",borderRadius:8,padding:"0.7rem 0.9rem",
    fontSize:"0.88rem",color:"#e2e8f0",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all 0.2s"},
  btn:{background:"linear-gradient(135deg,#06b6d4,#0d9488)",color:"#fff",border:"none",borderRadius:8,
    padding:"0.7rem 1.5rem",cursor:"pointer",fontWeight:600,fontSize:"0.88rem",transition:"all 0.2s",
    fontFamily:"'Plus Jakarta Sans',sans-serif",boxShadow:"0 4px 14px rgba(6,182,212,0.18)"},
  delBtn:{background:"transparent",border:"1px solid #1a2744",borderRadius:6,padding:"0.35rem 0.6rem",
    cursor:"pointer",color:"#4a6080",transition:"all 0.2s",fontFamily:"'Plus Jakarta Sans',sans-serif",flexShrink:0},
  th:{padding:"0.65rem 0.8rem",textAlign:"left",fontSize:"0.68rem",textTransform:"uppercase",
    letterSpacing:"0.07em",color:"#4a6080",borderBottom:"1px solid #1a2744"},
  td:{padding:"0.8rem",fontSize:"0.85rem",color:"#94a3b8"},
  sel:{background:"#060d18",border:"1px solid #1a2744",borderRadius:6,padding:"0.3rem 0.6rem",
    fontSize:"0.82rem",color:"#e2e8f0",cursor:"pointer",fontFamily:"'Plus Jakarta Sans',sans-serif"},
};
