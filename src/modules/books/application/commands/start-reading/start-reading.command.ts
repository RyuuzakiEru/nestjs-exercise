import { IsUUID, IsNotEmpty } from 'class-validator';

export class StartReadingCommand {
  @IsUUID('4')
  @IsNotEmpty()
  id!: string;
}

