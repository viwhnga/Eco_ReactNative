// Định nghĩa các kiểu dữ liệu dùng chung cho toàn bộ dự án

export interface User {
  id: number;
  username: string;
  password?: string;
  role: 'admin' | 'user';
  img?: string; // ĐÃ CẬP NHẬT: trường ảnh đại diện
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  img: string;
  categoryId: number;
  categoryName?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

// Định nghĩa chi tiết sản phẩm trong đơn hàng
export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
}

// ĐÃ CẬP NHẬT: Danh sách trạng thái đơn hàng nâng cao
export type OrderStatus = 'new' | 'confirmed' | 'processing' | 'shipping' | 'completed' | 'waiting_payment' | 'cancelled' | 'returned';

export interface Order {
  id: number;
  userId: number;
  totalPrice: number;
  orderDate: string;
  status: OrderStatus; // ĐÃ CẬP NHẬT
  username?: string; 
  items?: OrderItem[]; 
}

export type RootStackParamList = {
  AuthStack: undefined;
  UserTab: {user: User} | undefined;
  AdminTab: {user: User};
  ProductDetail: {product: Product; user?: User};
  ProductsByCategory: {categoryId: number; categoryName: string; user?: User};
  OrderHistory: {user: User};

  // Admin screens
  AdminDashboard: {user: User};
  UserManagement: undefined;
  CategoryManagement: undefined;
  ProductManagement: undefined;
  OrderManagement: undefined;
  Login: undefined;
  Signup: undefined;
};