import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DeriveDto, SimulateDto } from './dto/exchange.dto';
import { KeyExchangeService } from './key-exchange.service';
@ApiTags('ECDH') @Controller('key-exchange') export class KeyExchangeController {
  constructor(private readonly service: KeyExchangeService) {}
  @Post('derive') @ApiOperation({ summary: 'Derive ECDH secret and HKDF key; educational use only' }) derive(@Body() d: DeriveDto) { return this.service.derive(d.privateKey, d.publicKey, d.reveal); }
  @Post('simulate') @ApiOperation({ summary: 'Create independent Alice and Bob key pairs and compare ECDH results' }) simulate(@Body() d: SimulateDto) { return this.service.simulate(d.curve, d.reveal); }
}
