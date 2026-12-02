import { useEffect,useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { get,post,errorMessage } from '../../services/api';
import { SecurityResult } from '../../types/crypto';
import { Button,Notice,Panel,SectionHead } from '../../components/ui/Kit';
import { useAppDispatch } from '../../store/hooks';
import { record,setSecurity } from '../../store/store';

type Scenario={id:string;name:string;expected:string;concept:string};

export default function SecurityTesting(){
  const dispatch=useAppDispatch();
  const [scenarios,setScenarios]=useState<Scenario[]>([]);
  const [results,setResults]=useState<Record<string,SecurityResult>>({});
  const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[reload,setReload]=useState(0),[error,setError]=useState('');

  useEffect(()=>{
    let active=true;
    setLoading(true);
    get<Scenario[]>('/security-testing/scenarios').then(
      data=>{if(active){setScenarios(data);setError('');setLoading(false)}},
      failure=>{if(active){setError(errorMessage(failure));setLoading(false)}},
    );
    return()=>{active=false};
  },[reload]);

  async function run(id?:string){
    setBusy(true);setError('');
    try{
      if(id){
        const result=await post<SecurityResult>('/security-testing/run',{id});
        const next={...results,[id]:result};
        setResults(next);
        dispatch(setSecurity(Object.values(next).map(item=>({id:item.id,pass:item.pass}))));
      }else{
        const all=await post<SecurityResult[]>('/security-testing/run-all',{});
        setResults(Object.fromEntries(all.map(item=>[item.id,item])));
        dispatch(setSecurity(all.map(item=>({id:item.id,pass:item.pass}))));
        dispatch(record({label:'Security laboratory completed',ok:all.every(item=>item.pass)}));
      }
    }catch(failure){setError(errorMessage(failure))}
    finally{setBusy(false)}
  }

  return <><SectionHead eyebrow="09 / SECURITY LAB" title="Security Testing" description="Run controlled checks on fresh locally generated data. Every outcome comes from real backend operations."/>
    <div className="mb-5 flex items-center gap-3"><Button onClick={()=>run()} disabled={busy||loading||scenarios.length===0}><FlaskConical size={16}/>{busy?'Running…':'Run all 9 tests'}</Button><span className="text-sm text-slate-400">{Object.values(results).filter(item=>item.pass).length} / {Object.values(results).length} passed</span></div>
    {loading&&<p className="mb-5 text-sm text-slate-400">Loading security scenarios…</p>}
    {error&&<div className="mb-5"><Notice tone="error">{error}</Notice><div className="mt-3"><Button kind="secondary" onClick={()=>setReload(value=>value+1)}>Retry loading scenarios</Button></div></div>}
    <div className="grid gap-3 lg:grid-cols-2">{scenarios.map(scenario=><Panel key={scenario.id} title={scenario.name} aside={<span className="text-xs text-slate-500">{scenario.concept}</span>}><p className="mb-3 text-sm text-slate-400">Expected: {scenario.expected}</p>{results[scenario.id]&&<div className="mb-3"><Notice tone={results[scenario.id].pass?'success':'error'}>{results[scenario.id].pass?'PASS':'FAIL'} · {results[scenario.id].actual} · {results[scenario.id].durationMs.toFixed(2)} ms</Notice></div>}<Button kind="secondary" onClick={()=>run(scenario.id)} disabled={busy}>Run test</Button></Panel>)}</div>
  </>
}
