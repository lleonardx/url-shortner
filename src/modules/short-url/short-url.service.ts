import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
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
import { UpdateQrStyleDto } from '../auth/dto/update-qr-style.dto';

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

  private async ensureOwnership(id: string, userId: string) {
    const item = await this.shortUrlModel.findById(id);
    if (!item) {
      throw new NotFoundException('Link não encontrado');
    }

    if (String(item.createdBy) !== String(userId)) {
      throw new ForbiddenException('Você não tem acesso a este link');
    }

    return item;
  }

  async create(dto: CreateShortUrlDto, userId: string) {
    const baseUrl = (process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

    const shortCode = dto.customAlias?.trim()
      ? dto.customAlias.trim()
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
      createdBy: new Types.ObjectId(userId),
    });

    return created;
  }

  async findAll(userId: string) {
    return this.shortUrlModel
      .find({ createdBy: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean();
  }

  async findById(id: string, userId: string) {
    const item = await this.ensureOwnership(id, userId);
    return item.toObject();
  }

  async update(id: string, dto: UpdateShortUrlDto, userId: string) {
    const current = await this.ensureOwnership(id, userId);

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

  async toggle(id: string, userId: string) {
    const item = await this.ensureOwnership(id, userId);
    item.isActive = !item.isActive;
    await item.save();
    return item;
  }

  async delete(id: string, userId: string) {
    const item = await this.ensureOwnership(id, userId);

    await this.clickEventModel.deleteMany({ shortUrlId: item._id });
    await this.shortUrlModel.deleteOne({ _id: item._id });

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

  async analytics(id: string, userId: string) {
    const item = await this.ensureOwnership(id, userId);

    const clicks = await this.clickEventModel
      .find({ shortUrlId: item._id })
      .sort({ createdAt: -1 })
      .lean();

    return {
      shortUrl: item,
      clicks,
    };
  }

  async updateQrStyle(id: string, dto: UpdateQrStyleDto, userId: string) {
    const item = await this.ensureOwnership(id, userId);
  
    if (dto.qrForegroundColor !== undefined) {
      item.qrForegroundColor = dto.qrForegroundColor;
    }
  
    if (dto.qrBackgroundColor !== undefined) {
      item.qrBackgroundColor = dto.qrBackgroundColor;
    }
  
    if (dto.qrLogoDataUrl !== undefined) {
      item.qrLogoDataUrl = dto.qrLogoDataUrl;
    }
  
    if (dto.qrLogoSize !== undefined) {
      item.qrLogoSize = dto.qrLogoSize;
    }
  
    if (dto.qrLogoRounded !== undefined) {
      item.qrLogoRounded = dto.qrLogoRounded;
    }
  
    if (dto.qrPresetName !== undefined) {
      item.qrPresetName = dto.qrPresetName;
    }
  
    await item.save();
  
    return item;
  }
}
