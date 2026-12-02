import { Module } from '@nestjs/common';
import { KeyExchangeController } from './key-exchange.controller';
import { KeyExchangeService } from './key-exchange.service';
@Module({ controllers: [KeyExchangeController], providers: [KeyExchangeService] }) export class KeyExchangeModule {}
