import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { KeysService } from './keys.service';
import { GenerateKeyDto, ValidateKeyDto } from './dto/keys.dto';
@ApiTags('ECC keys') @Controller('keys') export class KeysController {
  constructor(private readonly service: KeysService) {}
  @Get('curves') @ApiOperation({ summary: 'List supported standardized curves' }) curves() { return this.service.curves(); }
  @Post('generate') @ApiOperation({ summary: 'Generate a real EC key pair; private key is returned only to this request' }) generate(@Body() dto: GenerateKeyDto) { return this.service.generate(dto.curve); }
  @Post('validate') @ApiOperation({ summary: 'Validate EC PEM key material' }) validate(@Body() dto: ValidateKeyDto) { return this.service.validate(dto.pem, dto.type); }
}
