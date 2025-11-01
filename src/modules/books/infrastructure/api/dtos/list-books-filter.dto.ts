import { IsOptional, IsEnum, IsString, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { BookStatus } from '../../../domain/entities/book-status.enum';

export class ListBooksFilterDto {
  @IsOptional()
  @IsEnum(BookStatus)
  status?: BookStatus;

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  addedAfter?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  addedBefore?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  completedAfter?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  completedBefore?: Date;
}

