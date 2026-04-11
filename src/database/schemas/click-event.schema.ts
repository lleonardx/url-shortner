import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ShortUrl } from './short-url.schema';

export type ClickEventDocument = HydratedDocument<ClickEvent>;

@Schema({ timestamps: true })
export class ClickEvent {
  @Prop({ type: Types.ObjectId, ref: ShortUrl.name, required: true, index: true })
  shortUrlId: Types.ObjectId;

  @Prop({ type: String, default: null })
  ip: string | null;

  @Prop({ type: String, default: null })
  userAgent: string | null;

  @Prop({ type: String, default: null })
  referrer: string | null;
}

export const ClickEventSchema = SchemaFactory.createForClass(ClickEvent);