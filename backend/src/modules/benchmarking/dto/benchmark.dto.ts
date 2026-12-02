import { ApiProperty } from '@nestjs/swagger'; import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
export class BenchmarkDto { @ApiProperty({enum:['P-256','P-384'],default:'P-256'}) @IsOptional() @IsIn(['P-256','P-384']) curve?:string; @ApiProperty({minimum:1,maximum:5,default:2}) @IsOptional() @IsInt() @Min(1) @Max(5) iterations?:number; }
