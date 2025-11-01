import { IsUUID, IsNotEmpty } from 'class-validator';

export class RemoveBookCommand {
  @IsUUID('4')
  @IsNotEmpty()
  id!: string;
}

