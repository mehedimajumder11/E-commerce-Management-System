export type UserRole = "customer" | "manager" | "rider" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string | null;
}

export interface CartItem {
  id: number;
  quantity: number;
  product: Product;
}

export interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  product?: Product;
}

export interface Order {
  id: number;
  totalPrice: number;
  status: string;
  shippingAddress: string;
  customer?: User;
  items?: OrderItem[];
}

export interface ApiError {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
  message?: string;
}
