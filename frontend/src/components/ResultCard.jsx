import { useState } from "react";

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
  @keyframes fadeUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
  @keyframes barFill{from{width:0;}to{width:var(--w);}}

  .rc{font-family:'DM Sans',sans-serif;color:${G.text};animation:fadeUp 0.4s ease both;}
  .rc-header{background:${G.white};border-radius:20px;padding:2rem;margin-bottom:1.5rem;box-shadow:0 4px 20px ${G.shadow};display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:1rem;}
  .rc-title{font-family:'DM Serif Display',serif;font-size:1.3rem;color:${G.text};margin-bottom:0.3rem;}
  .rc-sub{font-size:0.78rem;color:${G.textLight};}
  .rc-overall-num{font-family:'DM Serif Display',serif;font-size:3rem;line-height:1;}
  .rc-overall-lbl{font-size:0.72rem;color:${G.textLight};text-align:right;font-weight:500;}

  .rc-card{background:${G.white};border-radius:20px;padding:1.8rem;box-shadow:0 4px 20px ${G.shadow};}
  .rc-card-chip{display:inline-block;font-size:0.65rem;font-weight:700;padding:0.2rem 0.7rem;border-radius:100px;margin-bottom:0.8rem;letter-spacing:1px;}
  .chip-green{background:${G.greenTonal};color:${G.green};}
  .chip-red{background:#FEE2E2;color:#DC2626;}
  .chip-amber{background:#FEF3C7;color:#D97706;}
  .rc-card-title{font-family:'DM Serif Display',serif;font-size:1.05rem;color:${G.text};margin-bottom:1.2rem;}

  .algo-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-bottom:1.2rem;}
  .algo-box{background:${G.bg};border-radius:14px;padding:1.2rem;text-align:center;border:1.5px solid transparent;transition:all 0.2s;}
  .algo-box.best{background:${G.greenPale};border-color:${G.greenLight};}
  .algo-box-name{font-size:0.72rem;font-weight:700;color:${G.textMid};margin-bottom:0.4rem;letter-spacing:0.5px;}
  .algo-box-score{font-family:'DM Serif Display',serif;font-size:2rem;line-height:1;margin-bottom:0.3rem;}
  .best-badge{display:inline-block;background:${G.green};color:#fff;font-size:0.55rem;font-weight:700;padding:0.15rem 0.5rem;border-radius:100px;margin-bottom:0.4rem;}
  .algo-bar-bg{height:5px;background:${G.greenLight};border-radius:3px;overflow:hidden;margin:0.4rem 0;}
  .algo-bar-fill{height:100%;background:${G.green};border-radius:3px;transition:width 1s ease;}
  .algo-box-desc{font-size:0.68rem;color:${G.textLight};}

  .verdict-row{background:${G.green};color:#fff;border-radius:14px;padding:1rem 1.5rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;}
  .verdict-left{font-size:0.82rem;opacity:0.9;}
  .verdict-right{display:flex;align-items:center;gap:0.8rem;}
  .verdict-score{font-family:'DM Serif Display',serif;font-size:1.8rem;}
  .verdict-badge{background:rgba(255,255,255,0.2);font-size:0.72rem;font-weight:600;padding:0.25rem 0.8rem;border-radius:100px;}

  .rc-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;margin-bottom:1.5rem;}
  .score-big{font-family:'DM Serif Display',serif;font-size:2.5rem;line-height:1;margin-bottom:0.3rem;}
  .score-badge{display:inline-block;font-size:0.72rem;font-weight:600;padding:0.25rem 0.8rem;border-radius:100px;}
  .kv-row{display:flex;justify-content:space-between;padding:0.4rem 0;border-bottom:1px solid ${G.bg2};font-size:0.82rem;}
  .kv-row:last-child{border-bottom:none;}
  .kv-key{color:${G.textLight};}
  .kv-val{font-weight:600;color:${G.text};}

  .metric-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1rem;margin-bottom:1.5rem;}
  .metric-box{background:${G.white};border-radius:16px;padding:1.2rem;box-shadow:0 2px 10px ${G.shadow};text-align:center;}
  .metric-name{font-size:0.65rem;font-weight:700;color:${G.textLight};letter-spacing:1px;margin-bottom:0.5rem;}
  .metric-val{font-family:'DM Serif Display',serif;font-size:1.8rem;margin-bottom:0.2rem;}
  .metric-grade{font-size:0.7rem;font-weight:600;padding:0.15rem 0.5rem;border-radius:100px;}

  .hl-wrap{background:${G.white};border-radius:20px;padding:1.8rem;box-shadow:0 4px 20px ${G.shadow};margin-bottom:1.5rem;}
  .hl-title{font-family:'DM Serif Display',serif;font-size:1rem;color:${G.text};margin-bottom:1rem;}
  .hl-item{padding:0.8rem 1rem;margin-bottom:0.5rem;border-radius:10px;border-left:3px solid;display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;font-size:0.88rem;line-height:1.5;}
  .hl-high{background:#FEF2F2;border-color:#DC2626;color:#7F1D1D;}
  .hl-med{background:#FFFBEB;border-color:#D97706;color:#78350F;}
  .hl-clean{background:${G.greenPale};border-color:${G.green};color:#14532D;}
  .hl-pct{font-weight:700;font-size:0.82rem;flex-shrink:0;}

  .web-wrap{background:${G.white};border-radius:20px;padding:1.8rem;box-shadow:0 4px 20px ${G.shadow};margin-bottom:1.5rem;}
  .web-item{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;padding:0.9rem 0;border-bottom:1px solid ${G.border};flex-wrap:wrap;}
  .web-item:last-child{border-bottom:none;}
  .web-title{font-weight:600;font-size:0.88rem;color:${G.text};margin-bottom:0.2rem;}
  .web-url{font-size:0.72rem;color:${G.textLight};word-break:break-all;}
  .web-score{font-family:'DM Serif Display',serif;font-size:1.3rem;color:${G.green};flex-shrink:0;}

  .sugg-wrap{background:${G.white};border-radius:20px;padding:1.8rem;box-shadow:0 4px 20px ${G.shadow};margin-bottom:1.5rem;}
  .sugg-item{display:flex;gap:0.8rem;padding:0.7rem 0;border-bottom:1px solid ${G.border};align-items:flex-start;}
  .sugg-item:last-child{border-bottom:none;}
  .sugg-dot{width:8px;height:8px;background:${G.green};border-radius:50%;flex-shrink:0;margin-top:4px;}
  .sugg-text{font-size:0.88rem;color:${G.textMid};line-height:1.5;}

  .action-row{display:flex;gap:1rem;flex-wrap:wrap;}
  .btn-pdf{background:${G.green};color:#fff;border:none;padding:0.9rem 2rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.9rem;font-weight:600;cursor:pointer;transition:all 0.25s;box-shadow:0 4px 16px ${G.shadow};}
  .btn-pdf:hover{background:${G.greenMid};transform:translateY(-1px);}
  .btn-new{background:${G.greenTonal};color:${G.green};border:none;padding:0.9rem 2rem;border-radius:100px;font-family:'DM Sans',sans-serif;font-size:0.9rem;font-weight:600;cursor:pointer;transition:all 0.25s;}
  .btn-new:hover{background:${G.greenLight};}

  @media(max-width:700px){.algo-grid{grid-template-columns:1fr;}.rc-grid{grid-template-columns:1fr;}}
`;

function getScoreColor(score, inverted=false) {
  const s = inverted ? 100-score : score;
  if (s >= 70) return G.green;
  if (s >= 40) return G.amber;
  return G.red;
}

function getPlagBadge(score) {
  if (score >= 70) return ["#FEE2E2","#DC2626","HIGH"];
  if (score >= 40) return ["#FEF3C7","#D97706","MEDIUM"];
  if (score >= 15) return ["#DCFCE7","#16A34A","LOW"];
  return [G.greenPale, G.green,"CLEAN"];
}

function getAIBadge(score) {
  if (score >= 75) return ["#FEE2E2","#DC2626","ALMOST CERTAINLY AI"];
  if (score >= 50) return ["#FEE2E2","#DC2626","LIKELY AI"];
  if (score >= 20) return ["#FEF3C7","#D97706","POSSIBLY AI"];
  return [G.greenPale, G.green,"LIKELY HUMAN"];
}

export default function ResultCard({ analysis, submission, onNew, auth }) {
  const [downloading, setDownloading] = useState(false);
  if (!analysis) return null;

  const algoScores = [
    {name:"TF-IDF", score:analysis.tfidf_score??0, desc:"Word-level cosine similarity"},
    {name:"N-Gram", score:analysis.ngram_score??0, desc:"4-shingle Jaccard matching"},
    {name:"SBERT",  score:analysis.sbert_score??0,  desc:"Semantic meaning vectors"},
  ];
  const bestAlgo = algoScores.reduce((a,b)=>a.score>b.score?a:b);
  const finalPlag = Math.max(...algoScores.map(a=>a.score));
  const [plagBg, plagColor, plagLabel] = getPlagBadge(finalPlag);
  const [aiBg, aiColor, aiLabel] = getAIBadge(analysis.ai_score??0);
  const highlights = analysis.highlighted_sentences??[];
  const webMatches = analysis.web_matches??[];
  const suggestions = analysis.suggestions??[];

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const res = await fetch(`http://localhost:8000/report/${submission.id}/pdf`, {headers:{Authorization:`Bearer ${auth.token}`}});
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download=`plagora_${submission.id}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { alert("PDF download failed"); }
    setDownloading(false);
  };

  return (
    <>
      <style>{css}</style>
      <div className="rc">
        {/* HEADER */}
        <div className="rc-header">
          <div>
            <div className="rc-title">{submission?.title||"Analysis Complete"}</div>
            <div className="rc-sub">Completed · {new Date(submission?.created_at).toLocaleString()}</div>
          </div>
          <div style={{textAlign:'right'}}>
            <div className="rc-overall-num" style={{color:getScoreColor(analysis.overall_score??0)}}>{Math.round(analysis.overall_score??0)}</div>
            <div className="rc-overall-lbl">OVERALL SCORE</div>
          </div>
        </div>

        {/* PLAGIARISM ALGO COMPARISON */}
        <div className="rc-card" style={{marginBottom:'1.5rem'}}>
          <div className="rc-card-chip chip-green">PLAGIARISM DETECTION</div>
          <div className="rc-card-title">Algorithm Comparison — Best Score Wins</div>
          <div className="algo-grid">
            {algoScores.map(a=>(
              <div key={a.name} className={`algo-box ${a.name===bestAlgo.name?'best':''}`}>
                {a.name===bestAlgo.name && <div><div className="best-badge">★ BEST MATCH</div></div>}
                <div className="algo-box-name">{a.name}</div>
                <div className="algo-box-score" style={{color:getScoreColor(a.score)}}>{a.score.toFixed(1)}</div>
                <div className="algo-bar-bg"><div className="algo-bar-fill" style={{width:`${a.score}%`}}/></div>
                <div className="algo-box-desc">{a.desc}</div>
              </div>
            ))}
          </div>
          <div className="verdict-row">
            <div className="verdict-left">Final Verdict — {bestAlgo.name} gave highest score</div>
            <div className="verdict-right">
              <span className="verdict-score">{finalPlag.toFixed(1)}%</span>
              <span className="verdict-badge">{plagLabel}</span>
            </div>
          </div>
        </div>

        {/* AI + WEB */}
        <div className="rc-grid" style={{marginBottom:'1.5rem'}}>
          <div className="rc-card">
            <div className="rc-card-chip" style={{background:aiBg,color:aiColor}}>AI DETECTION</div>
            <div className="rc-card-title">AI Content Analysis</div>
            <div className="score-big" style={{color:aiColor}}>{(analysis.ai_score??0).toFixed(1)}%</div>
            <span className="score-badge" style={{background:aiBg,color:aiColor}}>{aiLabel}</span>
            <div style={{marginTop:'1rem'}}>
              {[["AI Phrases",`${analysis.ai_phrase_hits??0} detected`],["Uniformity",`${(analysis.uniformity_score??0).toFixed(0)}%`],["Passive Voice",`${(analysis.passive_ratio??0).toFixed(1)}%`]].map(([k,v])=>(
                <div className="kv-row" key={k}><span className="kv-key">{k}</span><span className="kv-val">{v}</span></div>
              ))}
            </div>
          </div>
          <div className="rc-card">
            <div className="rc-card-chip chip-green">WEB SEARCH</div>
            <div className="rc-card-title">Internet Sources</div>
            <div className="score-big" style={{color:getScoreColor(analysis.web_score??0)}}>{(analysis.web_score??0).toFixed(1)}%</div>
            <span className="score-badge" style={{background:G.greenTonal,color:G.green}}>TOP MATCH</span>
            <div style={{marginTop:'1rem',fontSize:'0.85rem',color:G.textMid}}>
              {webMatches.length>0 ? `${webMatches.length} matching sources found online` : "No matching web sources found"}
            </div>
          </div>
        </div>

        {/* QUALITY METRICS */}
        <div className="metric-row">
          {[
            {name:"GRAMMAR",val:analysis.grammar_score??0,grade:analysis.grammar_grade,inv:false},
            {name:"READABILITY",val:analysis.readability_score??0,grade:analysis.readability_grade,inv:false},
            {name:"COHERENCE",val:analysis.coherence_score??0,grade:null,inv:false},
            {name:"REPETITION",val:analysis.repetition_density??0,grade:null,inv:true},
            {name:"STRUCTURE",val:analysis.structural_score??0,grade:analysis.structural_label,inv:false},
          ].map(m=>{
            const color = getScoreColor(m.val, m.inv);
            const gradeBg = color===G.green?G.greenPale:color===G.amber?"#FEF3C7":"#FEE2E2";
            return (
              <div className="metric-box" key={m.name}>
                <div className="metric-name">{m.name}</div>
                <div className="metric-val" style={{color}}>{m.val.toFixed(0)}{m.name==="REPETITION"?"%":""}</div>
                {m.grade&&<span className="metric-grade" style={{background:gradeBg,color}}>{m.grade}</span>}
              </div>
            );
          })}
        </div>

        {/* HIGHLIGHTS */}
        {highlights.length>0 && (
          <div className="hl-wrap">
            <div className="hl-title">Sentence-Level Analysis</div>
            {highlights.slice(0,15).map((h,i)=>{
              const s=h.similarity_score??h.score??0;
              const cls=s>=80?'hl-high':s>=55?'hl-med':'hl-clean';
              return <div key={i} className={`hl-item ${cls}`}><span>{h.text}</span><span className="hl-pct">{s.toFixed(0)}%</span></div>;
            })}
          </div>
        )}

        {/* WEB MATCHES */}
        {webMatches.length>0 && (
          <div className="web-wrap">
            <div className="hl-title">Internet Sources Detected</div>
            {webMatches.map((w,i)=>(
              <div className="web-item" key={i}>
                <div><div className="web-title">{w.title||"Web Source"}</div><div className="web-url">{w.url}</div></div>
                <div className="web-score">{(w.similarity??0).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        )}

        {/* SUGGESTIONS */}
        {suggestions.length>0 && (
          <div className="sugg-wrap">
            <div className="hl-title">Improvement Suggestions</div>
            {suggestions.map((s,i)=>(
              <div className="sugg-item" key={i}>
                <div className="sugg-dot"/>
                <div className="sugg-text">{typeof s==='string'?s:s.action||s.message||JSON.stringify(s)}</div>
              </div>
            ))}
          </div>
        )}

        {/* ACTIONS */}
        <div className="action-row">
          <button className="btn-pdf" onClick={downloadPDF} disabled={downloading}>
            {downloading?"Generating PDF...":"↓ Download PDF Report"}
          </button>
          <button className="btn-new" onClick={onNew}>+ New Analysis</button>
        </div>
      </div>
    </>
  );
}
