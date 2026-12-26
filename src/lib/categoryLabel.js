// Category names as shown to customers. The stored names stay unchanged.
const LABELS = { salad: "Salad", deserts: "Desserts", "pure-veg": "Pure Veg" };

export const categoryLabel = (name = "") => LABELS[name.trim().toLowerCase()] || name.trim();
