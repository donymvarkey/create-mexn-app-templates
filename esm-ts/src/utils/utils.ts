import bcrypt from 'bcryptjs';
import { Model } from 'mongoose';

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const getPaginatedData = async <T>(
  model: Model<T>,
  pageNo: number | string = 1,
  size: number | string = 10,
  filter: Record<string, unknown> = {}
): Promise<PaginatedResult<T>> => {
  const page = Math.max(1, parseInt(String(pageNo), 10) || 1);
  const limit = Math.max(1, parseInt(String(size), 10) || 10);
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([model.find(filter).skip(skip).limit(limit), model.countDocuments(filter)]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};
