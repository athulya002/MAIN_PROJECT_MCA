import { useState } from "react";

const G = {
  bg:"#F5F7F2", bg2:"#EEF2E8", white:"#FFFFFF",
  green:"#2D6A2D", greenMid:"#4A8C4A", greenLight:"#C8E6C9",
  greenPale:"#E8F5E9", greenTonal:"#D4EDDA",
  text:"#1B2E1B", textMid:"#4A6741", textLight:"#7A9A7A",
  border:"#C8DFC8", shadow:"rgba(45,106,45,0.12)",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;}
  html{scroll-behavior:smooth;}
  body{background:${G.bg};color:${G.text};font-family:'DM Sans',sans-serif;overflow-x:hidden;}
  ::-webkit-scrollbar{width:6px;}
  ::-webkit-scrollbar-track{background:${G.bg};}
  ::-webkit-scrollbar-thumb{background:${G.greenLight};border-radius:3px;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:translateY(0);}}
  @keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-8px);}}

  .nav{position:fixed;top:0;left:0;right:0;z-index:100;background:rgba(255,255,255,0.92);backdrop-filter:blur(20px);border-bottom:1px solid ${G.border};padding:0 2rem;height:64px;display:flex;align-items:center;justify-content:space-between;}
  .nav-logo{font-family:'DM Serif Display',serif;font-size:1.5rem;color:${G.green};}
  .nav-logo em{color:${G.greenMid};font-style:italic;}
  .nav-links{display:flex;gap:1.5rem;align-items:center;}
  .nav-link{color:${G.textMid};font-size:0.9rem;font-weight:500;cursor:pointer;transition:color 0.2s;}
  .nav-link:hover{color:${G.green};}
  .nav-btn-out{background:transparent;border:1.5px solid ${G.green};color:${G.green};padding:0.5rem 1.4rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.88rem;font-weight:600;cursor:pointer;transition:all 0.2s;}
  .nav-btn-out:hover{background:${G.greenPale};}
  .nav-btn-fill{background:${G.green};border:none;color:#fff;padding:0.5rem 1.4rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.88rem;font-weight:600;cursor:pointer;transition:all 0.2s;box-shadow:0 2px 8px ${G.shadow};}
  .nav-btn-fill:hover{background:${G.greenMid};}

  .hero{min-height:100vh;display:flex;align-items:center;padding:6rem 2rem 4rem;background:linear-gradient(135deg,${G.white} 0%,${G.greenPale} 60%,${G.bg2} 100%);position:relative;overflow:hidden;}
  .hero-blob{position:absolute;border-radius:50%;filter:blur(70px);pointer-events:none;}
  .hero-inner{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center;position:relative;}
  .hero-chip{display:inline-flex;align-items:center;gap:0.5rem;background:${G.greenTonal};color:${G.green};padding:0.4rem 1rem;border-radius:100px;font-size:0.78rem;font-weight:600;margin-bottom:1.5rem;animation:fadeUp 0.5s ease both;}
  .hero-dot{width:6px;height:6px;background:${G.green};border-radius:50%;}
  .hero-title{font-family:'DM Serif Display',serif;font-size:clamp(2.5rem,5vw,4rem);color:${G.text};line-height:1.1;margin-bottom:1.2rem;animation:fadeUp 0.7s ease both;}
  .hero-title em{color:${G.green};font-style:italic;}
  .hero-desc{color:${G.textMid};font-size:1.05rem;line-height:1.8;margin-bottom:2rem;animation:fadeUp 0.9s ease both;font-weight:300;}
  .hero-btns{display:flex;gap:0.8rem;flex-wrap:wrap;animation:fadeUp 1.1s ease both;}
  .btn-fill{background:${G.green};color:#fff;border:none;padding:0.9rem 2rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.95rem;font-weight:600;cursor:pointer;transition:all 0.25s;box-shadow:0 4px 16px ${G.shadow};}
  .btn-fill:hover{background:${G.greenMid};transform:translateY(-2px);}
  .btn-tonal{background:${G.greenTonal};color:${G.green};border:none;padding:0.9rem 2rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.95rem;font-weight:600;cursor:pointer;transition:all 0.25s;}
  .btn-tonal:hover{background:${G.greenLight};}

  .hero-card{background:${G.white};border-radius:24px;padding:2rem;box-shadow:0 20px 60px ${G.shadow};animation:fadeUp 0.8s ease both,float 4s ease-in-out 1s infinite;}
  .hc-title{font-family:'DM Serif Display',serif;font-size:1rem;color:${G.text};margin-bottom:1.2rem;}
  .algo-item{background:${G.bg};border-radius:12px;padding:1rem;margin-bottom:0.8rem;}
  .algo-item.best{background:${G.greenPale};border:1.5px solid ${G.greenLight};}
  .algo-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;}
  .algo-nm{font-size:0.82rem;font-weight:600;color:${G.text};}
  .algo-pc{font-size:0.82rem;font-weight:700;color:${G.green};}
  .best-chip{background:${G.green};color:#fff;font-size:0.58rem;font-weight:700;padding:0.12rem 0.5rem;border-radius:100px;margin-left:0.4rem;}
  .bar-bg{height:6px;background:${G.greenLight};border-radius:3px;overflow:hidden;}
  .bar-fill{height:100%;background:${G.green};border-radius:3px;}
  .verdict{margin-top:0.5rem;background:${G.green};color:#fff;border-radius:12px;padding:0.9rem 1rem;display:flex;justify-content:space-between;align-items:center;}
  .verdict-lbl{font-size:0.78rem;opacity:0.85;}
  .verdict-sc{font-family:'DM Serif Display',serif;font-size:1.3rem;}

  .stats-bar{background:${G.green};padding:3rem 2rem;}
  .stats-inner{max-width:900px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);gap:2rem;text-align:center;}
  .stat-n{font-family:'DM Serif Display',serif;font-size:2.5rem;color:#fff;}
  .stat-l{color:rgba(255,255,255,0.7);font-size:0.82rem;font-weight:500;}

  .sec{padding:5rem 2rem;}
  .sec-in{max-width:1100px;margin:0 auto;}
  .chip{display:inline-block;background:${G.greenTonal};color:${G.green};font-size:0.72rem;font-weight:700;padding:0.3rem 1rem;border-radius:100px;margin-bottom:1rem;letter-spacing:1px;}
  .sec-title{font-family:'DM Serif Display',serif;font-size:clamp(1.8rem,4vw,2.8rem);color:${G.text};margin-bottom:0.8rem;}
  .sec-desc{color:${G.textMid};font-size:1rem;line-height:1.7;max-width:520px;font-weight:300;}

  .feat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:1.5rem;margin-top:3rem;}
  .feat-card{background:${G.white};border-radius:20px;padding:2rem;box-shadow:0 4px 20px ${G.shadow};transition:all 0.3s;border:1px solid transparent;}
  .feat-card:hover{transform:translateY(-6px);box-shadow:0 16px 40px ${G.shadow};border-color:${G.greenLight};}
  .feat-icon{width:48px;height:48px;background:${G.greenPale};border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.3rem;margin-bottom:1.2rem;}
  .feat-title{font-family:'DM Serif Display',serif;font-size:1.1rem;color:${G.text};margin-bottom:0.5rem;}
  .feat-desc{color:${G.textMid};font-size:0.88rem;line-height:1.6;font-weight:300;}

  .steps-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1.5rem;margin-top:3rem;}
  .step-card{background:${G.bg};border-radius:20px;padding:2rem;}
  .step-n{font-family:'DM Serif Display',serif;font-size:3rem;color:${G.greenLight};line-height:1;margin-bottom:0.8rem;}
  .step-chip{display:inline-block;background:${G.greenTonal};color:${G.green};font-size:0.65rem;font-weight:700;padding:0.2rem 0.7rem;border-radius:100px;margin-bottom:0.6rem;}
  .step-title{font-size:1rem;font-weight:600;color:${G.text};margin-bottom:0.4rem;}
  .step-desc{color:${G.textLight};font-size:0.88rem;line-height:1.6;font-weight:300;}

  .about-grid{display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center;margin-top:3rem;}
  .about-card{background:${G.white};border-radius:24px;padding:2rem;box-shadow:0 8px 32px ${G.shadow};}
  .about-card-title{font-family:'DM Serif Display',serif;font-size:1rem;color:${G.green};margin-bottom:1rem;}
  .about-line{display:flex;gap:0.8rem;padding:0.6rem 0;border-bottom:1px solid ${G.bg2};align-items:center;}
  .about-line:last-child{border-bottom:none;}
  .about-dot{width:7px;height:7px;background:${G.green};border-radius:50%;flex-shrink:0;}

  .role-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem;margin-top:3rem;}
  .role-card{background:${G.white};border-radius:20px;padding:2rem;box-shadow:0 4px 20px ${G.shadow};transition:all 0.3s;}
  .role-card.feat{background:${G.green};color:#fff;}
  .role-card:hover{transform:translateY(-4px);box-shadow:0 12px 32px ${G.shadow};}
  .role-nm{font-size:0.7rem;font-weight:700;letter-spacing:2px;margin-bottom:0.4rem;}
  .role-title{font-family:'DM Serif Display',serif;font-size:1.4rem;margin-bottom:1rem;}
  .role-feats{list-style:none;display:flex;flex-direction:column;gap:0.4rem;margin-bottom:1.5rem;}
  .role-feat{font-size:0.88rem;display:flex;gap:0.5rem;align-items:flex-start;font-weight:300;}
  .role-feat::before{content:'✓';font-weight:700;flex-shrink:0;}
  .role-card:not(.feat) .role-nm{color:${G.textLight};}
  .role-card:not(.feat) .role-title{color:${G.text};}
  .role-card:not(.feat) .role-feat{color:${G.textMid};}
  .role-card:not(.feat) .role-feat::before{color:${G.green};}
  .role-card.feat .role-nm{color:rgba(255,255,255,0.7);}
  .role-card.feat .role-title,.role-card.feat .role-feat{color:#fff;}
  .role-card.feat .role-feat::before{color:${G.greenLight};}

  .cta-sec{background:linear-gradient(135deg,${G.green},${G.greenMid});padding:8rem 2rem;text-align:center;position:relative;overflow:hidden;}
  .cta-title{font-family:'DM Serif Display',serif;font-size:clamp(2rem,5vw,3.5rem);color:#fff;margin-bottom:1rem;position:relative;}
  .cta-sub{color:rgba(255,255,255,0.8);font-size:1rem;margin-bottom:2.5rem;position:relative;font-weight:300;}
  .cta-btns{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;position:relative;}
  .btn-white{background:#fff;color:${G.green};border:none;padding:1rem 2.5rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.95rem;font-weight:700;cursor:pointer;transition:all 0.25s;box-shadow:0 4px 20px rgba(0,0,0,0.15);}
  .btn-white:hover{transform:translateY(-2px);}
  .btn-wout{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,0.6);padding:1rem 2.5rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.95rem;font-weight:600;cursor:pointer;transition:all 0.25s;}
  .btn-wout:hover{background:rgba(255,255,255,0.1);}

  .footer{background:${G.text};padding:3rem 2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;}
  .footer-logo{font-family:'DM Serif Display',serif;font-size:1.3rem;color:#fff;}
  .footer-txt{color:rgba(255,255,255,0.45);font-size:0.78rem;}

  @media(max-width:768px){
    .hero-inner,.about-grid{grid-template-columns:1fr;}
    .hero-card{display:none;}
    .role-grid{grid-template-columns:1fr;}
    .stats-inner{grid-template-columns:repeat(2,1fr);}
  }
`;

export default function LandingPage({ onLogin, onRegister }) {
  return (
    <>
      <style>{css}</style>
      <nav className="nav">
        <div className="nav-logo">Plag<em>ora</em></div>
        <div className="nav-links">
          <span className="nav-link" onClick={()=>document.getElementById('features')?.scrollIntoView({behavior:'smooth'})}>Features</span>
          <span className="nav-link" onClick={()=>document.getElementById('how')?.scrollIntoView({behavior:'smooth'})}>How it works</span>
          <span className="nav-link" onClick={()=>document.getElementById('about')?.scrollIntoView({behavior:'smooth'})}>About</span>
          <button className="nav-btn-out" onClick={onLogin}>Sign In</button>
          <button className="nav-btn-fill" onClick={onRegister}>Get Started</button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-blob" style={{width:'500px',height:'500px',background:'rgba(200,230,200,0.5)',top:'-100px',right:'-100px'}} />
        <div className="hero-blob" style={{width:'300px',height:'300px',background:'rgba(168,213,168,0.4)',bottom:'50px',left:'-50px'}} />
        <div className="hero-inner">
          <div>
            <div className="hero-chip"><div className="hero-dot"/>Intelligent Document Analysis</div>
            <h1 className="hero-title">Detect Plagiarism<br/>with <em>Three Algorithms</em></h1>
            <p className="hero-desc">TF-IDF, N-gram, and SBERT run independently. The highest score is your real threat level — no averages hiding the truth. Plus AI detection and live web search.</p>
            <div className="hero-btns">
              <button className="btn-fill" onClick={onRegister}>Start Scanning Free →</button>
              <button className="btn-tonal" onClick={()=>document.getElementById('how')?.scrollIntoView({behavior:'smooth'})}>See How It Works</button>
            </div>
          </div>
          <div className="hero-card">
            <div className="hc-title">Algorithm Comparison</div>
            {[{name:"TF-IDF",score:72,best:false},{name:"N-Gram Shingle",score:85,best:true},{name:"SBERT Semantic",score:78,best:false}].map(a=>(
              <div key={a.name} className={`algo-item ${a.best?'best':''}`}>
                <div className="algo-row">
                  <span className="algo-nm">{a.name}{a.best&&<span className="best-chip">BEST</span>}</span>
                  <span className="algo-pc">{a.score}%</span>
                </div>
                <div className="bar-bg"><div className="bar-fill" style={{width:`${a.score}%`}}/></div>
              </div>
            ))}
            <div className="verdict">
              <span className="verdict-lbl">Final Verdict — HIGH PLAGIARISM</span>
              <span className="verdict-sc">85%</span>
            </div>
          </div>
        </div>
      </section>

      

      <section className="sec" id="features">
        <div className="sec-in">
          <div className="chip">CAPABILITIES</div>
          <h2 className="sec-title">Everything Detection Needs</h2>
          <p className="sec-desc">Six research gaps addressed. Four peer-reviewed papers studied.</p>
          <div className="feat-grid">
            {[
              {icon:"🔍",title:"Three-Algorithm Detection",desc:"TF-IDF, N-gram, and SBERT run independently. Highest score wins — no averaging that hides the truth."},
              {icon:"🧠",title:"Semantic Understanding",desc:"SBERT converts sentences to 384-dim meaning vectors. Catches paraphrased content other tools miss."},
              {icon:"🤖",title:"AI Content Detection",desc:"24 linguistic signals analyzed mathematically — no external AI API, built entirely from scratch."},
              {icon:"🌐",title:"Live Web Search",desc:"Searches DuckDuckGo in real time. Finds matching content across the entire internet."},
              {icon:"📄",title:"Sentence Highlighting",desc:"Every sentence scored individually. Red, amber, green — know exactly which lines are flagged."},
              {icon:"👥",title:"Role-Based Workflow",desc:"Client, Reviewer, Editor, Admin roles. JWT authentication with bcrypt password security."},
            ].map(f=>(
              <div className="feat-card" key={f.title}>
                <div className="feat-icon">{f.icon}</div>
                <div className="feat-title">{f.title}</div>
                <div className="feat-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="how" style={{background:G.white}}>
        <div className="sec-in">
          <div className="chip">PROCESS</div>
          <h2 className="sec-title">How Plagora Works</h2>
          <p className="sec-desc">Four simple steps from document to detailed report.</p>
          <div className="steps-grid">
            {[
              {n:"01",tag:"UPLOAD",title:"Submit Document",desc:"Paste text or upload PDF, DOCX, TXT. Text extracted automatically."},
              {n:"02",tag:"ANALYZE",title:"Three Algorithms Run",desc:"TF-IDF, N-gram, SBERT run simultaneously with AI detection and web search."},
              {n:"03",tag:"COMPARE",title:"Best Score Wins",desc:"All three scores shown separately. Highest becomes final plagiarism verdict."},
              {n:"04",tag:"REPORT",title:"Download PDF",desc:"Color-coded highlights, web sources, AI score, and improvement suggestions."},
            ].map(s=>(
              <div className="step-card" key={s.n}>
                <div className="step-n">{s.n}</div>
                <div className="step-chip">{s.tag}</div>
                <div className="step-title">{s.title}</div>
                <div className="step-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

     

      <section className="sec" style={{background:G.white}}>
        <div className="sec-in">
          <div className="chip">ACCESS</div>
          <h2 className="sec-title">Choose Your Role</h2>
          <div className="role-grid">
            {[
              {nm:"CLIENT",title:"Free Access",feats:["Submit documents","View your results","Download PDF reports","Sentence highlighting"],feat:false},
              {nm:"REVIEWER",title:"Monitor All",feats:["Everything in Client","View all submissions","See all users' results","Flag suspicious documents","AI score dashboard"],feat:true},
              {nm:"ADMIN",title:"Full Control",feats:["Everything in Reviewer","Manage corpus database","Upload reference docs","Control user roles"],feat:false},
            ].map(r=>(
              <div key={r.nm} className={`role-card ${r.feat?'feat':''}`}>
                <div className="role-nm">{r.nm}</div>
                <div className="role-title">{r.title}</div>
                <ul className="role-feats">{r.feats.map(f=><li key={f} className="role-feat">{f}</li>)}</ul>
                <button className={r.feat?'btn-white btn-fill':'btn-tonal'} style={{width:'100%'}} onClick={onRegister}>Get Started</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-sec">
        <h2 className="cta-title">Ready to Scan Your Document?</h2>
        <p className="cta-sub">Three algorithms waiting. Results in seconds.</p>
        <div className="cta-btns">
          <button className="btn-white" onClick={onRegister}>Start for Free →</button>
          <button className="btn-wout" onClick={onLogin}>Already have an account</button>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-logo">Plagora</div>
        <div className="footer-txt">© 2026 · Athulya S Suresh · TKM College of Engineering</div>
        <div className="footer-txt">FastAPI · PostgreSQL · React · SBERT</div>
      </footer>
    </>
  );
}
