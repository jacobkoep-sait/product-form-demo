// app/(demos)/product/index.tsx

import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useIsFocused } from "@react-navigation/native";
import { fetchProducts } from "../src/products/fakeProducts";
import type { Product } from "../src/products/types";

export default function ProductHomeScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // simple loader
  async function loadProducts() {
    try {
      setError(null);
      console.log("fetching products");
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      setError("Could not load products.");
    } finally {
      setLoading(false);
    }
  }

  // initial load
  useEffect(() => {
    if (!isFocused) return;
    loadProducts();
    //}, []);
  }, [isFocused]);

  // pull-to-refresh
  async function onRefresh() {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={styles.muted}>Loading products…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Products</Text>
        <Text style={styles.error}>{error}</Text>

        <Pressable style={styles.button} onPress={loadProducts}>
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.headerRow}>
        <Text style={styles.title}>Products</Text>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/product/new")}
        >
          <Text style={styles.buttonText}>Create</Text>
        </Pressable>
      </View>

      {products.length === 0 ? (
        <Text style={styles.muted}>
          No products yet. Tap Create to add one.
        </Text>
      ) : (
        <View style={styles.list}>
          {products.map((p) => (
            <Pressable
              key={p.id}
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/product/[id]",
                  params: { id: p.id },
                })
              }
            >
              <View style={styles.cardTopRow}>
                <Text style={styles.cardTitle}>{p.name}</Text>
                <Text style={styles.badge}>
                  {p.isPublic ? "Public" : "Private"}
                </Text>
              </View>

              <Text style={styles.cardMeta}>
                {p.category} • ${p.price.toFixed(2)}
                {p.isPublic && p.priority !== null
                  ? ` • Priority ${p.priority}`
                  : ""}
              </Text>

              <Text style={styles.cardSub}>Tap to edit</Text>
            </Pressable>
          ))}
        </View>
      )}

      <Pressable
        style={styles.link}
        onPress={() => router.push("/product/new")}
      >
        <Text style={styles.linkText}>Create a new product</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  center: {
    flex: 1,
    padding: 16,
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
  },
  muted: {
    color: "#666",
  },
  error: {
    color: "crimson",
    fontSize: 14,
  },
  list: {
    gap: 10,
  },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    flexShrink: 1,
  },
  badge: {
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  cardMeta: {
    color: "#444",
  },
  cardSub: {
    color: "#777",
    fontSize: 12,
  },
  button: {
    backgroundColor: "#111",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
  },
  link: {
    marginTop: 8,
    alignItems: "center",
    paddingVertical: 10,
  },
  linkText: {
    textDecorationLine: "underline",
    color: "#333",
    fontWeight: "600",
  },
});
