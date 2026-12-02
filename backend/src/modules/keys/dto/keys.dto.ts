import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength } from 'class-validator';
export class GenerateKeyDto { @ApiProperty({ enum: ['P-256','P-384','P-521','secp256k1'], default: 'P-256' }) @IsIn(['P-256','P-384','P-521','secp256k1']) curve!: string; }
export class ValidateKeyDto { @ApiProperty() @IsString() @MaxLength(10000) pem!: string; @ApiProperty({ enum: ['public','private'] }) @IsIn(['public','private']) type!: 'public' | 'private'; }
