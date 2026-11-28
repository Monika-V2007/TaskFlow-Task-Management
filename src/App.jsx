import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { request, getToken } from "./api";

function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const data = await request(`/auth/${mode}`, { method: "POST", body: JSON.stringify({ name, email, password }) });
      localStorage.setItem("taskflow_token", data.token); onAuth(data.user);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand-mark">✓</div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
      <h1>{mode === "login" ? "Welcome back." : "Create your account."}</h1>
      <p className="muted">{mode === "login" ? "Sign in and pick up where you left off." : "A clearer day starts with a simple plan."}</p>
      <form onSubmit={submit}>
        {mode === "register" && <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required /></label>}
        <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required /></label>
        <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" minLength="8" required /></label>
        {error && <div className="error">{error}</div>}
        <button className="primary full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in →" : "Create account →"}</button>
      </form>
      <p className="switch-auth">{mode === "login" ? "New to TaskFlow?" : "Already have an account?"} <button onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}}>{mode==="login"?"Create an account":"Sign in"}</button></p>
    </section>
    <aside className="auth-aside"><div className="aside-content"><span className="pill">MAKE SPACE FOR WHAT MATTERS</span><h2>Less chaos.<br/><em>More done.</em></h2><p>Bring your tasks into focus, one small step at a time.</p><div className="mini-task"><span className="check-circle">✓</span><div><b>Plan your week</b><small>Make progress visible</small></div><span className="mini-tag">DONE</span></div><div className="mini-task"><span className="empty-circle"></span><div><b>Finish the important work</b><small>Focus on one thing</small></div><span className="mini-tag pending">NEXT</span></div></div></aside>
  </main>;
}

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(task || { title:"", description:"", status:"todo", priority:"medium", due_date:"" });
  const [error,setError] = useState("");
  function update(key,value){setForm(old=>({...old,[key]:value}));}
  async function submit(e){e.preventDefault(); if(!form.title.trim()) return setError("Please enter a task title."); try{await onSave({...form,due_date:form.due_date||null});onClose();}catch(err){setError(err.message);}}
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal">
    <div className="modal-head"><div><p className="eyebrow">{task?"UPDATE TASK":"NEW TASK"}</p><h2>{task?"Edit task":"Create a task"}</h2></div><button className="icon-btn" onClick={onClose}>×</button></div>
    <form onSubmit={submit}>
      <label>Task title<input autoFocus value={form.title} onChange={e=>update("title",e.target.value)} placeholder="What needs to get done?" required maxLength="120"/></label>
      <label>Description<textarea value={form.description} onChange={e=>update("description",e.target.value)} placeholder="Add a few details…" rows="3"/></label>
      <div className="form-grid"><label>Status<select value={form.status} onChange={e=>update("status",e.target.value)}><option value="todo">To do</option><option value="inprogress">In progress</option><option value="done">Done</option></select></label>
      <label>Priority<select value={form.priority} onChange={e=>update("priority",e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div>
      <label>Due date<input type="date" value={form.due_date||""} onChange={e=>update("due_date",e.target.value)}/></label>
      {error&&<div className="error">{error}</div>}
      <div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary">{task?"Save changes":"Add task"}</button></div>
    </form>
  </section></div>;
}

function Dashboard({ user, onLogout }) {
  const [tasks,setTasks] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [modal,setModal] = useState(null);
  const [filter,setFilter] = useState("all");
  const [search,setSearch] = useState("");
  const [notice,setNotice] = useState("");
  async function load(){try{setError("");setTasks(await request("/tasks"));}catch(err){setError(err.message);}finally{setLoading(false);}}
  useEffect(()=>{load();},[]);
  const stats = useMemo(()=>({total:tasks.length,done:tasks.filter(t=>t.status==="done").length,active:tasks.filter(t=>t.status==="inprogress").length,todo:tasks.filter(t=>t.status==="todo").length}),[tasks]);
  const shown = tasks.filter(t=>(filter==="all"||t.status===filter)&&(`${t.title} ${t.description}`.toLowerCase().includes(search.toLowerCase())));
  async function saveTask(data){if(data.id){const updated=await request(`/tasks/${data.id}`,{method:"PATCH",body:JSON.stringify(data)});setTasks(old=>old.map(t=>t.id===updated.id?updated:t));setNotice("Task updated.");}else{const created=await request("/tasks",{method:"POST",body:JSON.stringify(data)});setTasks(old=>[created,...old]);setNotice("Task created.");}}
  async function removeTask(id){if(!window.confirm("Delete this task? This cannot be undone."))return;try{await request(`/tasks/${id}`,{method:"DELETE"});setTasks(old=>old.filter(t=>t.id!==id));setNotice("Task deleted.");}catch(err){setError(err.message);}}
  async function changeStatus(task,status){try{const updated=await request(`/tasks/${task.id}`,{method:"PATCH",body:JSON.stringify({status})});setTasks(old=>old.map(t=>t.id===updated.id?updated:t));}catch(err){setError(err.message);}}
  const today = new Intl.DateTimeFormat("en",{weekday:"long",month:"long",day:"numeric"}).format(new Date());
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-mark small">✓</span> taskflow</div><div className="topbar-right"><span className="today">{today}</span><div className="user-chip"><span className="avatar">{user.name?.[0]?.toUpperCase()}</span><span>{user.name}</span></div><button className="text-btn" onClick={onLogout}>Sign out</button></div></header>
    <main className="dashboard">
      <div className="welcome-row"><div><p className="eyebrow">YOUR DASHBOARD</p><h1>Good to see you, {user.name.split(" ")[0]}.</h1><p className="muted">A little progress each day adds up.</p></div><button className="primary add-btn" onClick={()=>setModal({})}>＋ <span>New task</span></button></div>
      <section className="stats-grid">
        <div className="stat-card"><span className="stat-label">ALL TASKS</span><strong>{stats.total}</strong><small>Everything on your list</small><span className="stat-icon">▤</span></div>
        <div className="stat-card"><span className="stat-label">TO DO</span><strong>{stats.todo}</strong><small>Ready when you are</small><span className="stat-icon amber">○</span></div>
        <div className="stat-card"><span className="stat-label">IN PROGRESS</span><strong>{stats.active}</strong><small>Currently underway</small><span className="stat-icon blue">↗</span></div>
        <div className="stat-card"><span className="stat-label">COMPLETED</span><strong>{stats.done}</strong><small>Look what you've done</small><span className="stat-icon green">✓</span></div>
      </section>
      <section className="tasks-panel">
        <div className="tasks-heading"><div><h2>Your tasks</h2><p className="muted">Keep your priorities close.</p></div><div className="task-tools"><input className="search" placeholder="⌕  Search tasks…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
        <div className="filters">{[["all","All tasks"],["todo","To do"],["inprogress","In progress"],["done","Completed"]].map(([key,label])=><button key={key} className={filter===key?"filter active":"filter"} onClick={()=>setFilter(key)}>{label}{key==="all"&&<span>{stats.total}</span>}</button>)}</div>
        {notice&&<div className="notice">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
        {error&&<div className="error">{error} <button onClick={load}>Retry</button></div>}
        {loading?<div className="empty-state">Loading your tasks…</div>:shown.length===0?<div className="empty-state"><div className="empty-art">✳</div><h3>{search?"No matching tasks":"Nothing on your list yet"}</h3><p>{search?"Try another search term.":"Create your first task and make today count."}</p>{!search&&<button className="primary" onClick={()=>setModal({})}>＋ Create your first task</button>}</div>:
          <div className="task-list">{shown.map(task=><article className={`task-row ${task.status==="done"?"is-done":""}`} key={task.id}>
            <button className={`task-check ${task.status==="done"?"checked":""}`} aria-label="Mark complete" onClick={()=>changeStatus(task,task.status==="done"?"todo":"done")}>{task.status==="done"?"✓":""}</button>
            <div className="task-main"><h3>{task.title}</h3>{task.description&&<p>{task.description}</p>}<div className="task-meta"><span className={`priority ${task.priority}`}>{task.priority} priority</span>{task.due_date&&<span className="due">◷ {new Date(task.due_date+"T00:00:00").toLocaleDateString("en",{month:"short",day:"numeric",year:"numeric"})}</span>}</div></div>
            <select className="status-select" aria-label="Task status" value={task.status} onChange={e=>changeStatus(task,e.target.value)}><option value="todo">To do</option><option value="inprogress">In progress</option><option value="done">Completed</option></select>
            <div className="row-actions"><button title="Edit task" onClick={()=>setModal(task)}>✎</button><button title="Delete task" onClick={()=>removeTask(task.id)}>⌫</button></div>
          </article>)}</div>}
      </section>
      <footer className="footer">Made for focused days. <span>TaskFlow © {new Date().getFullYear()}</span></footer>
    </main>
    {modal&&<TaskModal task={modal.id?modal:null} onClose={()=>setModal(null)} onSave={saveTask}/>}
  </div>;
}

export default function App(){
  const [user,setUser]=useState(null);
  const [checking,setChecking]=useState(true);
  const navigate=useNavigate();
  useEffect(()=>{async function verify(){if(getToken()){try{const me=await request("/tasks"); const saved=JSON.parse(localStorage.getItem("taskflow_user")||"null");setUser(saved);}catch{localStorage.removeItem("taskflow_token");localStorage.removeItem("taskflow_user");}}setChecking(false);}verify();},[]);
  function authenticated(u){localStorage.setItem("taskflow_user",JSON.stringify(u));setUser(u);navigate("/");}
  function logout(){localStorage.removeItem("taskflow_token");localStorage.removeItem("taskflow_user");setUser(null);}
  if(checking)return <div className="loading-screen">TaskFlow</div>;
  return <Routes><Route path="/login" element={user?<Navigate to="/"/>:<AuthPage onAuth={authenticated}/>}/><Route path="*" element={user?<Dashboard user={user} onLogout={logout}/>:<Navigate to="/login"/>}/></Routes>;
}