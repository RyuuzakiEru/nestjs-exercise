import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IBookRepository } from '../../../domain/repositories/book-repository.interface';
import { Book } from '../../../domain/entities/book';
import { BookEntity } from '../entities/book.entity';
import { BookMapper } from '../mappers/book.mapper';

@Injectable()
export class BookRepository implements IBookRepository {
  constructor(
    @InjectRepository(BookEntity)
    private readonly typeOrmRepository: Repository<BookEntity>,
  ) {}

  async save(book: Book): Promise<void> {
    const entity = BookMapper.toEntity(book);
    await this.typeOrmRepository.save(entity);
  }

  async findById(id: string): Promise<Book | null> {
    const entity = await this.typeOrmRepository.findOne({
      where: { id },
    });
    return entity ? BookMapper.toDomain(entity) : null;
  }

  async findByIsbn(isbn: string): Promise<Book | null> {
    const entity = await this.typeOrmRepository.findOne({
      where: { isbn },
    });
    return entity ? BookMapper.toDomain(entity) : null;
  }

  async findAll(): Promise<Book[]> {
    const entities = await this.typeOrmRepository.find();
    return entities.map((entity) => BookMapper.toDomain(entity));
  }

  async delete(id: string): Promise<void> {
    await this.typeOrmRepository.delete(id);
  }
}

