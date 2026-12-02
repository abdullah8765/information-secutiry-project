import { OpenAPIObject } from '@nestjs/swagger';

type Fields = Record<string,'string'|'number'|'boolean'|'object'|'array'>;
const responses: Record<string,Fields> = {
  '/api/v1/health': {status:'string',time:'string'},
  '/api/v1/keys/curves': {},
  '/api/v1/keys/generate': {curve:'string',publicKey:'string',privateKey:'string',coordinates:'object',bits:'number',durationMs:'number'},
  '/api/v1/keys/validate': {valid:'boolean',curve:'string',type:'string'},
  '/api/v1/key-exchange/derive': {salt:'string',durationMs:'number',sharedSecretPreview:'string',derivedKeyPreview:'string'},
  '/api/v1/key-exchange/simulate': {alice:'object',bob:'object',match:'boolean',derivedKeyMatch:'boolean',salt:'string'},
  '/api/v1/encryption/encrypt': {envelope:'object',durationMs:'number',inputBytes:'number',outputBytes:'number'},
  '/api/v1/encryption/decrypt': {plaintext:'string',durationMs:'number',outputBytes:'number'},
  '/api/v1/signatures/generate-keys': {curve:'string',publicKey:'string',privateKey:'string'},
  '/api/v1/signatures/sign': {digestAlgorithm:'string',digest:'string',signature:'string',durationMs:'number'},
  '/api/v1/signatures/verify': {valid:'boolean',durationMs:'number'},
  '/api/v1/visualization/real-curve': {positive:'array',negative:'array',equation:'string'},
  '/api/v1/visualization/curve-points': {points:'array',count:'number',equation:'string'},
  '/api/v1/visualization/point-addition': {point:'object',steps:'array'},
  '/api/v1/visualization/point-doubling': {point:'object',steps:'array'},
  '/api/v1/visualization/scalar-multiplication': {point:'object',steps:'array'},
  '/api/v1/benchmarking/compare': {curve:'string',iterations:'number',rows:'array'},
  '/api/v1/security-testing/scenarios': {},
  '/api/v1/security-testing/run': {id:'string',name:'string',expected:'string',actual:'string',concept:'string',pass:'boolean',durationMs:'number'},
  '/api/v1/security-testing/run-all': {}
};
const arrays = new Set(['/api/v1/keys/curves','/api/v1/security-testing/scenarios','/api/v1/security-testing/run-all']);
const files = new Set(['/api/v1/files/encrypt','/api/v1/files/decrypt']);
const errorSchema={type:'object',properties:{statusCode:{type:'number'},message:{type:'string'},error:{type:'string'}}};

export function documentResponses(document:OpenAPIObject):OpenAPIObject {
  for(const [path,methods] of Object.entries(document.paths)){
    for(const [method,value] of Object.entries(methods||{})){
      if(!['get','post'].includes(method)||!value)continue;
      const operation=value as {responses:Record<string,unknown>};
      const status=method==='get'?'200':'201';
      if(files.has(path))operation.responses[status]={description:'Authenticated binary download',content:{'application/octet-stream':{schema:{type:'string',format:'binary'}}}};
      else{
        const fields=responses[path]||{};
        const result=arrays.has(path)?{type:'array',items:{type:'object'}}:{type:'object',properties:Object.fromEntries(Object.entries(fields).map(([name,type])=>[name,type==='array'?{type,items:{type:'object'}}:{type}]))};
        operation.responses[status]={description:'Successful operation',content:{'application/json':{schema:{type:'object',properties:{data:result}}}}};
      }
      if(method==='post')operation.responses['400']={description:'Invalid input, key, package, or authentication failure',content:{'application/json':{schema:errorSchema}}};
      operation.responses['429']={description:'Request rate limit exceeded',content:{'application/json':{schema:errorSchema}}};
      operation.responses['500']={description:'Unexpected server failure',content:{'application/json':{schema:errorSchema}}};
    }
  }
  return document;
}
