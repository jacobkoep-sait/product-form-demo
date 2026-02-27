// src/products/types.ts

export type Category = "Games" | "Books" | "Electronics" | "Home";

export type Product = {
  id: string;
  name: string;
  price: number;
  category: Category;
  description: string;
  isPublic: boolean;
  priority: number | null; // Only required when isPublic === true
};

export type ProductFormValues = {
  name: string;
  price: string;
  category: Category;
  description: string;
  isPublic: boolean;
  priority: string;
};
