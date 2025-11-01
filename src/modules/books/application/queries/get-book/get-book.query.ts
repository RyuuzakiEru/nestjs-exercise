import { IsUUID, IsNotEmpty } from 'class-validator';

export class GetBookQuery {
  @IsUUID('4')
  @IsNotEmpty()
  id!: string;
}

