export { prisma } from "./client"; // exports instance of prisma
export * from "../generated/prisma/client"; // exports generated types from prisma

// Domain exports
export * from "./domain/stock-strategy";

// Repository exports
export * from "./repositories/base.repository";
export * from "./repositories/item.repository";
export * from "./repositories/stock.repository";
export * from "./repositories/requisition.repository";
