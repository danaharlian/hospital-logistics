import { prisma } from "../client";

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export const createBaseRepository = <T>(modelName: keyof typeof prisma) => {
  const model = prisma[modelName] as any;

  return {
    findById: async (id: string): Promise<T | null> => {
      return model.findUnique({ where: { id } });
    },

    findAll: async (where?: any): Promise<T[]> => {
      return model.findMany({ where, orderBy: { createdAt: "desc" } });
    },

    findPaginated: async (
      params: PaginationParams,
      where?: any
    ): Promise<PaginatedResult<T>> => {
      const { page, pageSize } = params;
      const skip = (page - 1) * pageSize;

      const [data, total] = await Promise.all([
        model.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: "desc" },
        }),
        model.count({ where }),
      ]);

      return {
        data,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    },

    create: async (data: any): Promise<T> => {
      return model.create({ data });
    },

    update: async (id: string, data: any): Promise<T> => {
      return model.update({ where: { id }, data });
    },

    softDelete: async (id: string): Promise<T> => {
      return model.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
    },

    delete: async (id: string): Promise<T> => {
      return model.delete({ where: { id } });
    },

    exists: async (where: any): Promise<boolean> => {
      const count = await model.count({ where });
      return count > 0;
    },
  };
};
