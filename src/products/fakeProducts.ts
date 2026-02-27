// src/products/fakeProducts.ts

import type { Category, Product } from "./types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_CATEGORY: Category = "Games";

let products: Product[] = [
  {
    id: "p1",
    name: "Board Game Organizer",
    price: 24.99,
    category: "Home",
    description: "Keeps everything tidy during game night.",
    isPublic: true,
    priority: 2,
  },
  {
    id: "p2",
    name: "Card Sleeves Pack",
    price: 9.5,
    category: "Games",
    description: "Protects cards from wear.",
    isPublic: false,
    priority: null,
  },
];

function generateId() {
  return `p${Math.random().toString(16).slice(2, 8)}`;
}

export function getDefaultCategory(): Category {
  return DEFAULT_CATEGORY;
}

export async function fetchProductById(id: string): Promise<Product> {
  await sleep(700);

  const found = products.find((p) => p.id === id);
  if (!found) {
    throw new Error("Product not found");
  }

  return found;
}

export async function upsertProduct(
  input: Omit<Product, "id"> & { id?: string },
): Promise<Product> {
  await sleep(900);

  if (input.id) {
    const index = products.findIndex((p) => p.id === input.id);
    if (index === -1) {
      throw new Error("Product not found");
    }

    const updated: Product = { ...input, id: input.id };
    products[index] = updated;
    return updated;
  }

  const created: Product = { ...input, id: generateId() };
  products.unshift(created);
  return created;
}

export async function fetchProducts(): Promise<Product[]> {
  await sleep(400);
  // Return a copy so callers can’t mutate the “database” directly
  return [...products];
}

export async function deleteProduct(id: string): Promise<void> {
  await sleep(400);
  products = products.filter((p) => p.id !== id);
}
