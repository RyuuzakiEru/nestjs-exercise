import { IsOptional, IsEnum } from 'class-validator';

export enum SortField {
  TITLE = 'title',
  AUTHOR = 'author',
  ADDED_AT = 'addedAt',
  COMPLETED_AT = 'completedAt',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class ListBooksSortDto {
  @IsOptional()
  @IsEnum(SortField)
  sortBy?: SortField = SortField.ADDED_AT;

  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.DESC;
}

