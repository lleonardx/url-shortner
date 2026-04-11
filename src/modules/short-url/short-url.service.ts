import {
    BadRequestException,
    Injectable,
    NotFoundException,
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { Model } from 'mongoose';
  import { customAlphabet } from 'nanoid';
  import * as QRCode from 'qrcode';
  
  import {
    ShortUrl,
    ShortUrlDocument,
  } from '../../database/schemas/short-url.schema';
  import {
    ClickEvent,
    ClickEventDocument,
  } from '../../database/schemas/click-event.schema';
  import { CreateShortUrlDto } from './dto/create-short-url.dto';
  import { UpdateShortUrlDto } from './dto/update-short-url.dto';
  
  @Injectable()
  export class ShortUrlService {
    private readonly nanoid = customAlphabet(
      '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
      7,
    );
  
    constructor(
      @InjectModel(ShortUrl.name)
      private readonly shortUrlModel: Model<ShortUrlDocument>,
  
      @InjectModel(ClickEvent.name)
      private readonly clickEventModel: Model<ClickEventDocument>,
    ) {}
  
    private normalizeCode(value: string): string {
      return String(value || '').trim();
    }
  
    async create(dto: CreateShortUrlDto) {
      const baseUrl = (process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
  
      const shortCode = dto.customAlias
        ? this.normalizeCode(dto.customAlias)
        : this.nanoid();
  
      const exists = await this.shortUrlModel.findOne({ shortCode }).lean();
      if (exists) {
        throw new BadRequestException('Esse código curto já está em uso');
      }
  
      let qrCodeDataUrl: string | null = null;
  
      if (dto.generateQrCode ?? true) {
        const shortUrl = `${baseUrl}/${shortCode}`;
        qrCodeDataUrl = await QRCode.toDataURL(shortUrl);
      }
  
      const created = await this.shortUrlModel.create({
        originalUrl: dto.originalUrl,
        shortCode,
        customAlias: dto.customAlias ?? null,
        isActive: true,
        clickCount: 0,
        qrCodeDataUrl,
      });
  
      return created;
    }
  
    async findAll() {
      return this.shortUrlModel.find().sort({ createdAt: -1 }).lean();
    }
  
    async findById(id: string) {
      const item = await this.shortUrlModel.findById(id).lean();
      if (!item) {
        throw new NotFoundException('Link não encontrado');
      }
      return item;
    }
  
    async update(id: string, dto: UpdateShortUrlDto) {
      const current = await this.shortUrlModel.findById(id);
      if (!current) {
        throw new NotFoundException('Link não encontrado');
      }
  
      if (dto.customAlias && dto.customAlias !== current.shortCode) {
        const exists = await this.shortUrlModel.findOne({
          shortCode: dto.customAlias,
          _id: { $ne: id },
        });
  
        if (exists) {
          throw new BadRequestException('Esse alias já está em uso');
        }
  
        current.shortCode = dto.customAlias;
        current.customAlias = dto.customAlias;
      }
  
      if (dto.originalUrl !== undefined) {
        current.originalUrl = dto.originalUrl;
      }
  
      if (dto.isActive !== undefined) {
        current.isActive = dto.isActive;
      }
  
      const baseUrl = (process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
      const shortUrl = `${baseUrl}/${current.shortCode}`;
      current.qrCodeDataUrl = await QRCode.toDataURL(shortUrl);
  
      await current.save();
  
      return current;
    }
  
    async toggle(id: string) {
      const item = await this.shortUrlModel.findById(id);
      if (!item) {
        throw new NotFoundException('Link não encontrado');
      }
  
      item.isActive = !item.isActive;
      await item.save();
  
      return item;
    }
  
    async delete(id: string) {
      const item = await this.shortUrlModel.findByIdAndDelete(id);
      if (!item) {
        throw new NotFoundException('Link não encontrado');
      }
  
      await this.clickEventModel.deleteMany({ shortUrlId: item._id });
  
      return { message: 'Link removido com sucesso' };
    }
  
    async resolve(shortCode: string, meta?: { ip?: string; userAgent?: string; referrer?: string }) {
      const item = await this.shortUrlModel.findOne({ shortCode });
  
      if (!item) {
        throw new NotFoundException('URL curta não encontrada');
      }
  
      if (!item.isActive) {
        throw new BadRequestException('Esse link está desativado');
      }
  
      if (item.expiresAt && new Date(item.expiresAt).getTime() < Date.now()) {
        throw new BadRequestException('Esse link expirou');
      }
  
      item.clickCount += 1;
      await item.save();
  
      await this.clickEventModel.create({
        shortUrlId: item._id,
        ip: meta?.ip ?? null,
        userAgent: meta?.userAgent ?? null,
        referrer: meta?.referrer ?? null,
      });
  
      return item.originalUrl;
    }
  
    async analytics(id: string) {
      const item = await this.shortUrlModel.findById(id).lean();
      if (!item) {
        throw new NotFoundException('Link não encontrado');
      }
  
      const clicks = await this.clickEventModel
        .find({ shortUrlId: item._id })
        .sort({ createdAt: -1 })
        .lean();
  
      return {
        shortUrl: item,
        clicks,
      };
    }
  }