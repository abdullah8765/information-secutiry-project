import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsString, MaxLength } from 'class-validator';
import { Envelope } from '../encryption.service';
export class EncryptDto { @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100000) plaintext!: string; @ApiProperty() @IsString() @MaxLength(10000) publicKey!: string; }
export class DecryptDto { @ApiProperty() @IsObject() envelope!: Envelope; @ApiProperty() @IsString() @MaxLength(10000) privateKey!: string; }
