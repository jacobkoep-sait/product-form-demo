// src/products/ProductFormScreen.tsx

import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";

import { FormErrorText } from "../components/FormErrorText";
import {
    fetchProductById,
    getDefaultCategory,
    upsertProduct,
} from "./fakeProducts";
import { productSchema } from "./productSchema";
import type { Category, Product, ProductFormValues } from "./types";

type Props = {
  productId?: string; // If provided -> Edit mode, else Create mode
};

function productToFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    price: String(product.price),
    category: product.category,
    description: product.description,
    isPublic: product.isPublic,
    priority: product.priority === null ? "" : String(product.priority),
  };
}

function createEmptyValues(): ProductFormValues {
  return {
    name: "",
    price: "",
    category: getDefaultCategory(),
    description: "",
    isPublic: false,
    priority: "",
  };
}

export function ProductFormScreen({ productId }: Props) {
  const router = useRouter();
  const isEditMode = Boolean(productId);

  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [initialValues, setInitialValues] =
    useState<ProductFormValues>(createEmptyValues());

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!productId) return;

      setLoading(true);
      setLoadError(null);

      try {
        const product = await fetchProductById(productId);
        if (!cancelled) {
          setInitialValues(productToFormValues(product));
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError("Could not load product.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const title = isEditMode ? "Edit Product" : "Create Product";

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={styles.muted}>Loading product…</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.error}>{loadError}</Text>

        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      validationSchema={productSchema}
      onSubmit={async (values, { setStatus }) => {
        setStatus(undefined);

        try {
          const priceNumber = Number(values.price.replace(",", "."));
          const priorityNumber =
            values.priority.trim() === "" ? null : Number(values.priority);

          const saved = await upsertProduct({
            id: productId,
            name: values.name.trim(),
            price: priceNumber,
            category: values.category,
            description: values.description.trim(),
            isPublic: values.isPublic,
            priority: values.isPublic ? priorityNumber : null,
          });

          router.replace({
            pathname: "/product/success",
            params: { id: saved.id, mode: isEditMode ? "edit" : "create" },
          });
        } catch (err) {
          setStatus("Something went wrong. Please try again.");
        }
      }}
    >
      {({
        values,
        errors,
        touched,
        status,
        isSubmitting,
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
      }) => (
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>

          {/* Global error */}
          <FormErrorText
            message={typeof status === "string" ? status : undefined}
          />

          {/* Name */}
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Card Sleeves"
            value={values.name}
            onChangeText={handleChange("name")}
            onBlur={handleBlur("name")}
          />
          <FormErrorText message={touched.name ? errors.name : undefined} />

          {/* Price */}
          <Text style={styles.label}>Price</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 19.99"
            keyboardType="decimal-pad"
            value={values.price}
            onChangeText={handleChange("price")}
            onBlur={handleBlur("price")}
          />
          <FormErrorText
            message={
              touched.price ? (errors.price as string | undefined) : undefined
            }
          />

          {/* Category (Picker -> setFieldValue) */}
          <Text style={styles.label}>Category</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={values.category}
              onValueChange={(value) =>
                setFieldValue("category", value as Category)
              }
            >
              <Picker.Item label="Games" value="Games" />
              <Picker.Item label="Books" value="Books" />
              <Picker.Item label="Electronics" value="Electronics" />
              <Picker.Item label="Home" value="Home" />
            </Picker>
          </View>
          <FormErrorText
            message={
              touched.category
                ? (errors.category as string | undefined)
                : undefined
            }
          />

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Write a short description…"
            multiline
            value={values.description}
            onChangeText={handleChange("description")}
            onBlur={handleBlur("description")}
          />
          <FormErrorText
            message={touched.description ? errors.description : undefined}
          />

          {/* isPublic (Switch -> setFieldValue) */}
          <View style={styles.row}>
            <Text style={styles.label}>Public</Text>
            <Switch
              value={values.isPublic}
              onValueChange={(value) => {
                setFieldValue("isPublic", value);
                if (!value) {
                  setFieldValue("priority", ""); // Clear priority when it becomes not required
                }
              }}
            />
          </View>

          {/* Priority (conditionally required when isPublic is true) */}
          {values.isPublic && (
            <>
              <Text style={styles.label}>Priority (1–5)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 3"
                keyboardType="number-pad"
                value={values.priority}
                onChangeText={(text) => setFieldValue("priority", text)}
                onBlur={handleBlur("priority")}
              />
              <FormErrorText
                message={
                  touched.priority
                    ? (errors.priority as string | undefined)
                    : undefined
                }
              />
            </>
          )}

          <Pressable
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            disabled={isSubmitting}
            onPress={() => handleSubmit()}
          >
            {isSubmitting ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.buttonText}>
                {isEditMode ? "Save Changes" : "Create Product"}
              </Text>
            )}
          </Pressable>

          <Pressable style={styles.link} onPress={() => router.back()}>
            <Text style={styles.linkText}>Cancel</Text>
          </Pressable>
        </View>
      )}
    </Formik>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 10,
  },
  center: {
    flex: 1,
    padding: 16,
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  muted: {
    color: "#666",
  },
  error: {
    color: "crimson",
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
  },
  row: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  button: {
    marginTop: 12,
    backgroundColor: "#111",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
  },
  link: {
    marginTop: 6,
    alignItems: "center",
    paddingVertical: 8,
  },
  linkText: {
    color: "#333",
    textDecorationLine: "underline",
  },
});
