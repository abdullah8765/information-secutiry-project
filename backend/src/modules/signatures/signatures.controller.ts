import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SignaturesService } from './signatures.service';
import { SigningKeysDto, SignDto, VerifyDto } from './dto/signatures.dto';
@ApiTags('ECDSA signatures') @Controller('signatures') export class SignaturesController {
  constructor(private readonly service: SignaturesService) {}
  @Post('generate-keys') @ApiOperation({ summary: 'Generate a separate signing key pair' }) keys(@Body() d: SigningKeysDto) { return this.service.generateKeys(d.curve); }
  @Post('sign') @ApiOperation({ summary: 'Sign the original message with ECDSA and SHA-256' }) sign(@Body() d: SignDto) { return this.service.sign(d.message, d.privateKey); }
  @Post('verify') @ApiOperation({ summary: 'Verify an ECDSA signature' }) verify(@Body() d: VerifyDto) { return this.service.verify(d.message, d.signature, d.publicKey); }
}
