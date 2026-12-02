export type KeyPair={curve:string;publicKey:string;privateKey:string;coordinates?:{x:string;y:string};bits?:number;durationMs?:number};
export type Envelope={version:1;algorithm:string;curve:string;ephemeralPublicKey:string;salt:string;nonce:string;tag:string;ciphertext:string};
export type SecurityResult={id:string;name:string;expected:string;actual:string;concept:string;pass:boolean;durationMs:number};
