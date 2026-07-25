import { users, type User, type InsertUser, products, type Product, type InsertProduct, categories, type Category, type InsertCategory, reviews, type Review, type InsertReview, orders, type Order, type InsertOrder, orderItems, type OrderItem, type InsertOrderItem } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

// Modify the interface with any CRUD methods
// you might need
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined>;
  
  // Product methods
  getProducts(): Promise<Product[]>;
  getProductById(id: number): Promise<Product | undefined>;
  getProductsByCategory(categoryId: number): Promise<Product[]>;
  getFeaturedProducts(): Promise<Product[]>;
  getNewProducts(): Promise<Product[]>;
  getBestsellerProducts(): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, productData: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;
  searchProducts(query: string): Promise<Product[]>;
  
  // Category methods
  getCategories(): Promise<Category[]>;
  getCategoryById(id: number): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, categoryData: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;
  
  // Review methods
  getReviewsByProduct(productId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  deleteReview(id: number): Promise<boolean>;
  
  // Order methods
  getOrders(): Promise<Order[]>;
  getOrderById(id: number): Promise<Order | undefined>;
  getOrdersByUser(userId: number): Promise<Order[]>;
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order | undefined>;
  
  // Order item methods
  getOrderItems(orderId: number): Promise<OrderItem[]>;
  
  // Session store
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private products: Map<number, Product>;
  private categories: Map<number, Category>;
  private reviews: Map<number, Review>;
  private orders: Map<number, Order>;
  private orderItems: Map<number, OrderItem>;
  
  userCurrentId: number;
  productCurrentId: number;
  categoryCurrentId: number;
  reviewCurrentId: number;
  orderCurrentId: number;
  orderItemCurrentId: number;
  
  sessionStore: session.SessionStore;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.categories = new Map();
    this.reviews = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    
    this.userCurrentId = 1;
    this.productCurrentId = 1;
    this.categoryCurrentId = 1;
    this.reviewCurrentId = 1;
    this.orderCurrentId = 1;
    this.orderItemCurrentId = 1;
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
    
    // Add initial categories
    this.initializeData();
  }
  
  private initializeData() {
    // Add users with simple password hashing for the demo
    // In a real app, we would use scrypt as in the auth.ts file
    const users = [
      {
        username: 'user',
        email: 'user@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
        isAdmin: false,
      },
      {
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        address: '456 Admin St',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94102',
        country: 'USA',
        isAdmin: true,
      }
    ];

    // Create users with a simple hashing format that works with the auth.ts comparePasswords function
    users.forEach(user => {
      const { password, ...userData } = user;
      // Create a simple hash format (password.salt) for the demo
      const salt = 'demosalt12345';
      const hashedPassword = `${password}.${salt}`;
      this.createUser({ ...userData, password: hashedPassword });
    });
    
    // Add categories
    const categories = [
      { 
        name: 'Electronics', 
        description: 'Electronic devices and gadgets', 
        icon: 'laptop',
        imageUrl: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80'
      },
      { 
        name: 'Fashion', 
        description: 'Clothing and accessories', 
        icon: 'tshirt',
        imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?ixlib=rb-4.0.3&auto=format&fit=crop&w=1171&q=80'
      },
      { 
        name: 'Home & Living', 
        description: 'Furniture and home decor', 
        icon: 'home',
        imageUrl: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?ixlib=rb-4.0.3&auto=format&fit=crop&w=1287&q=80'
      },
      { 
        name: 'Shoes', 
        description: 'Footwear for all occasions', 
        icon: 'shoe-prints',
        imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&auto=format&fit=crop&w=1112&q=80'
      }
    ];
    
    categories.forEach(cat => this.createCategory(cat));
    
    // Add products
    const products = [
      {
        name: 'Wireless Headphones with Noise Cancellation',
        description: 'Premium wireless headphones with active noise cancellation for an immersive audio experience.',
        price: 199.99,
        discountPrice: 149.99,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        stock: 50,
        categoryId: 1,
        featured: true,
        isNew: false,
        isBestseller: true
      },
      {
        name: 'Vintage Polaroid Camera',
        description: 'Capture memories in an instant with this classic polaroid camera.',
        price: 149.99,
        imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        stock: 25,
        categoryId: 1,
        featured: true,
        isNew: false,
        isBestseller: false
      },
      {
        name: 'Smart Watch Series 5',
        description: 'Stay connected with this advanced smartwatch featuring health monitoring and app support.',
        price: 249.99,
        imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        stock: 35,
        categoryId: 1,
        featured: true,
        isNew: true,
        isBestseller: false
      },
      {
        name: 'Ultra Boost Running Shoes',
        description: 'Premium running shoes with energy-returning boost technology for maximum comfort.',
        price: 129.99,
        imageUrl: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        stock: 60,
        categoryId: 4,
        featured: true,
        isNew: false,
        isBestseller: false
      },
      {
        name: 'Portable Bluetooth Speaker',
        description: 'High-quality portable speaker with 360° sound and 12-hour battery life.',
        price: 89.99,
        imageUrl: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        stock: 45,
        categoryId: 1,
        featured: false,
        isNew: false,
        isBestseller: true
      },
      {
        name: 'Designer Tote Bag',
        description: 'Stylish and spacious tote bag perfect for everyday use.',
        price: 79.99,
        imageUrl: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?ixlib=rb-4.0.3&auto=format&fit=crop&w=774&q=80',
        stock: 30,
        categoryId: 2,
        featured: false,
        isNew: true,
        isBestseller: false
      },
      {
        name: 'Modern Coffee Table',
        description: 'Elegant coffee table with sleek design to complement any living space.',
        price: 199.99,
        imageUrl: 'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2071&q=80',
        stock: 15,
        categoryId: 3,
        featured: false,
        isNew: false,
        isBestseller: true
      },
      {
        name: 'Stylish Sunglasses',
        description: 'UV protected sunglasses with trendy frames.',
        price: 59.99,
        imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1160&q=80',
        stock: 55,
        categoryId: 2,
        featured: false,
        isNew: true,
        isBestseller: false
      }
    ];
    
    products.forEach(prod => this.createProduct(prod));
  }

  // User methods implementation
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userCurrentId++;
    const createdAt = new Date();
    const user: User = { ...insertUser, id, createdAt };
    this.users.set(id, user);
    return user;
  }
  
  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  // Product methods implementation
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }
  
  async getProductById(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }
  
  async getProductsByCategory(categoryId: number): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.categoryId === categoryId,
    );
  }
  
  async getFeaturedProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.featured,
    );
  }
  
  async getNewProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.isNew,
    );
  }
  
  async getBestsellerProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.isBestseller,
    );
  }
  
  async createProduct(product: InsertProduct): Promise<Product> {
    const id = this.productCurrentId++;
    const createdAt = new Date();
    const newProduct: Product = { ...product, id, createdAt };
    this.products.set(id, newProduct);
    return newProduct;
  }
  
  async updateProduct(id: number, productData: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...productData };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }
  
  async deleteProduct(id: number): Promise<boolean> {
    return this.products.delete(id);
  }
  
  async searchProducts(query: string): Promise<Product[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.products.values()).filter(
      (product) => 
        product.name.toLowerCase().includes(lowercaseQuery) ||
        product.description.toLowerCase().includes(lowercaseQuery)
    );
  }
  
  // Category methods implementation
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }
  
  async getCategoryById(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }
  
  async createCategory(category: InsertCategory): Promise<Category> {
    const id = this.categoryCurrentId++;
    const newCategory: Category = { ...category, id };
    this.categories.set(id, newCategory);
    return newCategory;
  }
  
  async updateCategory(id: number, categoryData: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    
    const updatedCategory = { ...category, ...categoryData };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }
  
  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }
  
  // Review methods implementation
  async getReviewsByProduct(productId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(
      (review) => review.productId === productId,
    );
  }
  
  async createReview(review: InsertReview): Promise<Review> {
    const id = this.reviewCurrentId++;
    const createdAt = new Date();
    const newReview: Review = { ...review, id, createdAt };
    this.reviews.set(id, newReview);
    return newReview;
  }
  
  async deleteReview(id: number): Promise<boolean> {
    return this.reviews.delete(id);
  }
  
  // Order methods implementation
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }
  
  async getOrderById(id: number): Promise<Order | undefined> {
    return this.orders.get(id);
  }
  
  async getOrdersByUser(userId: number): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(
      (order) => order.userId === userId,
    );
  }
  
  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    const id = this.orderCurrentId++;
    const createdAt = new Date();
    const updatedAt = new Date();
    const newOrder: Order = { ...order, id, createdAt, updatedAt };
    this.orders.set(id, newOrder);
    
    // Create order items
    items.forEach(item => {
      const itemId = this.orderItemCurrentId++;
      const orderItem: OrderItem = { ...item, id, orderId: id };
      this.orderItems.set(itemId, orderItem);
      
      // Update product stock
      const product = this.products.get(item.productId);
      if (product) {
        const updatedStock = Math.max(0, product.stock - item.quantity);
        this.updateProduct(product.id, { stock: updatedStock });
      }
    });
    
    return newOrder;
  }
  
  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    
    const updatedAt = new Date();
    const updatedOrder = { ...order, status: status as any, updatedAt };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }
  
  // Order item methods implementation
  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(
      (item) => item.orderId === orderId,
    );
  }
}

import { MongoStorage } from "./mongo-storage";
export const storage = new MongoStorage();
// export const storage = new MemStorage();
export const storage = new MemStorage();
