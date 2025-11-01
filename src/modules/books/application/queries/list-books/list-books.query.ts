import { ListBooksFilterDto } from '../../../infrastructure/api/dtos/list-books-filter.dto';
import { ListBooksSortDto } from '../../../infrastructure/api/dtos/list-books-sort.dto';

export class ListBooksQuery {
  page?: number = 1;
  limit?: number = 10;
  filters?: ListBooksFilterDto;
  sort?: ListBooksSortDto;
}

