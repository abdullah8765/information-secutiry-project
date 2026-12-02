import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EncryptDto, DecryptDto } from './dto/encryption.dto';
import { EncryptionService } from './encryption.service';
@ApiTags('Hybrid encryption') @Controller('encryption') export class EncryptionController {
  constructor(private readonly service: EncryptionService) {}
  @Post('encrypt') @ApiOperation({ summary: 'Ephemeral ECDH, HKDF-SHA256 and AES-256-GCM encryption' }) encrypt(@Body() d: EncryptDto) { return this.service.encrypt(d.plaintext, d.publicKey); }
  @Post('decrypt') @ApiOperation({ summary: 'Authenticated decryption with recipient private key' }) decrypt(@Body() d: DecryptDto) { return this.service.decrypt(d.envelope, d.privateKey); }
}
