export interface PaginationQuery {
  page?: string|number;
  limit?: string|number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sort: Record<string, 'asc' | 'desc'>;
  skip: number;
}

export const getPaginationOptions = (query: PaginationQuery): PaginationOptions => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Number(query.limit) || 10);
  const skip = (page - 1) * limit;

  const sortField = query.sortBy || 'createdAt';
  const sortOrder: 'asc' | 'desc' = query.sortOrder === 'asc' ? 'asc' : 'desc';

  return {
    page,
    limit,
    skip,
    sort: { [sortField]: sortOrder },
  };
};

export const getTotalPages=(totalCount:number,limit:number):number=>{
  return Math.ceil(totalCount / limit)
}