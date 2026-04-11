import { Controller, Get, Param, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import { ShortUrlService } from '../short-url/short-url.service';

@Controller()
export class RedirectController {
  constructor(private readonly shortUrlService: ShortUrlService) {}

  @Get(':shortCode')
  async redirect(
    @Param('shortCode') shortCode: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const originalUrl = await this.shortUrlService.resolve(shortCode, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      referrer: req.headers['referer'],
    });

    return res.redirect(originalUrl);
  }
}