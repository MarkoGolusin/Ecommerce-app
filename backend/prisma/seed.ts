
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { products } from '../../frontend/src/data/products.ts';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not configured');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding Shop database...');

  // Create categories
  const categoryNames = [
    ...new Set(products.map((product) => product.category)),
  ];

  for (const name of categoryNames) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // Insert or update products
  for (const product of products) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { name: product.category },
    });

    const productData = {
      name: product.name,
      categoryId: category.id,
      price: product.price,
      rating: product.rating,
      reviews: product.reviews,
      image: product.image,
      images: product.images ?? [],
      description: product.description,
      ...(product.originalPrice !== undefined && {
        originalPrice: product.originalPrice,
      }),
      ...(product.badge !== undefined && {
        badge: product.badge,
      }),
    };

    await prisma.product.upsert({
      where: { id: product.id },
      update: productData,
      create: {
        id: product.id,
        ...productData,
      },
    });
  }

  console.log(`Successfully seeded ${products.length} products!`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
