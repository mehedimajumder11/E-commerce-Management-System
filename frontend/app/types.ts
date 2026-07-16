export type UserRole = "customer" | "manager" | "rider" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  profileImage?: string | null;
  role: UserRole;
  isActive: boolean;
  managerRating?: number | null;
  managerRatingCount?: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string | null;
  averageRating?: number | null;
  ratingCount?: number;
  manager?: User | null;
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
  productRating?: number | null;
  product?: Product;
}

export interface Order {
  id: number;
  totalPrice: number;
  status: string;
  shippingAddress: string;
  paymentMethod: "cash_on_delivery" | "demo_card" | "demo_mobile";
  paymentStatus: string;
  paymentReference?: string | null;
  riderRating?: number | null;
  customer?: User;
  rider?: User | null;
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
