import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { VisualizationService } from './visualization.service';
import { AdditionDto, CurveDto, MultiplyDto, RealDto } from './dto/visualization.dto';
@ApiTags('Educational curve mathematics') @Controller('visualization') export class VisualizationController {
  constructor(private readonly service: VisualizationService) {}
  @Post('curve-points') @ApiOperation({summary:'Enumerate points on a small prime field'}) points(@Body() d:CurveDto){return this.service.points(d.a,d.b,d.p);}
  @Post('real-curve') @ApiOperation({summary:'Plot points on a non-singular real curve'}) real(@Body() d:RealDto){return this.service.real(d.a,d.b);}
  @Post('point-addition') @ApiOperation({summary:'Add two finite-field points'}) add(@Body() d:AdditionDto){return this.service.add(d.a,d.b,d.p,d.P,d.Q);}
  @Post('point-doubling') @ApiOperation({summary:'Double a finite-field point'}) double(@Body() d:AdditionDto){return this.service.add(d.a,d.b,d.p,d.P,d.P);}
  @Post('scalar-multiplication') @ApiOperation({summary:'Multiply a finite-field point by a small scalar'}) multiply(@Body() d:MultiplyDto){return this.service.multiply(d.a,d.b,d.p,d.P,d.k);}
}
