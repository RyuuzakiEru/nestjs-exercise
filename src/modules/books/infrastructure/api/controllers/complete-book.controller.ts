import { Controller, Put, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CompleteBookCommand } from '../../../application/commands/complete-book/complete-book.command';

@Controller('books')
export class CompleteBookController {
  constructor(private readonly commandBus: CommandBus) {}

  @Put(':id/complete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async completeBook(@Param('id') id: string): Promise<void> {
    const command = new CompleteBookCommand();
    command.id = id;
    await this.commandBus.execute(command);
  }
}

