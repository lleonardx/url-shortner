import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from './user.schema';

export type ShortUrlDocument = HydratedDocument<ShortUrl>;

@Schema({ timestamps: true })
export class ShortUrl {
  @Prop({ type: String, required: true })
  originalUrl: string;

  @Prop({ type: String, required: true, unique: true, index: true })
  shortCode: string;

  @Prop({ type: String, default: null })
  customAlias: string | null;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Number, default: 0 })
  clickCount: number;

  @Prop({ type: String, default: null })
  qrCodeDataUrl: string | null;

  @Prop({ type: Date, default: null })
  expiresAt: Date | null;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  createdBy: Types.ObjectId;
}

export const ShortUrlSchema = SchemaFactory.createForClass(ShortUrl);