import { IsUUID, IsNotEmpty } from 'class-validator';

export class CompleteBookCommand {
  @IsUUID('4')
  @IsNotEmpty()
  id!: string;
}

