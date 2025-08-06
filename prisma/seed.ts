import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Crear usuarios
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@inventory.com' },
    update: {},
    create: {
      email: 'admin@inventory.com',
      password: hashedPassword,
      name: 'Administrador del Sistema',
      role: 'ADMIN',
    },
  });

  const managerUser = await prisma.user.upsert({
    where: { email: 'manager@inventory.com' },
    update: {},
    create: {
      email: 'manager@inventory.com',
      password: hashedPassword,
      name: 'Gerente de Inventario',
      role: 'MANAGER',
    },
  });

  const regularUser = await prisma.user.upsert({
    where: { email: 'user@inventory.com' },
    update: {},
    create: {
      email: 'user@inventory.com',
      password: hashedPassword,
      name: 'Usuario Regular',
      role: 'USER',
    },
  });

  console.log('✅ Usuarios creados');

  // Crear inventarios
  const warehouseInventory = await prisma.inventory.create({
    data: {
      name: 'Almacén Principal',
      description: 'Almacén principal de la empresa',
      location: 'Edificio A, Nivel 1',
      status: 'ACTIVE',
      userId: adminUser.id,
    },
  });

  const officeInventory = await prisma.inventory.create({
    data: {
      name: 'Inventario de Oficina',
      description: 'Artículos de oficina y suministros',
      location: 'Edificio B, Piso 2',
      status: 'ACTIVE',
      userId: managerUser.id,
    },
  });

  const maintenanceInventory = await prisma.inventory.create({
    data: {
      name: 'Inventario de Mantenimiento',
      description: 'Herramientas y equipos de mantenimiento',
      location: 'Taller de Mantenimiento',
      status: 'ACTIVE',
      userId: regularUser.id,
    },
  });

  console.log('✅ Inventarios creados');

  // Crear artículos para el almacén principal
  const warehouseArticles = [
    {
      name: 'Laptop Dell XPS 13',
      description: 'Laptop de alta gama para desarrollo',
      sku: 'LAP-DELL-XPS13-001',
      barcode: '7891234567890',
      category: 'Electrónicos',
      brand: 'Dell',
      model: 'XPS 13',
      unit: 'PIEZA',
      price: 1299.99,
      cost: 1100.00,
      stock: 15,
      minStock: 5,
      maxStock: 50,
      weight: 1.2,
      dimensions: '30x20x1.5',
      color: 'Plata',
      material: 'Aluminio',
      supplier: 'Dell Technologies',
      supplierCode: 'DELL-XPS13-2024',
      notes: 'Incluye garantía de 3 años',
      status: 'ACTIVE',
      inventoryId: warehouseInventory.id,
    },
    {
      name: 'Monitor Samsung 27"',
      description: 'Monitor LED Full HD',
      sku: 'MON-SAMS-27-001',
      barcode: '7891234567891',
      category: 'Electrónicos',
      brand: 'Samsung',
      model: 'LS27F350FHLXZA',
      unit: 'PIEZA',
      price: 299.99,
      cost: 250.00,
      stock: 25,
      minStock: 10,
      maxStock: 100,
      weight: 4.5,
      dimensions: '61x36x18',
      color: 'Negro',
      material: 'Plástico',
      supplier: 'Samsung Electronics',
      supplierCode: 'SAMS-27LED-2024',
      notes: 'Resolución 1920x1080',
      status: 'ACTIVE',
      inventoryId: warehouseInventory.id,
    },
    {
      name: 'Teclado Mecánico Logitech',
      description: 'Teclado mecánico con switches Cherry MX',
      sku: 'TEC-LOGI-MECH-001',
      barcode: '7891234567892',
      category: 'Periféricos',
      brand: 'Logitech',
      model: 'G Pro X',
      unit: 'PIEZA',
      price: 149.99,
      cost: 120.00,
      stock: 30,
      minStock: 15,
      maxStock: 75,
      weight: 0.8,
      dimensions: '44x13x3',
      color: 'Negro',
      material: 'Plástico ABS',
      supplier: 'Logitech',
      supplierCode: 'LOGI-GPROX-2024',
      notes: 'Switches Cherry MX Blue',
      status: 'ACTIVE',
      inventoryId: warehouseInventory.id,
    },
  ];

  // Crear artículos para la oficina
  const officeArticles = [
    {
      name: 'Papel A4 500 hojas',
      description: 'Papel blanco tamaño A4',
      sku: 'PAP-A4-500-001',
      barcode: '7891234567893',
      category: 'Papelería',
      brand: 'HP',
      model: 'Premium',
      unit: 'RESMA',
      price: 8.99,
      cost: 6.50,
      stock: 100,
      minStock: 20,
      maxStock: 500,
      weight: 2.5,
      dimensions: '21x29.7x5',
      color: 'Blanco',
      material: 'Papel',
      supplier: 'HP Inc.',
      supplierCode: 'HP-A4-500-2024',
      notes: 'Gramaje 80g/m²',
      status: 'ACTIVE',
      inventoryId: officeInventory.id,
    },
    {
      name: 'Bolígrafos BIC Cristal',
      description: 'Bolígrafos de tinta azul',
      sku: 'BOL-BIC-CRISTAL-001',
      barcode: '7891234567894',
      category: 'Papelería',
      brand: 'BIC',
      model: 'Cristal',
      unit: 'CAJA',
      price: 12.99,
      cost: 8.00,
      stock: 50,
      minStock: 10,
      maxStock: 200,
      weight: 0.3,
      dimensions: '15x8x2',
      color: 'Azul',
      material: 'Plástico',
      supplier: 'BIC',
      supplierCode: 'BIC-CRISTAL-2024',
      notes: 'Caja de 12 unidades',
      status: 'ACTIVE',
      inventoryId: officeInventory.id,
    },
  ];

  // Crear artículos para mantenimiento
  const maintenanceArticles = [
    {
      name: 'Destornillador Phillips',
      description: 'Destornillador Phillips #2',
      sku: 'HER-DEST-PHILLIPS-001',
      barcode: '7891234567895',
      category: 'Herramientas',
      brand: 'Stanley',
      model: 'FatMax',
      unit: 'PIEZA',
      price: 15.99,
      cost: 12.00,
      stock: 20,
      minStock: 5,
      maxStock: 50,
      weight: 0.4,
      dimensions: '25x3x1',
      color: 'Amarillo/Negro',
      material: 'Acero',
      supplier: 'Stanley Black & Decker',
      supplierCode: 'STAN-PHILLIPS-2024',
      notes: 'Mango ergonómico',
      status: 'ACTIVE',
      inventoryId: maintenanceInventory.id,
    },
    {
      name: 'Taladro DeWalt 20V',
      description: 'Taladro inalámbrico 20V',
      sku: 'HER-TAL-DEWALT-001',
      barcode: '7891234567896',
      category: 'Herramientas Eléctricas',
      brand: 'DeWalt',
      model: 'DCD777C2',
      unit: 'PIEZA',
      price: 199.99,
      cost: 160.00,
      stock: 8,
      minStock: 2,
      maxStock: 15,
      weight: 1.8,
      dimensions: '20x8x15',
      color: 'Amarillo/Negro',
      material: 'Plástico/Metal',
      supplier: 'DeWalt',
      supplierCode: 'DEWALT-DCD777-2024',
      notes: 'Incluye batería y cargador',
      status: 'ACTIVE',
      inventoryId: maintenanceInventory.id,
    },
  ];

  // Insertar todos los artículos
  await prisma.article.createMany({
    data: [...warehouseArticles, ...officeArticles, ...maintenanceArticles],
  });

  console.log('✅ Artículos creados');
  console.log('🎉 Seed completado exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 