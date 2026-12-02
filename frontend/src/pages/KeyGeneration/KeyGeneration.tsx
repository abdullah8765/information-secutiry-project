import { useState } from 'react';
import { KeyRound, RotateCcw } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { post,errorMessage } from '../../services/api';
import { KeyPair } from '../../types/crypto';
import { useAppDispatch } from '../../store/hooks';
import { record } from '../../store/store';
import { Button,Code,Meta,Notice,Panel,SaveButton,SectionHead } from '../../components/ui/Kit';

const keyForm = z.object({ curve: z.enum(['P-256','P-384','P-521','secp256k1']) });
type KeyForm = z.infer<typeof keyForm>;

export default function KeyGeneration(){
  const dispatch=useAppDispatch();
  const {register,handleSubmit,reset}=useForm<KeyForm>({defaultValues:{curve:'P-256'},resolver:zodResolver(keyForm)});
  const [pair,setPair]=useState<KeyPair|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const generate=handleSubmit(async ({curve})=>{
    setBusy(true);setError('');
    try{const result=await post<KeyPair>('/keys/generate',{curve});setPair(result);dispatch(record({label:`Generated ${curve} key pair`,ok:true,durationMs:result.durationMs}));}
    catch(e){setError(errorMessage(e));dispatch(record({label:'Key generation failed',ok:false}));}
    finally{setBusy(false)}
  });
  return <><SectionHead eyebrow="01 / KEY MATERIAL" title="ECC Key Generation" description="Generate a real elliptic curve key pair using the operating system's cryptographic library."/><div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]"><Panel title="Generate a key pair"><form onSubmit={generate}><label className="label" htmlFor="curve">Elliptic curve</label><select id="curve" className="input" {...register('curve')}>{['P-256','P-384','P-521','secp256k1'].map(c=><option key={c}>{c}</option>)}</select><div className="mt-5 flex gap-2"><Button type="submit" disabled={busy}><KeyRound size={16}/>{busy?'Generating…':'Generate keys'}</Button><Button kind="secondary" onClick={()=>{reset();setPair(null);setError('')}}><RotateCcw size={16}/> Reset</Button></div></form><div className="mt-6"><Notice>Public keys can be shared. A private key grants control of the key pair; reveal or export it only for this local demonstration.</Notice></div>{error&&<div className="mt-4"><Notice tone="error">{error}</Notice></div>}</Panel><Panel title="Key material">{pair?<><Meta items={{Curve:pair.curve,'Key size':`${pair.bits} bits`,'Generation time':`${pair.durationMs?.toFixed(2)} ms`}}/><div className="mt-5 space-y-5"><div><div className="label">Public key · PEM</div><Code value={pair.publicKey}/><div className="mt-2"><SaveButton value={pair.publicKey} name="ecc-public.pem"/></div></div><div><div className="label">Public point coordinates · Base64URL</div><Code value={`X: ${pair.coordinates?.x}\nY: ${pair.coordinates?.y}`}/></div><div><div className="label">Private key · explicit reveal</div><Code value={pair.privateKey} secret/><div className="mt-2"><Notice tone="warning">Exporting the private key exposes it to anyone who can read the downloaded file.</Notice></div><div className="mt-2"><SaveButton value={pair.privateKey} name="ecc-private.pem"/></div></div></div></>:<p className="text-sm text-slate-400">Your generated keys will appear here. Nothing is stored on the server.</p>}</Panel></div></>
}
