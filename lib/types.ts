export type Product = {
  id?: string;
  slug: string;
  name: string;
  description?: string;
  specifications?: string;
  price: number | null;
  compareAtPrice?: number | null;
  url: string;
  image: string | null;
  images?: string[];
  discount: number;
  inStock: boolean;
  stock?: number;
  freeShipping: boolean;
  battery: number | null;
  brand: string | null;
  categories: string[];
  subcategory?: string;
  featured?: boolean;
  active?: boolean;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type NavChild = {
  label: string;
  href: string;
  count?: number;
};

export type NavItem = {
  label: string;
  href: string;
  children?: NavChild[];
  external?: boolean;
};

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";
