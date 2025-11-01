import { Controller, Put, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { StartReadingCommand } from '../../../application/commands/start-reading/start-reading.command';

@Controller('books')
export class StartReadingController {
  constructor(private readonly commandBus: CommandBus) {}

  @Put(':id/start-reading')
  @HttpCode(HttpStatus.NO_CONTENT)
  async startReading(@Param('id') id: string): Promise<void> {
    const command = new StartReadingCommand();
    command.id = id;
    await this.commandBus.execute(command);
  }
}

