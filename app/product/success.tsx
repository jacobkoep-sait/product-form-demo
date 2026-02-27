// app/(demos)/product/success.tsx

import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function ProductSuccessScreen() {
  const router = useRouter();
  const { id, mode } = useLocalSearchParams<{
    id: string;
    mode: "create" | "edit";
  }>();

  const title = mode === "edit" ? "Product Updated ✅" : "Product Created ✅";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>Product ID: {id}</Text>

      <Pressable
        style={styles.button}
        onPress={() => router.replace("/product/new")}
      >
        <Text style={styles.buttonText}>Create Another</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() =>
          router.replace({ pathname: "/product/[id]", params: { id } })
        }
      >
        <Text style={styles.secondaryButtonText}>Edit This Product</Text>
      </Pressable>
      <Pressable
        style={styles.secondaryButton}
        onPress={() => router.dismissAll()}
      >
        <Text style={styles.secondaryButtonText}>Return to Home</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
  },
  subtitle: {
    color: "#555",
  },
  button: {
    marginTop: 10,
    backgroundColor: "#111",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
  },
  secondaryButton: {
    marginTop: 6,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  secondaryButtonText: {
    fontWeight: "700",
  },
});
