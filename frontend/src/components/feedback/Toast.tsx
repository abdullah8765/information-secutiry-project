import { useEffect,useState } from 'react';
import { useAppSelector } from '../../store/hooks';

export function Toast(){
  const latest=useAppSelector(s=>s.ui.activity[0]);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{if(!latest)return;setVisible(true);const timer=setTimeout(()=>setVisible(false),3500);return()=>clearTimeout(timer)},[latest]);
  return latest&&visible?<div role="status" className={`fixed bottom-20 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm shadow-xl md:bottom-5 ${latest.ok?'border-green-700 bg-green-950 text-green-100':'border-red-700 bg-red-950 text-red-100'}`}>{latest.ok?'✓':'!'} {latest.label}</div>:null;
}
