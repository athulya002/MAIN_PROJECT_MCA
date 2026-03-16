import { useState } from "react";
import Submit from "./Submit";
import AdminPanel from "./AdminPanel";
import ReviewerPanel from "./ReviewerPanel";

export default function Dashboard({ auth, onLogout }) {
  const [tab, setTab] = useState("submit");

  const tabs = [
    { id:"submit", icon:"⚡", label:"Check Document" },
    ...(["admin","reviewer","editor"].includes(auth.role) ? [{ id:"review", icon:"🔍", label:"Review Submissions" }] : []),
    ...(["admin","editor"].includes(auth.role) ? [{ id:"admin", icon:"⚙", label:"Admin Panel" }] : []),
  ];

  const roleColors = { admin:"#f87171", reviewer:"#a78bfa", editor:"#f87171", client:"#06b6d4" };
  const rc = roleColors[auth.role]||"#4a6080";

  return (
    <div style={s.root}>
      <style>{css}</style>
      <aside style={s.sidebar}>
        <div style={s.sideTop}>
          <div style={s.brand}>
            <div style={s.brandIcon}>P</div>
            <div><div style={s.brandName}>Plagora</div><div style={s.brandSub}>Detection System</div></div>
          </div>
        </div>
        <div style={s.sideNav}>
          <div style={s.navLabel}>Navigation</div>
          {tabs.map(t=>(
            <div key={t.id} className={`t-nav ${tab===t.id?"t-nav-active":""}`}
              style={{...s.navItem,...(tab===t.id?s.navActive:{})}} onClick={()=>setTab(t.id)}>
              <span style={s.navIcon}>{t.icon}</span>{t.label}
            </div>
          ))}
        </div>
        <div style={s.sideBottom}>
          <div style={s.userCard}>
            <div style={{...s.avatar,background:`linear-gradient(135deg,${rc},${rc}88)`}}>
              {(auth.username||"U")[0].toUpperCase()}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={s.userName}>{auth.username||"User"}</div>
              <div style={{...s.userRole,color:rc}}>{auth.role}</div>
            </div>
          </div>
          <div className="t-logout" style={s.logout} onClick={onLogout}>⎋ Sign Out</div>
        </div>
      </aside>
      <main style={s.main}>
        <div style={s.mainInner}>
          {tab==="submit" && <Submit auth={auth} />}
          {tab==="review" && <ReviewerPanel auth={auth} />}
          {tab==="admin"  && <AdminPanel auth={auth} />}
        </div>
      </main>
    </div>
  );
}

const css = `
  .t-nav:hover{background:#1a2744!important;color:#e2e8f0!important;}
  .t-nav-active{background:rgba(6,182,212,0.1)!important;color:#06b6d4!important;font-weight:600!important;}
  .t-logout:hover{color:#f87171!important;background:rgba(248,113,113,0.08)!important;}
`;
const s = {
  root:{display:"flex",width:"100vw",height:"100vh",fontFamily:"'Plus Jakarta Sans',sans-serif",background:"#0a0f1a",overflow:"visible"},
  sidebar:{width:240,background:"#0d1520",borderRight:"1px solid #1a2744",display:"flex",flexDirection:"column",flexShrink:0},
  sideTop:{padding:"1.2rem 1rem",borderBottom:"1px solid #1a2744"},
  brand:{display:"flex",alignItems:"center",gap:"0.7rem"},
  brandIcon:{width:34,height:34,borderRadius:8,background:"linear-gradient(135deg,#06b6d4,#0d9488)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:"0.9rem",flexShrink:0,boxShadow:"0 0 12px rgba(6,182,212,0.25)"},
  brandName:{fontFamily:"'Syne',sans-serif",fontSize:"1rem",fontWeight:800,color:"#e2e8f0"},
  brandSub:{fontSize:"0.62rem",color:"#4a6080",marginTop:"0.05rem"},
  sideNav:{flex:1,padding:"1rem"},
  navLabel:{fontSize:"0.62rem",fontWeight:600,color:"#4a6080",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:"0.5rem",paddingLeft:"0.5rem"},
  navItem:{display:"flex",alignItems:"center",gap:"0.7rem",padding:"0.6rem 0.8rem",borderRadius:8,cursor:"pointer",color:"#4a6080",fontSize:"0.86rem",fontWeight:500,marginBottom:"0.2rem",transition:"all 0.15s"},
  navActive:{background:"rgba(6,182,212,0.1)",color:"#06b6d4",fontWeight:600},
  navIcon:{fontSize:"0.9rem",width:18,textAlign:"center"},
  sideBottom:{padding:"0.8rem",borderTop:"1px solid #1a2744"},
  userCard:{display:"flex",alignItems:"center",gap:"0.7rem",padding:"0.7rem 0.5rem",marginBottom:"0.4rem"},
  avatar:{width:32,height:32,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:"0.82rem",flexShrink:0},
  userName:{color:"#e2e8f0",fontSize:"0.83rem",fontWeight:600,overflow:"visible",textOverflow:"ellipsis",whiteSpace:"nowrap"},
  userRole:{fontSize:"0.7rem",fontWeight:500,marginTop:"0.1rem",textTransform:"capitalize"},
  logout:{display:"flex",alignItems:"center",gap:"0.5rem",padding:"0.55rem 0.8rem",borderRadius:8,cursor:"pointer",color:"#4a6080",fontSize:"0.83rem",fontWeight:500,transition:"all 0.15s"},
  main:{flex:1,overflowY:"auto",background:"#0a0f1a"},
  mainInner:{padding:"2rem",maxWidth:960,margin:"0 auto"},
};
