import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { ShortUrlService } from './short-url.service';
import { CreateShortUrlDto } from './dto/create-short-url.dto';
import { UpdateShortUrlDto } from './dto/update-short-url.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser } from '../auth/auth-user.decorator';
import { UpdateQrStyleDto } from '../auth/dto/update-qr-style.dto';

@Controller('short-urls')
@UseGuards(JwtAuthGuard)
export class ShortUrlController {
  constructor(private readonly shortUrlService: ShortUrlService) {}

  @Post()
  create(
    @Body() dto: CreateShortUrlDto,
    @AuthUser() user: { userId: string },
  ) {
    return this.shortUrlService.create(dto, user.userId);
  }

  @Get()
  findAll(@AuthUser() user: { userId: string }) {
    return this.shortUrlService.findAll(user.userId);
  }

  @Get(':id')
  findById(
    @Param('id') id: string,
    @AuthUser() user: { userId: string },
  ) {
    return this.shortUrlService.findById(id, user.userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateShortUrlDto,
    @AuthUser() user: { userId: string },
  ) {
    return this.shortUrlService.update(id, dto, user.userId);
  }

  @Patch(':id/toggle')
  toggle(
    @Param('id') id: string,
    @AuthUser() user: { userId: string },
  ) {
    return this.shortUrlService.toggle(id, user.userId);
  }

  @Get(':id/analytics')
  analytics(
    @Param('id') id: string,
    @AuthUser() user: { userId: string },
  ) {
    return this.shortUrlService.analytics(id, user.userId);
  }

  @Delete(':id')
  delete(
    @Param('id') id: string,
    @AuthUser() user: { userId: string },
  ) {
    return this.shortUrlService.delete(id, user.userId);
  }

  @Patch(':id/qr-style')
  updateQrStyle(
    @Param('id') id: string,
    @Body() dto: UpdateQrStyleDto,
    @AuthUser() user: { userId: string },
  ) {
    return this.shortUrlService.updateQrStyle(id, dto, user.userId);
  }
}