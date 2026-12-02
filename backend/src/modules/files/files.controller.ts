import { BadRequestException, Body, Controller, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { memoryStorage } from 'multer'; import { Response } from 'express'; import { FilesService } from './files.service';
const upload=FileInterceptor('file',{storage:memoryStorage(),limits:{fileSize:Math.ceil(Number(process.env.MAX_FILE_BYTES||10485760)*1.5)+65536}});
@ApiTags('File encryption') @Controller('files') export class FilesController {
  constructor(private readonly service:FilesService){}
  @Post('encrypt') @UseInterceptors(upload) @ApiConsumes('multipart/form-data') @ApiBody({schema:{type:'object',required:['file','publicKey'],properties:{file:{type:'string',format:'binary'},publicKey:{type:'string'}}}}) @ApiOperation({summary:'Encrypt an uploaded file in memory; downloads a versioned package'})
  encrypt(@UploadedFile() file:Express.Multer.File,@Body('publicKey') key:string,@Res() res:Response){if(file?.size>Number(process.env.MAX_FILE_BYTES||10485760))throw new BadRequestException('File exceeds size limit');const result=this.service.encrypt(file,key);res.setHeader('Content-Type','application/octet-stream');res.setHeader('Content-Disposition',`attachment; filename="${result.filename}"`);res.setHeader('X-File-SHA256',result.checksum);res.send(result.bytes);}
  @Post('decrypt') @UseInterceptors(upload) @ApiConsumes('multipart/form-data') @ApiBody({schema:{type:'object',required:['file','privateKey'],properties:{file:{type:'string',format:'binary'},privateKey:{type:'string'}}}}) @ApiOperation({summary:'Authenticate and restore an encrypted package in memory'})
  decrypt(@UploadedFile() file:Express.Multer.File,@Body('privateKey') key:string,@Res() res:Response){const result=this.service.decrypt(file,key);res.setHeader('Content-Type','application/octet-stream');res.setHeader('Content-Disposition',`attachment; filename="${result.filename}"`);res.setHeader('X-File-SHA256',result.checksum);res.send(result.bytes);}
}
