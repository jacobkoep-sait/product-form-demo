// src/products/productSchema.ts

import * as Yup from "yup";

export const productSchema = Yup.object({
  name: Yup.string().required("Name is required"),

  price: Yup.string()
    .required("Price is required")
    .test("isValidPrice", "Price must be a number greater than 0", (value) => {
      const n = Number(value);
      return !Number.isNaN(n) && n > 0;
    })
    .test("maxTwoDecimals", "Price can have at most 2 decimals", (value) => {
      if (!value) return false;
      const n = Number(value);
      if (Number.isNaN(n)) return false;
      return Math.round(n * 100) === n * 100;
    }),

  category: Yup.string()
    .oneOf(["Games", "Books", "Electronics", "Home"], "Choose a valid category")
    .required("Category is required"),

  description: Yup.string()
    .min(10, "Description must be at least 10 characters")
    .required("Description is required"),

  isPublic: Yup.boolean().required(),

  priority: Yup.number().when("isPublic", {
    is: true,
    then: (schema) =>
      schema
        .typeError("Priority must be a number")
        .required("Priority is required when Public is on")
        .min(1, "Priority must be at least 1")
        .max(5, "Priority must be at most 5"),
    otherwise: (schema) => schema.notRequired(),
  }),
});
