import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
  } from '@nestjs/common';
  import { ApiOperation, ApiTags } from '@nestjs/swagger';
  
  import { ShortUrlService } from './short-url.service';
  import { CreateShortUrlDto } from './dto/create-short-url.dto';
  import { UpdateShortUrlDto } from './dto/update-short-url.dto';
  
  @ApiTags('Short URLs')
  @Controller('short-urls')
  export class ShortUrlController {
    constructor(private readonly shortUrlService: ShortUrlService) {}
  
    @Post()
    @ApiOperation({ summary: 'Criar link curto' })
    create(@Body() dto: CreateShortUrlDto) {
      return this.shortUrlService.create(dto);
    }
  
    @Get()
    @ApiOperation({ summary: 'Listar links curtos' })
    findAll() {
      return this.shortUrlService.findAll();
    }
  
    @Get(':id')
    @ApiOperation({ summary: 'Buscar link por ID' })
    findById(@Param('id') id: string) {
      return this.shortUrlService.findById(id);
    }
  
    @Patch(':id')
    @ApiOperation({ summary: 'Atualizar link' })
    update(@Param('id') id: string, @Body() dto: UpdateShortUrlDto) {
      return this.shortUrlService.update(id, dto);
    }
  
    @Patch(':id/toggle')
    @ApiOperation({ summary: 'Ativar ou desativar link' })
    toggle(@Param('id') id: string) {
      return this.shortUrlService.toggle(id);
    }
  
    @Get(':id/analytics')
    @ApiOperation({ summary: 'Buscar analytics do link' })
    analytics(@Param('id') id: string) {
      return this.shortUrlService.analytics(id);
    }
  
    @Delete(':id')
    @ApiOperation({ summary: 'Remover link' })
    delete(@Param('id') id: string) {
      return this.shortUrlService.delete(id);
    }
  }