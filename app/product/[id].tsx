// app/(demos)/product/[id].tsx

import { useLocalSearchParams } from "expo-router";
import { ProductFormScreen } from "../../src/products/ProductFormScreen";

export default function EditProductRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProductFormScreen productId={id} />;
}
