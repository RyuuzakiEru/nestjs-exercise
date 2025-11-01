import { IsUUID, IsNotEmpty, IsNumber, Min, Max, IsOptional, IsString } from 'class-validator';

export class UpdateProgressCommand {
  @IsUUID('4')
  @IsNotEmpty()
  id!: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  percentage!: number;

  @IsNumber()
  @Min(0)
  currentPage!: number;

  @IsString()
  @IsOptional()
  notes?: string | null;
}

