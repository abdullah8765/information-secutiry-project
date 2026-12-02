import { Module } from '@nestjs/common'; import { EncryptionModule } from '../encryption/encryption.module'; import { FilesController } from './files.controller'; import { FilesService } from './files.service';
@Module({imports:[EncryptionModule],controllers:[FilesController],providers:[FilesService]}) export class FilesModule {}
