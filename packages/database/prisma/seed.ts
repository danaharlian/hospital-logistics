import "dotenv/config";
import { prisma } from "../src/index";

async function main() {
  console.log("🌱 Starting database seed...");

  // 1. Create Warehouses
  console.log("📦 Creating warehouses...");
  const warehouseATK = await prisma.warehouse.upsert({
    where: { code: "ATK" },
    create: {
      code: "ATK",
      name: "Gudang ATK",
      type: "ATK",
      description: "Gudang Alat Tulis Kantor",
      location: "Lantai 2 Gedung A Manajemen",
    },
    update: {},
  });

  const warehouseCetak = await prisma.warehouse.upsert({
    where: { code: "CETAK" },
    create: {
      code: "CETAK",
      name: "Gudang Cetak & Formulir",
      type: "CETAK",
      description: "Gudang Cetak dan Formulir",
      location: "Lantai 2 Gedung A Manajemen",
    },
    update: {},
  });

  const warehouseIT = await prisma.warehouse.upsert({
    where: { code: "IT" },
    create: {
      code: "IT",
      name: "Gudang Alat IT",
      type: "ALAT_IT",
      description: "Gudang Peralatan IT",
      location: "Lantai 2 Gedung A Manajemen",
    },
    update: {},
  });

  // 2. Create Categories
  console.log("📋 Creating categories...");
  const categoryATK = await prisma.category.upsert({
    where: { code: "ATK" },
    create: {
      code: "ATK",
      name: "Alat Tulis Kantor",
      description: "Kategori untuk alat tulis kantor",
    },
    update: {},
  });

  const categoryCetak = await prisma.category.upsert({
    where: { code: "CETAK" },
    create: {
      code: "CETAK",
      name: "Cetak & Formulir",
      description: "Kategori untuk barang cetak dan formulir",
    },
    update: {},
  });

  const categoryIT = await prisma.category.upsert({
    where: { code: "IT" },
    create: {
      code: "IT",
      name: "Alat IT",
      description: "Kategori untuk peralatan IT",
    },
    update: {},
  });

  // 3. Create Units
  console.log("📏 Creating units...");
  const unitPcs = await prisma.unit.upsert({
    where: { code: "PCS" },
    create: { code: "PCS", name: "Pieces", symbol: "pcs" },
    update: {},
  });

  const unitBox = await prisma.unit.upsert({
    where: { code: "BOX" },
    create: { code: "BOX", name: "Box", symbol: "box" },
    update: {},
  });

  const unitRim = await prisma.unit.upsert({
    where: { code: "RIM" },
    create: { code: "RIM", name: "Rim", symbol: "rim" },
    update: {},
  });

  const unitSet = await prisma.unit.upsert({
    where: { code: "SET" },
    create: { code: "SET", name: "Set", symbol: "set" },
    update: {},
  });

  // 4. Create Brands
  console.log("🏷️ Creating brands...");
  const brandJoyko = await prisma.brand.upsert({
    where: { name: "Joyko" },
    create: { name: "Joyko" },
    update: {},
  });

  const brandPapperline = await prisma.brand.upsert({
    where: { name: "Paperline" },
    create: { name: "Paperline" },
    update: {},
  });

  const brandLogitech = await prisma.brand.upsert({
    where: { name: "Logitech" },
    create: { name: "Logitech" },
    update: {},
  });

  // 5. Create Components (for Cetak/Formulir)
  console.log("🔧 Creating components...");
  const component1 = await prisma.component.upsert({
    where: { code: "5.1.80.40.2.0.1.1" },
    create: {
      code: "5.1.80.40.2.0.1.1",
      name: "Cetak HVS 1F",
      description: "Cetak HVS 1 Form",
    },
    update: {},
  });

  const component2 = await prisma.component.upsert({
    where: { code: "5.1.80.40.2.0.1.2" },
    create: {
      code: "5.1.80.40.2.0.1.2",
      name: "Cetak HVS 2F",
      description: "Cetak HVS 2 Form",
    },
    update: {},
  });

  // 6. Create Departments
  console.log("🏥 Creating departments...");
  const deptIGD = await prisma.department.upsert({
    where: { code: "IGD" },
    create: {
      code: "IGD",
      name: "Instalasi Gawat Darurat",
      description: "Unit Gawat Darurat",
    },
    update: {},
  });

  const deptRawatInap = await prisma.department.upsert({
    where: { code: "RI" },
    create: {
      code: "RI",
      name: "Rawat Inap",
      description: "Unit Rawat Inap",
    },
    update: {},
  });

  // 7. Create Users
  console.log("👤 Creating users...");
  const adminGudang = await prisma.user.upsert({
    where: { email: "admin.atk@hospital.com" },
    create: {
      email: "admin.atk@hospital.com",
      name: "Admin Gudang ATK",
      role: "ADMIN",
      warehouseId: warehouseATK.id,
      accounts: {
        create: {
          accountId: "admin.atk@hospital.com",
          providerId: "credentials",
          password:
            "$2a$10$K8pVZqGhZxF5tJ5pG8qLHuQGqXqW5.pJD3qJGJ8pG8qLHuQGqXqW5", // password: admin123
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    },
    update: {},
  });

  const staffRuangan = await prisma.user.upsert({
    where: { email: "staff.igd@hospital.com" },
    create: {
      email: "staff.igd@hospital.com",
      name: "Staff IGD",
      role: "STAFF",
      departmentId: deptIGD.id,
      accounts: {
        create: {
          accountId: "admin.atk@hospital.com",
          providerId: "credentials",
          password:
            "$2a$10$K8pVZqGhZxF5tJ5pG8qLHuQGqXqW5.pJD3qJGJ8pG8qLHuQGqXqW5", // password: staff123
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    },
    update: {},
  });

  const staffPengadaan = await prisma.user.upsert({
    where: { email: "procurement@hospital.com" },
    create: {
      email: "procurement@hospital.com",
      name: "Staff Pengadaan",
      role: "PROCUREMENT",
      accounts: {
        create: {
          accountId: "admin.atk@hospital.com",
          providerId: "credentials",
          password:
            "$2a$10$K8pVZqGhZxF5tJ5pG8qLHuQGqXqW5.pJD3qJGJ8pG8qLHuQGqXqW5", // password: procurement123
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    },
    update: {},
  });

  // 8. Create Items
  console.log("📦 Creating items...");
  const item1 = await prisma.item.upsert({
    where: { code: "ATK-001" },
    create: {
      code: "ATK-001",
      name: "Pulpen Joyko Hitam",
      description: "Pulpen warna hitam",
      categoryId: categoryATK.id,
      unitId: unitPcs.id,
      brandId: brandJoyko.id,
      warehouseId: warehouseATK.id,
      minStock: 50,
      maxStock: 200,
      stockMethod: "FIFO",
    },
    update: {},
  });

  const item2 = await prisma.item.upsert({
    where: { code: "CETAK-001" },
    create: {
      code: "CETAK-001",
      name: "Kertas HVS A4 80gram",
      description: "Kertas HVS ukuran A4",
      categoryId: categoryCetak.id,
      unitId: unitRim.id,
      brandId: brandPapperline.id,
      warehouseId: warehouseCetak.id,
      componentId: component1.id,
      minStock: 20,
      maxStock: 100,
      stockMethod: "FIFO",
    },
    update: {},
  });

  const item3 = await prisma.item.upsert({
    where: { code: "IT-001" },
    create: {
      code: "IT-001",
      name: "Mouse Logitech M170",
      description: "Mouse wireless",
      categoryId: categoryIT.id,
      unitId: unitPcs.id,
      brandId: brandLogitech.id,
      warehouseId: warehouseIT.id,
      minStock: 10,
      maxStock: 50,
      stockMethod: "FIFO",
    },
    update: {},
  });

  // 9. Create Initial Stocks
  console.log("📊 Creating initial stocks...");
  await prisma.stock.create({
    data: {
      itemId: item1.id,
      warehouseId: warehouseATK.id,
      quantity: 100,
      location: "Rak A-1",
      unitPrice: 2500,
    },
  });

  await prisma.stock.create({
    data: {
      itemId: item2.id,
      warehouseId: warehouseCetak.id,
      quantity: 50,
      location: "Rak B-1",
      unitPrice: 45000,
    },
  });

  await prisma.stock.create({
    data: {
      itemId: item3.id,
      warehouseId: warehouseIT.id,
      quantity: 25,
      location: "Rak C-1",
      unitPrice: 85000,
    },
  });

  // 10. Create Vendors
  console.log("🏪 Creating vendors...");
  await prisma.vendor.upsert({
    where: { code: "VENDOR-001" },
    create: {
      code: "VENDOR-001",
      name: "PT Supplier ATK Indonesia",
      address: "Jl. Sudirman No. 123, Surabaya",
      phone: "031-1234567",
      email: "sales@supplieratk.com",
      contactPerson: "Budi Santoso",
    },
    update: {},
  });

  console.log("✅ Database seed completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
