import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Layers3, ShieldCheck, Mail, LockKeyhole, Eye, EyeOff } from "lucide-react";
import Dashboard from "./Dashboard";
import { supabase, connection, saveConnection } from "./supabase";

export default function App(){
  const [session,setSession]=useState<Session|null>(null);
  const [checking,setChecking]=useState(true);
  const [error,setError]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [showPassword,setShowPassword]=useState(false);
  const [busy,setBusy]=useState(false);
  const [setup,setSetup]=useState(!supabase);
  const [configUrl,setConfigUrl]=useState(connection?.url||"");
  const [configKey,setConfigKey]=useState(connection?.key||"");
  const [configError,setConfigError]=useState("");
  function configure(e:React.FormEvent){
    e.preventDefault();setConfigError("");
    try{saveConnection(configUrl,configKey)}catch(err){setConfigError(err instanceof Error?err.message:"Unable to save connection.")}
  }
  useEffect(()=>{
    if(!supabase){setChecking(false);return}
    let alive=true;
    supabase.auth.getSession().then(({data,error})=>{
      if(!alive)return;
      if(error)setError("Unable to restore your session. Sign in again.");
      setSession(data.session);setChecking(false);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{if(alive){setSession(next);setChecking(false)}});
    return ()=>{alive=false;subscription.unsubscribe()};
  },[]);
  async function signIn(e:React.FormEvent){
    e.preventDefault();if(!supabase)return;
    setBusy(true);setError("");
    try {
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error){setError(error.message);return;}
      setPassword("");
    }catch{setError("Unable to sign in. Check your connection and try again.")}
    finally{setBusy(false)}
  }
  async function signOut(){
    const {error}=await supabase!.auth.signOut();
    if(error){window.alert("Sign out failed. Please retry.");return}
    setSession(null);setEmail("");setPassword("");
  }
  if(session&&!setup)return <Dashboard key={session.user.id} user={session.user} onSignOut={signOut}/>;
  return <main className="auth-shell"><section className="auth-hero"><div className="auth-brand"><div className="brandmark"><Layers3 size={26}/></div><strong>StudioFlow</strong></div><div className="auth-copy"><span className="auth-kicker">REFINE MEDIA · DESIGN OPERATIONS</span><h1>Stay on top of every project.</h1><p>Manage deadlines, priorities and progress across your team from one dedicated workspace.</p><div className="auth-preview"><div><span className="auth-dot purple"/><span>Project overview</span></div><div><span className="auth-dot green"/><span>Progress & completion</span></div><div><span className="auth-dot red"/><span>Urgent deadlines</span></div></div></div><div className="auth-security"><ShieldCheck size={18}/> Individual, access-controlled workspaces</div></section><section className="auth-side"><div className="login-card"><div className="brandmark auth-mobile-brand"><Layers3 size={24}/></div><div className="auth-eyebrow">{setup?"FIRST-TIME SETUP":"TEAM LEAD ACCESS"}</div><h2>{setup?"Connect workspace.":"Welcome back."}</h2><p>{setup?"Enter your StudioFlow Supabase project connection.":"Sign in to your StudioFlow workspace."}</p>{setup?<form onSubmit={configure}><label>Supabase project URL<div className="auth-input"><input value={configUrl} onChange={e=>setConfigUrl(e.target.value)} type="url" placeholder="https://project.supabase.co" required /></div></label><label>Publishable key<div className="auth-input"><input value={configKey} onChange={e=>setConfigKey(e.target.value)} placeholder="sb_publishable_..." required autoComplete="off" /></div></label><p>Use only a publishable or legacy anon key. Never enter your service-role key or database password.</p>{configError&&<div role="alert" className="auth-error">{configError}</div>}<button className="primary auth-submit" type="submit">Save connection</button>{supabase&&<button type="button" className="secondary" onClick={()=>setSetup(false)}>Cancel</button>}</form>:checking?<div className="auth-loading">Checking your session…</div>:<form onSubmit={signIn}><label>Email address<div className="auth-input"><Mail size={18}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="you@company.com"/></div></label><label>Password<div className="auth-input"><LockKeyhole size={18}/><input type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" placeholder="Enter your password"/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>{error&&<div role="alert" className="auth-error">{error}</div>}<button disabled={busy} className="primary auth-submit" type="submit">{busy?"Signing in…":"Sign in"}</button></form>}{!setup&&<><p className="auth-help">Accounts are created by your workspace administrator. Contact them if you need access or a new password.</p><button className="connection-link" type="button" onClick={()=>setSetup(true)}>Change workspace connection</button></>}</div></section></main>
}
