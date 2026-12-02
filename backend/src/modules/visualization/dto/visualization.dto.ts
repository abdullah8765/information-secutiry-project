import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
export class PointDto { @ApiProperty() @IsInt() x!:number; @ApiProperty() @IsInt() y!:number; }
export class CurveDto { @ApiProperty() @IsInt() a!:number; @ApiProperty() @IsInt() b!:number; @ApiProperty() @IsInt() @Min(5) @Max(97) p!:number; }
export class AdditionDto extends CurveDto { @ApiProperty({type:PointDto,nullable:true}) @IsOptional() @ValidateNested() @Type(()=>PointDto) P!:PointDto|null; @ApiProperty({type:PointDto,nullable:true}) @IsOptional() @ValidateNested() @Type(()=>PointDto) Q!:PointDto|null; }
export class MultiplyDto extends CurveDto { @ApiProperty({type:PointDto,nullable:true}) @IsOptional() @ValidateNested() @Type(()=>PointDto) P!:PointDto|null; @ApiProperty() @IsInt() @Min(0) @Max(10000) k!:number; }
export class RealDto { @ApiProperty() @IsNumber() a!:number; @ApiProperty() @IsNumber() b!:number; }
