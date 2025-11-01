import { Controller, Delete, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { RemoveBookCommand } from '../../../application/commands/remove-book/remove-book.command';

@Controller('books')
export class DeleteBookController {
  constructor(private readonly commandBus: CommandBus) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteBook(@Param('id') id: string): Promise<void> {
    const command = new RemoveBookCommand();
    command.id = id;
    await this.commandBus.execute(command);
  }
}

