import { PrismaClient } from './generated/prisma/default.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Connect using your working direct string
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const dummyUsers = [
  { id: 1, name: "John Doe", email: "john.doe@example.com", password: "$2b$10$Ep7GxqW82t9JOm23v8O8uepM34BfVb/8N/1234567890abcdefg", userType: "user" },
  { id: 2, name: "Jane Smith", email: "jane.smith@example.com", password: "$2b$10$X87FvqW92t9KOm24v9O9uepM35BfVb/9N/0987654321fedcba", userType: "user" },
  { id: 3, name: "Alex Jones", email: "alex.jones@example.com", password: "$2b$10$Y98GwqW03t0LOm25v0O0uepM36BfVb/0N/abcdef1234567890", userType: "user" },
  { id: 4, name: "Emily Brown", email: "emily.brown@example.com", password: "$2b$10$Z09HxqW14t1MOm26v1O1uepM37BfVb/1N/fedcba0987654321", userType: "user" },
  { id: 5, name: "Michael Green", email: "michael.green@example.com", password: "$2b$10$A10IyrW25t2NOm27v2O2uepM38BfVb/2N/1029384756abcdef", userType: "user" }
];
const dummyProducts = [
  {
    id: 1, // Using string UUID format as defined in our original schema
    name: "Custom Leather Monogram Keyring",
    description: "Handcrafted premium leather keyring with custom gold-foil initials.",
    price: 15, 
    stock_quantity: 50,
    is_published: true,
    image_url: "https://example.com/images/leather-keyring.jpg"
  },
  {
    id: 2,
    name: "Luxury Birthday Gift Box Set",
    description: "A curated gift box containing a scented candle, custom mug, and greeting card.",
    price: 45,
    stock_quantity: 20,
    is_published: false,
    image_url: "https://example.com/images/gift-box.jpg"
  }
];
async function main() {
 // 1. Seed Users
  console.log('Syncing users...');
  for (const user of dummyUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  // 2. Seed Products
  console.log('Syncing products...');
  for (const product of dummyProducts) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {
        name: product.name,
        description: product.description,
        price: product.price,
        stock_quantity: product.stock_quantity,
        is_published: product.is_published,
        image_url: product.image_url
      },
      create: product,
    });
  }

  console.log('Seeding finished perfectly! 🚀');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await pool.end();
  });