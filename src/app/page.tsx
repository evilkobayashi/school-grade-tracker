"use client";
import { useState, useEffect, useCallback } from "react";

type Student = { id: number; name: string; classRoom: string };
type Subject = { id: number; name: string };
type Grade = { id: number; studentId: number; subjectId: number; quarter: number; value: number; type: string; student: Student; subject: Subject };

const C = { bg:"#eff6ff", sb:"#1e3a8a", card:"#fff", border:"#bfdbfe", acc:"#2563eb", muted:"#6b7280", text:"#1e3a5f", warn:"#dc2626", ok:"#16a34a" };

export default function App() {
  const [tab, setTab] = useState<"dash"|"students"|"grades">("dash");
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sf, setSf] = useState({ name:"", classRoom:"" });
  const [subf, setSubf] = useState({ name:"" });
  const [gf, setGf] = useState({ studentId:"", subjectId:"", quarter:"1", value:"", type:"Prova" });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [s,sub,g] = await Promise.all([fetch("/api/students").then(r=>r.json()),fetch("/api/subjects").then(r=>r.json()),fetch("/api/grades").then(r=>r.json())]);
    setStudents(s); setSubjects(sub); setGrades(g);
  },[]);
  useEffect(()=>{ load(); },[load]);
  const toast=(m:string)=>{ setMsg(m); setTimeout(()=>setMsg(""),3000); };
  async function addStudent(e: React.FormEvent) { e.preventDefault(); await fetch("/api/students",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(sf)}); setSf({name:"",classRoom:""}); toast("Aluno cadastrado!"); load(); }
  async function addSubject(e: React.FormEvent) { e.preventDefault(); await fetch("/api/subjects",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(subf)}); setSubf({name:""}); toast("Disciplina cadastrada!"); load(); }
  async function addGrade(e: React.FormEvent) { e.preventDefault(); await fetch("/api/grades",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({studentId:Number(gf.studentId),subjectId:Number(gf.subjectId),quarter:Number(gf.quarter),value:Number(gf.value),type:gf.type})}); setGf({studentId:"",subjectId:"",quarter:"1",value:"",type:"Prova"}); toast("Nota lançada!"); load(); }

  const byStudent = students.map(st => { const sg = grades.filter(g=>g.studentId===st.id); const a = sg.length ? sg.reduce((s,g)=>s+g.value,0)/sg.length : null; return {...st, avg: a}; });
  const atRisk = byStudent.filter(s=>s.avg !== null && (s.avg as number) < 5).length;

  const S: Record<string,React.CSSProperties> = {
    shell:{display:"flex",minHeight:"100vh",fontFamily:"'Segoe UI',sans-serif",background:C.bg},
    sb:{width:220,background:C.sb,color:"#fff",display:"flex",flexDirection:"column"},
    logo:{padding:"1.5rem",borderBottom:"1px solid #1e40af"},
    main:{flex:1,padding:"2rem",color:C.text},
    card:{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"1.25rem"},
    sec:{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"1.25rem",marginBottom:"1rem"},
    sh:{fontSize:"0.9rem",fontWeight:600,marginBottom:"0.75rem",paddingBottom:"0.5rem",borderBottom:`1px solid ${C.border}`},
    form:{display:"flex",flexDirection:"column",gap:"0.6rem"},
    lbl:{fontSize:"0.77rem",fontWeight:600,color:C.muted,display:"block",marginBottom:"0.15rem"},
    inp:{width:"100%",padding:"0.5rem 0.7rem",background:C.bg,border:`1px solid ${C.border}`,borderRadius:7,color:C.text,fontSize:"0.875rem",boxSizing:"border-box"},
    btn:{padding:"0.6rem 1.25rem",background:C.acc,color:"#fff",border:"none",borderRadius:7,fontWeight:700,cursor:"pointer"},
    table:{width:"100%",borderCollapse:"collapse",fontSize:"0.83rem"},
    th:{textAlign:"left",padding:"0.5rem",color:C.muted,fontSize:"0.72rem",textTransform:"uppercase",borderBottom:`1px solid ${C.border}`},
    td:{padding:"0.6rem 0.5rem",borderBottom:"1px solid #eff6ff",color:C.text},
    gr2:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.6rem"},
  };
  const nb=(a:boolean):React.CSSProperties=>({display:"block",width:"100%",textAlign:"left",padding:"0.75rem 1.5rem",background:a?"#1e40af":"transparent",color:a?"#bfdbfe":"#93c5fd",border:"none",cursor:"pointer",fontSize:"0.875rem",borderLeft:a?"3px solid #60a5fa":"3px solid transparent"});

  return (
    <div style={S.shell}>
      <aside style={S.sb}>
        <div style={S.logo}><div style={{fontSize:"1.1rem",fontWeight:700,color:"#bfdbfe"}}>📚 Grade Tracker</div><div style={{fontSize:"0.72rem",color:"#93c5fd",marginTop:"0.2rem"}}>Controle de Notas</div></div>
        <nav style={{flex:1}}>{([["dash","📊 Dashboard"],["students","🧑‍🎓 Alunos"],["grades","📝 Notas"]] as const).map(([t,l])=>(<button key={t} style={nb(tab===t)} onClick={()=>setTab(t)}>{l}</button>))}</nav>
        <div style={{padding:"1rem 1.5rem",borderTop:"1px solid #1e40af",fontSize:"0.72rem",color:"#93c5fd"}}>{students.length} alunos · {subjects.length} disciplinas</div>
      </aside>
      <main style={S.main}>
        {tab==="dash" && <>
          <h1 style={{fontSize:"1.4rem",fontWeight:700,marginBottom:"1.5rem"}}>Dashboard</h1>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1rem",marginBottom:"1.5rem"}}>
            {[[String(students.length),"Alunos"],[String(subjects.length),"Disciplinas"],[String(grades.length),"Notas lançadas"],[String(atRisk),"Em risco (< 5)"]].map(([n,l])=>(
              <div key={l} style={S.card}><div style={{fontSize:"2rem",fontWeight:700,color:l.includes("risco")&&atRisk>0?C.warn:C.acc}}>{n}</div><div style={{color:C.muted,fontSize:"0.75rem",textTransform:"uppercase",letterSpacing:"0.05em"}}>{l}</div></div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            <div style={S.sec}>
              <div style={S.sh}>Desempenho por aluno</div>
              {byStudent.slice(0,8).map(s=>(<div key={s.id} style={{display:"flex",justifyContent:"space-between",padding:"0.4rem 0",borderBottom:"1px solid #eff6ff"}}><span style={{fontSize:"0.875rem"}}>{s.name} <span style={{color:C.muted,fontSize:"0.78rem"}}>({s.classRoom})</span></span><span style={{fontWeight:700,color:s.avg===null?"#aaa":(s.avg as number)<5?C.warn:(s.avg as number)<7?"#d97706":C.ok}}>{s.avg===null?"sem notas":(s.avg as number).toFixed(1)}</span></div>))}
              {students.length===0 && <p style={{color:C.muted,fontSize:"0.83rem"}}>Nenhum aluno cadastrado.</p>}
            </div>
            <div style={S.sec}>
              <div style={S.sh}>Disciplinas</div>
              {subjects.map(sub=>{const sg=grades.filter(g=>g.subjectId===sub.id);const a=sg.length?sg.reduce((s,g)=>s+g.value,0)/sg.length:null;return(<div key={sub.id} style={{display:"flex",justifyContent:"space-between",padding:"0.4rem 0",borderBottom:"1px solid #eff6ff"}}><span style={{fontSize:"0.875rem"}}>{sub.name}</span><span style={{fontWeight:700,color:a===null?"#aaa":a<5?C.warn:C.acc}}>{a===null?"—":a.toFixed(1)}</span></div>);})}
              {subjects.length===0 && <p style={{color:C.muted,fontSize:"0.83rem"}}>Nenhuma disciplina cadastrada.</p>}
            </div>
          </div>
        </>}
        {tab==="students" && <>
          <h1 style={{fontSize:"1.4rem",fontWeight:700,marginBottom:"1.5rem"}}>Alunos</h1>
          <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:"1.5rem"}}>
            <div>
              <div style={S.sec}><div style={S.sh}>Novo aluno</div><form style={S.form} onSubmit={addStudent}><div><label style={S.lbl}>Nome</label><input style={S.inp} value={sf.name} onChange={e=>setSf(f=>({...f,name:e.target.value}))} required/></div><div><label style={S.lbl}>Turma</label><input style={S.inp} value={sf.classRoom} onChange={e=>setSf(f=>({...f,classRoom:e.target.value}))} placeholder="ex: 8A" required/></div><button style={S.btn}>Cadastrar</button>{msg&&<span style={{color:C.acc,fontWeight:600,fontSize:"0.83rem"}}>✓ {msg}</span>}</form></div>
              <div style={S.sec}><div style={S.sh}>Nova disciplina</div><form style={S.form} onSubmit={addSubject}><div><label style={S.lbl}>Nome</label><input style={S.inp} value={subf.name} onChange={e=>setSubf(f=>({...f,name:e.target.value}))} placeholder="ex: Matemática" required/></div><button style={S.btn}>Adicionar</button></form></div>
            </div>
            <div style={S.sec}><div style={S.sh}>Alunos ({students.length})</div>
              <table style={S.table}><thead><tr><th style={S.th}>Nome</th><th style={S.th}>Turma</th><th style={S.th}>Notas</th><th style={S.th}>Média</th></tr></thead>
              <tbody>{byStudent.map(s=>(<tr key={s.id}><td style={S.td}>{s.name}</td><td style={S.td}>{s.classRoom}</td><td style={S.td}>{grades.filter(g=>g.studentId===s.id).length}</td><td style={S.td}><span style={{fontWeight:700,color:s.avg===null?"#aaa":(s.avg as number)<5?C.warn:C.ok}}>{s.avg===null?"—":(s.avg as number).toFixed(1)}</span></td></tr>))}</tbody></table>
            </div>
          </div>
        </>}
        {tab==="grades" && <>
          <h1 style={{fontSize:"1.4rem",fontWeight:700,marginBottom:"1.5rem"}}>Lançamento de Notas</h1>
          <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:"1.5rem"}}>
            <div style={S.sec}><div style={S.sh}>Lançar nota</div>
              <form style={S.form} onSubmit={addGrade}>
                <div><label style={S.lbl}>Aluno</label><select style={S.inp} value={gf.studentId} onChange={e=>setGf(f=>({...f,studentId:e.target.value}))} required><option value="">Selecione...</option>{students.map(s=><option key={s.id} value={s.id}>{s.name} — {s.classRoom}</option>)}</select></div>
                <div><label style={S.lbl}>Disciplina</label><select style={S.inp} value={gf.subjectId} onChange={e=>setGf(f=>({...f,subjectId:e.target.value}))} required><option value="">Selecione...</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                <div style={S.gr2}><div><label style={S.lbl}>Bimestre</label><select style={S.inp} value={gf.quarter} onChange={e=>setGf(f=>({...f,quarter:e.target.value}))}><option>1</option><option>2</option><option>3</option><option>4</option></select></div><div><label style={S.lbl}>Nota (0-10)</label><input style={S.inp} type="number" min="0" max="10" step="0.1" value={gf.value} onChange={e=>setGf(f=>({...f,value:e.target.value}))} required/></div></div>
                <div><label style={S.lbl}>Tipo</label><select style={S.inp} value={gf.type} onChange={e=>setGf(f=>({...f,type:e.target.value}))}>{["Prova","Trabalho","Seminário","Recuperação","Participação"].map(t=><option key={t}>{t}</option>)}</select></div>
                <button style={S.btn}>Lançar</button>{msg&&<span style={{color:C.acc,fontWeight:600,fontSize:"0.83rem"}}>✓ {msg}</span>}
              </form>
            </div>
            <div style={S.sec}><div style={S.sh}>Notas ({grades.length})</div>
              <table style={S.table}><thead><tr><th style={S.th}>Aluno</th><th style={S.th}>Turma</th><th style={S.th}>Disciplina</th><th style={S.th}>Bimestre</th><th style={S.th}>Tipo</th><th style={S.th}>Nota</th></tr></thead>
              <tbody>{grades.map(g=>(<tr key={g.id}><td style={S.td}>{g.student.name}</td><td style={S.td}>{g.student.classRoom}</td><td style={S.td}>{g.subject.name}</td><td style={S.td}>{g.quarter}º</td><td style={S.td}>{g.type}</td><td style={S.td}><span style={{fontWeight:700,color:g.value<5?C.warn:g.value<7?"#d97706":C.ok}}>{g.value.toFixed(1)}</span></td></tr>))}</tbody></table>
            </div>
          </div>
        </>}
      </main>
    </div>
  );
}