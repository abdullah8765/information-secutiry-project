import { BadRequestException, Injectable } from '@nestjs/common';
export type Point = { x: number; y: number } | null;
const mod = (n: number, p: number) => ((n % p) + p) % p;
@Injectable() export class VisualizationService {
  check(a: number, b: number, p: number) {
    if (![a,b,p].every(Number.isSafeInteger) || p < 5 || p > 97 || !this.prime(p)) throw new BadRequestException('Choose a prime field between 5 and 97');
    if (mod(4 * a ** 3 + 27 * b ** 2, p) === 0) throw new BadRequestException('Singular curve');
  }
  prime(p: number) { for (let i = 2; i * i <= p; i++) if (p % i === 0) return false; return p > 1; }
  inverse(n: number, p: number) { for (let i = 1; i < p; i++) if (mod(n * i, p) === 1) return i; throw new BadRequestException('Modular inverse does not exist'); }
  valid(point: Point, a: number, b: number, p: number) { return point === null || Number.isInteger(point.x) && Number.isInteger(point.y) && mod(point.y ** 2 - point.x ** 3 - a * point.x - b, p) === 0; }
  points(a: number, b: number, p: number) { this.check(a,b,p); const points: Exclude<Point,null>[] = []; for (let x=0;x<p;x++) for (let y=0;y<p;y++) if (this.valid({x,y},a,b,p)) points.push({x,y}); return { equation: `y² ≡ x³ + ${a}x + ${b} (mod ${p})`, points, count: points.length + 1 }; }
  add(a: number,b: number,p: number,P: Point,Q: Point) {
    this.check(a,b,p); if (!this.valid(P,a,b,p) || !this.valid(Q,a,b,p)) throw new BadRequestException('Point is not on the curve');
    if (!P) return { point: Q, steps: ['P is infinity, result is Q'] }; if (!Q) return { point: P, steps: ['Q is infinity, result is P'] };
    if (P.x === Q.x && mod(P.y + Q.y,p) === 0) return { point: null, steps: ['P and Q are inverses, result is infinity'] };
    const numerator = P.x === Q.x && P.y === Q.y ? 3*P.x*P.x+a : Q.y-P.y;
    const denominator = P.x === Q.x && P.y === Q.y ? 2*P.y : Q.x-P.x;
    const slope = mod(numerator * this.inverse(mod(denominator,p),p),p);
    const x = mod(slope*slope-P.x-Q.x,p), y = mod(slope*(P.x-x)-P.y,p);
    return { point: {x,y}, steps: [`λ = ${mod(numerator,p)} × ${this.inverse(mod(denominator,p),p)} mod ${p} = ${slope}`, `x₃ = λ² − x₁ − x₂ mod ${p} = ${x}`, `y₃ = λ(x₁ − x₃) − y₁ mod ${p} = ${y}`] };
  }
  multiply(a:number,b:number,p:number,P:Point,k:number) { this.check(a,b,p); if (!Number.isSafeInteger(k) || k<0 || k>10000) throw new BadRequestException('Scalar must be between 0 and 10000'); let result:Point=null, addend=P, n=k; const steps:string[]=[]; while(n>0){ if(n%2){result=this.add(a,b,p,result,addend).point;steps.push(`Add: ${JSON.stringify(result)}`);} n=Math.floor(n/2);if(n){addend=this.add(a,b,p,addend,addend).point;steps.push(`Double: ${JSON.stringify(addend)}`);} }return {point:result,steps}; }
  real(a:number,b:number) { if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a)>20 || Math.abs(b)>20 || 4*a*a*a+27*b*b===0) throw new BadRequestException('Invalid or singular real curve'); const positive:{x:number;y:number}[]=[],negative:{x:number;y:number}[]=[]; for(let x=-10;x<=10;x+=0.05){const rhs=x*x*x+a*x+b;if(rhs>=0){positive.push({x,y:Math.sqrt(rhs)});negative.push({x,y:-Math.sqrt(rhs)});}} return {positive,negative,equation:`y² = x³ + ${a}x + ${b}`}; }
}
