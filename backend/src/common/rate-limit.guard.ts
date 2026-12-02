import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string,{count:number;reset:number}>();
  canActivate(context:ExecutionContext):boolean {
    const request=context.switchToHttp().getRequest<Request>();
    const key=request.ip||request.socket.remoteAddress||'local';
    const now=Date.now();
    if(this.hits.size>1000) for(const [ip,entry] of this.hits) if(entry.reset<=now)this.hits.delete(ip);
    let entry=this.hits.get(key);
    if(!entry||entry.reset<=now){entry={count:0,reset:now+60000};this.hits.set(key,entry);}
    if(entry.count>=120)throw new HttpException('Request rate limit exceeded',429);
    entry.count++;
    return true;
  }
}
