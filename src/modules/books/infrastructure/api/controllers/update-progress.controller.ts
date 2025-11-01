import {
  Controller,
  Patch,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UpdateProgressCommand } from '../../../application/commands/update-progress/update-progress.command';

@Controller('books')
export class UpdateProgressController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id/progress')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async updateProgress(
    @Param('id') id: string,
    @Body() body: Omit<UpdateProgressCommand, 'id'>,
  ): Promise<void> {
    const command = new UpdateProgressCommand();
    command.id = id;
    command.percentage = body.percentage;
    command.currentPage = body.currentPage;
    command.notes = body.notes;
    await this.commandBus.execute(command);
  }
}

