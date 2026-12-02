import { Module, Controller, Get } from '@nestjs/common'; import { ApiOperation, ApiTags } from '@nestjs/swagger';
@ApiTags('Health') @Controller('health') class HealthController { @Get() @ApiOperation({summary:'Backend status'}) status(){return{status:'ok',time:new Date().toISOString()};} }
@Module({controllers:[HealthController]}) export class HealthModule {}
