import {
    IsBoolean,
    IsHexColor,
    IsNumber,
    IsOptional,
    IsString,
    Max,
    Min,
  } from 'class-validator';
  import { Type } from 'class-transformer';
  
  export class UpdateQrStyleDto {
    @IsOptional()
    @IsHexColor({ message: 'Cor do QR inválida' })
    qrForegroundColor?: string;
  
    @IsOptional()
    @IsHexColor({ message: 'Cor de fundo inválida' })
    qrBackgroundColor?: string;
  
    @IsOptional()
    @IsString()
    qrLogoDataUrl?: string | null;
  
    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'Tamanho da logo inválido' })
    @Min(24, { message: 'O tamanho mínimo da logo é 24' })
    @Max(120, { message: 'O tamanho máximo da logo é 120' })
    qrLogoSize?: number;
  
    @IsOptional()
    @Type(() => Boolean)
    @IsBoolean({ message: 'O campo qrLogoRounded deve ser booleano' })
    qrLogoRounded?: boolean;
  
    @IsOptional()
    @IsString()
    qrPresetName?: string;
  }