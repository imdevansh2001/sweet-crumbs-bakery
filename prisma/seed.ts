import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing from .env");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

type SeedVariant = [label: string, eggType: "EGG" | "EGGLESS", rupees: number];

type SeedProduct = {
  category: string;
  name: string;
  slug: string;
  description: string;
  ingredients: string;
  allergens: string;
  featured?: boolean;
  variants: SeedVariant[];
  flavors?: [label: string, extraRupees: number][];
};

const categories = [
  ["Cakes", "cakes"],
  ["Cupcakes", "cupcakes"],
  ["Cookies", "cookies"],
  ["Brownies", "brownies"],
  ["Pastries", "pastries"],
  ["Breads", "breads"],
];

const products: SeedProduct[] = [
  {
    category: "cakes",
    name: "Chocolate Truffle Cake",
    slug: "chocolate-truffle-cake",
    description: "Soft chocolate cake with smooth truffle icing.",
    ingredients: "Flour, sugar, cocoa, butter, cream; egg in the egg version",
    allergens: "Wheat, milk; egg in the egg version",
    featured: true,
    variants: [
      ["500 g", "EGG", 749],
      ["500 g", "EGGLESS", 799],
      ["1 kg", "EGG", 1399],
      ["1 kg", "EGGLESS", 1499],
    ],
    flavors: [
      ["Classic chocolate", 0],
      ["Hazelnut (contains nuts)", 100],
    ],
  },
  {
    category: "cupcakes",
    name: "Vanilla Rose Cupcake",
    slug: "vanilla-rose-cupcake",
    description: "Vanilla cupcake with light rose icing.",
    ingredients: "Flour, sugar, milk, butter, vanilla, rose",
    allergens: "Wheat, milk",
    featured: true,
    variants: [["1 piece", "EGGLESS", 110]],
  },
  {
    category: "pastries",
    name: "Butter Croissant",
    slug: "butter-croissant",
    description: "Crisp, buttery layers.",
    ingredients: "Flour, butter, milk, yeast, egg, sugar, salt",
    allergens: "Wheat, milk, egg",
    featured: true,
    variants: [["1 piece", "EGG", 120]],
  },
  {
    category: "brownies",
    name: "Walnut Brownie",
    slug: "walnut-brownie",
    description: "Fudgy brownie with walnuts.",
    ingredients: "Flour, cocoa, butter, sugar, walnuts",
    allergens: "Wheat, milk, walnuts",
    variants: [["1 piece", "EGGLESS", 95]],
  },
  {
    category: "cookies",
    name: "Choco Chip Cookies",
    slug: "choco-chip-cookies",
    description: "Crunchy cookies with chocolate chips.",
    ingredients: "Flour, butter, sugar, chocolate chips",
    allergens: "Wheat, milk, soy",
    variants: [["Pack of 6", "EGGLESS", 180]],
  },
  {
    category: "breads",
    name: "Whole Wheat Loaf",
    slug: "whole-wheat-loaf",
    description: "Everyday whole wheat bread.",
    ingredients: "Whole wheat flour, water, yeast, oil, salt",
    allergens: "Wheat",
    variants: [["400 g", "EGGLESS", 90]],
  },
];

async function main() {
  for (const [sortOrder, [name, slug]] of categories.entries()) {
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug, sortOrder },
    });
  }

  // Existing rows are left alone, so running this twice is safe.
  for (const item of products) {
    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        ingredients: item.ingredients,
        allergens: item.allergens,
        isFeatured: item.featured ?? false,
        category: { connect: { slug: item.category } },
        variants: {
          create: item.variants.map(([label, eggType, rupees]) => ({
            label,
            eggType,
            pricePaise: rupees * 100,
            stock: 20,
            inventoryRecords: { create: { change: 20, reason: "RESTOCK" } },
          })),
        },
        customizations: {
          create: (item.flavors ?? []).map(([label, extraRupees]) => ({
            group: "Flavor",
            label,
            extraPaise: extraRupees * 100,
          })),
        },
      },
    });
  }

  // Sample delivery areas.
  for (const [pinCode, area] of [
    ["411001", "Pune Camp"],
    ["411004", "Deccan Gymkhana"],
    ["411038", "Kothrud"],
  ]) {
    await prisma.deliveryPinCode.upsert({
      where: { pinCode },
      update: {},
      create: { pinCode, area, chargePaise: 5000 },
    });
  }

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: "PERCENT",
      value: 10,
      maxDiscountPaise: 15000,
      minOrderPaise: 30000,
    },
  });

  console.log(
    `Products: ${await prisma.product.count()}, variants: ${await prisma.productVariant.count()}, PIN codes: ${await prisma.deliveryPinCode.count()}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
