import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateShortUrlDto } from './create-short-url.dto';

export class UpdateShortUrlDto extends PartialType(CreateShortUrlDto) {
  @ApiPropertyOptional({
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}