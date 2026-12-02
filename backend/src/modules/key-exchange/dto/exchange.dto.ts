import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
export class DeriveDto { @ApiProperty() @IsString() @MaxLength(10000) privateKey!: string; @ApiProperty() @IsString() @MaxLength(10000) publicKey!: string; @ApiProperty({ required: false }) @IsOptional() @IsBoolean() reveal?: boolean; }
export class SimulateDto { @ApiProperty({ enum: ['P-256','P-384','P-521','secp256k1'] }) @IsIn(['P-256','P-384','P-521','secp256k1']) curve!: string; @ApiProperty({ required: false }) @IsOptional() @IsBoolean() reveal?: boolean; }
