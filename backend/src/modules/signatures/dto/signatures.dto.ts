import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength } from 'class-validator';
export class SigningKeysDto { @ApiProperty({ enum: ['P-256','P-384','P-521','secp256k1'] }) @IsIn(['P-256','P-384','P-521','secp256k1']) curve!: string; }
export class SignDto { @ApiProperty() @IsString() @MaxLength(100000) message!: string; @ApiProperty() @IsString() @MaxLength(10000) privateKey!: string; }
export class VerifyDto { @ApiProperty() @IsString() @MaxLength(100000) message!: string; @ApiProperty() @IsString() @MaxLength(10000) publicKey!: string; @ApiProperty() @IsString() @MaxLength(10000) signature!: string; }
