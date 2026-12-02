import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight,Activity,CheckCircle2,KeyRound,RefreshCw,ShieldCheck,WifiOff } from 'lucide-react';
import { errorMessage,get } from '../../services/api';
import { useAppSelector } from '../../store/hooks';
import { Panel,SectionHead } from '../../components/ui/Kit';

const modules=[['Generate ECC keys','/keys','Create public and private keys'],['Exchange a secret','/key-exchange','Follow Alice and Bob'],['Encrypt a message','/encryption','Hybrid authenticated encryption'],['Test security','/security-testing','Run controlled checks'],['Plot a curve','/visualization','Explore real and finite fields'],['Compare ECC and RSA','/benchmark','Measure this runtime']];

export default function Dashboard(){
  const ui=useAppSelector(s=>s.ui);
  const [healthStatus,setHealthStatus]=useState<'loading'|'online'|'degraded'|'offline'>('loading');
  const [healthError,setHealthError]=useState('');
  const [curves,setCurves]=useState<{name:string}[]>([]);
  const [curveStatus,setCurveStatus]=useState<'loading'|'ready'|'error'>('loading');
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let active=true;
    setHealthStatus('loading');
    setCurveStatus('loading');
    get<{status:string}>('/health').then(
      result=>{if(active){setHealthStatus(result?.status==='ok'?'online':'degraded');setHealthError('')}},
      error=>{if(active){setHealthStatus('offline');setHealthError(errorMessage(error))}},
    );
    get<{name:string}[]>('/keys/curves').then(
      result=>{if(active){setCurves(result);setCurveStatus('ready')}},
      ()=>{if(active){setCurves([]);setCurveStatus('error')}},
    );
    return()=>{active=false};
  },[retry]);
  const success=ui.activity.filter(a=>a.ok).length;
  const keyCount=ui.activity.filter(a=>a.ok&&a.label.startsWith('Generated')).length;
  const encryption=ui.activity.find(a=>a.ok&&a.label==='Message encrypted')?.durationMs;
  const decryption=ui.activity.find(a=>a.ok&&a.label==='Message decrypted')?.durationMs;
  const operations=[['Key generation',keyCount],['Encryption',ui.activity.filter(a=>a.ok&&a.label.includes('encrypted')).length],['Decryption',ui.activity.filter(a=>a.ok&&a.label.includes('decrypted')).length],['Signatures',ui.activity.filter(a=>a.ok&&a.label.includes('signed')).length]] as const;
  const max=Math.max(1,...operations.map(([,count])=>count));
  return <><SectionHead eyebrow="OVERVIEW / LOCAL SESSION" title="Security Dashboard" description="Your live toolkit status and activity from this browser session."/>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="panel"><div className="flex items-center gap-2 text-xs text-slate-400">{healthStatus==='online'?<CheckCircle2 size={16} className="text-green-400"/>:healthStatus==='offline'?<WifiOff size={16} className="text-red-400"/>:<Activity size={16} className="text-amber-400"/>} Backend</div><div className="mt-4 text-xl font-bold" aria-live="polite">{{loading:'Connecting…',online:'Online',degraded:'Degraded',offline:'Offline'}[healthStatus]}</div><button className="mt-3 flex items-center gap-1 text-xs text-cyan-300" onClick={()=>setRetry(value=>value+1)}><RefreshCw size={13}/> Retry connection</button>{healthStatus==='offline'&&<p className="mt-2 text-xs text-red-300">{healthError}</p>}</div>
      <div className="panel"><div className="text-xs text-slate-400">Successful operations</div><div className="mt-4 text-xl font-bold">{success}</div></div>
      <div className="panel"><div className="text-xs text-slate-400">Failed operations</div><div className="mt-4 text-xl font-bold">{ui.activity.length-success}</div></div>
      <div className="panel"><div className="text-xs text-slate-400">Security checks</div><div className="mt-4 text-xl font-bold">{ui.security.length?`${ui.security.filter(x=>x.pass).length}/${ui.security.length}`:'Not run'}</div></div>
    </div>
    <div className="mt-4 grid gap-4 sm:grid-cols-3"><div className="stat"><div className="text-xs text-slate-400">Keys generated this session</div><div className="mt-2 text-lg font-semibold">{keyCount}</div></div><div className="stat"><div className="text-xs text-slate-400">Latest encryption</div><div className="mt-2 font-mono text-lg">{encryption===undefined?'—':`${encryption.toFixed(2)} ms`}</div></div><div className="stat"><div className="text-xs text-slate-400">Latest decryption</div><div className="mt-2 font-mono text-lg">{decryption===undefined?'—':`${decryption.toFixed(2)} ms`}</div></div></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]"><Panel title="Quick access"><div className="grid gap-3 sm:grid-cols-2">{modules.map(([title,path,description])=><Link key={path} to={path} className="group flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/50 p-4 hover:border-cyan-700"><div><div className="font-semibold">{title}</div><div className="mt-1 text-xs text-slate-400">{description}</div></div><ArrowRight size={16} className="text-cyan-400"/></Link>)}</div></Panel><Panel title="Environment"><div className="space-y-5 text-sm"><div className="flex items-center gap-3"><KeyRound size={18} className="text-cyan-400"/><div>Supported curves<div className="mt-1 text-xs text-slate-400">{curveStatus==='loading'?'Loading…':curveStatus==='error'?'Could not load curves':curves.map(c=>c.name).join(' · ')}</div></div></div><div className="flex items-center gap-3"><ShieldCheck size={18} className="text-violet-400"/><div>Educational trust model<div className="mt-1 text-xs text-slate-400">Operations run on your local backend.</div></div></div><div className="flex items-center gap-3"><Activity size={18} className="text-green-400"/><div>Current session only<div className="mt-1 text-xs text-slate-400">No persistent private key store.</div></div></div></div><Link to="/learn" className="mt-6 inline-flex items-center gap-2 text-sm text-cyan-300">Learn the concepts <ArrowRight size={15}/></Link></Panel></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[.8fr_1.2fr]"><Panel title="Operation chart">{ui.activity.length?<div className="space-y-4">{operations.map(([label,count])=><div key={label} className="grid grid-cols-[100px_1fr_24px] items-center gap-3 text-xs"><span className="text-slate-400">{label}</span><div className="h-3 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-cyan-500" style={{width:`${count/max*100}%`}}/></div><span>{count}</span></div>)}</div>:<p className="text-sm text-slate-400">No operations to chart yet.</p>}</Panel><Panel title="Recent activity">{ui.activity.length?<div className="space-y-2">{ui.activity.map((a,i)=><div key={i} className="flex items-center justify-between border-b border-slate-800 py-2 text-sm"><span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${a.ok?'bg-green-400':'bg-red-400'}`}/>{a.label}</span><span className="font-mono text-xs text-slate-500">{a.durationMs?`${a.durationMs.toFixed(2)} ms`:new Date(a.at).toLocaleTimeString()}</span></div>)}</div>:<p className="text-sm text-slate-400">No operations yet. Choose a module to begin.</p>}</Panel></div>
  </>
}
