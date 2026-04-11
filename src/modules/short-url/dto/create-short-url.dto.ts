import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUrl, Matches, MaxLength } from 'class-validator';

export class CreateShortUrlDto {
  @ApiProperty({
    example: 'https://www.google.com',
  })
  @IsUrl({}, { message: 'Informe uma URL válida' })
  originalUrl: string;

  @ApiPropertyOptional({
    example: 'meu-link',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9-_]+$/, {
    message: 'O alias deve conter apenas letras, números, hífen e underline',
  })
  customAlias?: string;

  @ApiPropertyOptional({
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  generateQrCode?: boolean;
}