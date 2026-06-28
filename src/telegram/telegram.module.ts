import { HttpsProxyAgent } from 'https-proxy-agent';
import { Global, Module } from '@nestjs/common';
import { TelegrafModule } from 'nestjs-telegraf';
import { ConfigService } from '@nestjs/config'; // Вернули
import { UpdateService } from './update.service';
import { userMiddleware } from './middlewares'; // Вернули
import { AuthModule } from '../auth/auth.module';
import { NotificationService } from './notification.service';
import { It005Module } from '../it005/it005.module';
import { UserService } from '../database/services/user.service'; // Вернули
import { RedisManagerModule } from '../redis/redis.module';
import { TelegramConfig } from '../config';

@Global()
@Module({
  imports: [
    AuthModule,
    It005Module,
    RedisManagerModule,
    TelegrafModule.forRootAsync({
      inject: [UserService, ConfigService],
      useFactory: (userService: UserService, configService: ConfigService) => {
        // Прокси для Telegram берём из env (в проде задан HTTP(S)_PROXY в .docker.env).
        // Если прокси не задан — подключаемся напрямую (локальный запуск/отладка).
        const proxyUrl =
          process.env.HTTPS_PROXY ||
          process.env.https_proxy ||
          process.env.HTTP_PROXY ||
          process.env.http_proxy;
        return {
          token: configService.getOrThrow<TelegramConfig>('telegram').token,
          middlewares: [userMiddleware(userService)], // Теперь ctx.user будет заполнен
          options: {
            telegram: {
              agent: proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined,
            },
          },
        };
      },
    }),
  ],
  providers: [UpdateService, NotificationService],
  exports: [NotificationService],
})
export class TelegramModule {}