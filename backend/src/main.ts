import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { CallHandler, ExecutionContext, Injectable, NestInterceptor, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { map, Observable } from 'rxjs';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { documentResponses } from './config/swagger-responses';
import { localCorsOptions } from './config/cors';

@Injectable()
class ResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map(data => ({ data })));
  }
}

export async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: true });
  app.use(helmet());
  app.setGlobalPrefix('api/v1');
  app.enableCors(localCorsOptions(process.env.FRONTEND_ORIGINS));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalInterceptors(new ResponseInterceptor());

  const config = new DocumentBuilder()
    .setTitle('EllipticSecure API')
    .setDescription('Educational ECC operations. Trust the local backend with submitted keys and plaintext.')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup('api/docs', app, documentResponses(SwaggerModule.createDocument(app, config)));
  await app.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1');
  return app;
}

if (require.main === module) bootstrap();
