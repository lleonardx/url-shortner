import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  ShortUrl,
  ShortUrlSchema,
} from '../../database/schemas/short-url.schema';
import {
  ClickEvent,
  ClickEventSchema,
} from '../../database/schemas/click-event.schema';

import { ShortUrlController } from './short-url.controller';
import { ShortUrlService } from './short-url.service';
import { RedirectController } from '../redirect/redirect.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ShortUrl.name, schema: ShortUrlSchema },
      { name: ClickEvent.name, schema: ClickEventSchema },
    ]),
  ],
  controllers: [ShortUrlController, RedirectController],
  providers: [ShortUrlService],
  exports: [ShortUrlService],
})
export class ShortUrlModule {}