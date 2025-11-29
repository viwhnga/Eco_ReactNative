// src/database/db.ts

import SQLite, {SQLiteDatabase} from 'react-native-sqlite-storage';
import {Category, Product, User, OrderStatus} from '../types';

SQLite.enablePromise(true);
let db: SQLiteDatabase | null = null;

export const getDb = async (): Promise<SQLiteDatabase> => {
  if (db) return db;
  db = await SQLite.openDatabase({
    name: 'FinalProject.db',
    location: 'default',
  });
  return db;
};

export const initDatabase = async () => {
  const database = await getDb();
  await database.transaction(tx => {
    // --- 1. XÓA BẢNG CŨ (RESET DATABASE) ---
    tx.executeSql('DROP TABLE IF EXISTS order_items');
    tx.executeSql('DROP TABLE IF EXISTS orders');
    tx.executeSql('DROP TABLE IF EXISTS cart');
    tx.executeSql('DROP TABLE IF EXISTS products');
    tx.executeSql('DROP TABLE IF EXISTS categories');
    tx.executeSql('DROP TABLE IF EXISTS users');

    // --- 2. TẠO BẢNG & DATA USER ---
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT,
        img TEXT  -- ĐÃ SỬA
      );
    `);
    // Tạo 1 Admin và 1 User mẫu
    tx.executeSql(
      "INSERT INTO users (username, password, role, img) VALUES ('admin', '123', 'admin', 'anh10.png')", // ĐÃ SỬA
    );
    tx.executeSql(
      "INSERT INTO users (username, password, role, img) VALUES ('Hang', '1234', 'user', 'anh4.jpg')", // ĐÃ SỬA
    );

    // --- 3. TẠO BẢNG & DATA CATEGORY ---
    tx.executeSql(
      'CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT);',
    );
    tx.executeSql("INSERT INTO categories (id, name) VALUES (1, 'Váy công chúa')");
    tx.executeSql("INSERT INTO categories (id, name) VALUES (2, 'Trang phục truyền thống')");
    tx.executeSql("INSERT INTO categories (id, name) VALUES (3, 'Hanbok')");
    tx.executeSql("INSERT INTO categories (id, name) VALUES (4, 'Hán phục')");
    tx.executeSql("INSERT INTO categories (id, name) VALUES (5, 'Lolita')");


    // --- 4. TẠO BẢNG & DATA PRODUCTS (32 SẢN PHẨM MẪU) ---
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price REAL,
        img TEXT,
        categoryId INTEGER,
        FOREIGN KEY (categoryId) REFERENCES categories(id)
      );
    `);

    // Danh sách 32 sản phẩm mẫu
    // Cat 1: Váy công chúa
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Elsa', 350000, 'congchua1.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Hồng Baby', 320000, 'congchua2.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Aurora', 390000, 'congchua3.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Hồng Bạch Tuyết', 360000, 'congchua4.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Cinderella', 410000, 'congchua5.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Hồng', 330000, 'congchua6.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Xanh Ruby', 380000, 'congchua7.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Xanh Ngọc', 420000, 'congchua8.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Lưới Trắng', 300000, 'congchua9.jpg', 1)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Váy Merida', 370000, 'congchua10.jpg', 1)");


    // Cat 2: Trang phục truyền thống
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Áo dài hồng', 450000, 'truyenthong1.jpg', 2)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Áo dài tím', 420000, 'truyenthong2.jpg', 2)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Áo dài hồng pastel', 480000, 'truyenthong3.jpg', 2)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Áo dài xanh văn cổ điển', 520000, 'truyenthong4.jpg', 2)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Áo bà ba nâu', 390000, 'truyenthong5.jpg', 2)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Áo tứ thân truyền thống', 530000, 'truyenthong6.jpg', 2)");


    // Cat 3: Hanbok
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hanbok truyền thống xanh', 550000, 'hanbok1.jpg', 3)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hanbok đỏ ', 520000, 'hanbok2.jpg', 3)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hanbok tím ', 580000, 'hanbok3.jpg', 3)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hanbok xanh dương', 600000, 'hanbok4.jpg', 3)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hanbok đặc biệt', 630000, 'hanbok5.jpg', 3)");

    // Cat 4: Hán phục
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hán phục cổ trang xanh', 590000, 'hanphuc1.jpg', 4)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hán phục xanh biển', 620000, 'hanphuc2.jpg', 4)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hán phục trắng', 650000, 'hanphuc3.jpg', 4)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hán phục tím cổ điển', 680000, 'hanphuc4.jpg', 4)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Hán phục đỏ truyền thống', 700000, 'hanphuc5.jpg', 4)");

    // Cat 5: Lolita
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Lolita Be Classic', 650000, 'lolita1.jpg', 5)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Lolita Baby Sweet', 690000, 'lolita2.jpg', 5)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Lolita Xanh Gothic', 720000, 'lolita3.jpg', 5)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Lolita Xanh Pastel', 670000, 'lolita4.jpg', 5)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Lolita Đỏ Ruy Băng', 710000, 'lolita5.jpg', 5)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Lolita Hồng Vintage', 640000, 'lolita6.jpg', 5)");
    tx.executeSql("INSERT INTO products (name, price, img, categoryId) VALUES ('Lolita Trắng Lace', 760000, 'lolita7.jpg', 5)");


    // --- 5. TẠO CÁC BẢNG KHÁC (CART, ORDER) ---
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS cart (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        productId INTEGER,
        quantity INTEGER,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (productId) REFERENCES products(id)
      );
    `);

    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        totalPrice REAL,
        orderDate TEXT,
        status TEXT, -- 'new', 'confirmed', 'shipping', 'completed', 'cancelled', etc.
        FOREIGN KEY (userId) REFERENCES users(id)
      );
    `);

    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId INTEGER,
        productId INTEGER,
        productName TEXT,
        price REAL,
        quantity INTEGER,
        FOREIGN KEY (orderId) REFERENCES orders(id)
      );
    `);
  });
  console.log('✅ Database Resetted & Seeded with Sample Data');
};

// --- USER AUTH & MANAGEMENT ---
export const loginUser = async (u: string, p: string): Promise<User | null> => {
  const db = await getDb();
  const [res] = await db.executeSql(
    'SELECT id, username, password, role, img FROM users WHERE username=? AND password=?',
    [u, p],
  );
  return res.rows.length > 0 ? res.rows.item(0) : null;
};
export const registerUser = async (u: string, p: string) => {
  const db = await getDb();
  return db.executeSql(
    "INSERT INTO users (username, password, role, img) VALUES (?, ?, 'user', 'anh10.png')",
    [u, p],
  );
};
export const fetchUsers = async (): Promise<User[]> => {
  const db = await getDb();
  const [res] = await db.executeSql('SELECT * FROM users');
  return res.rows.raw();
};
export const updateUserRole = async (id: number, newRole: string) => {
  const db = await getDb();
  return db.executeSql('UPDATE users SET role=? WHERE id=?', [newRole, id]);
};
export const deleteUser = async (id: number) => {
  const db = await getDb();
  return db.executeSql('DELETE FROM users WHERE id=?', [id]);
};

export const updatePassword = async (id: number, pass: string) => {
  const db = await getDb();
  return db.executeSql('UPDATE users SET password=? WHERE id=?', [pass, id]);
};

// Thêm hàm lấy user theo ID (để refresh sau khi update)
export const fetchUserById = async (id: number): Promise<User | null> => {
  const db = await getDb();
  const [res] = await db.executeSql(
    'SELECT id, username, password, role, img FROM users WHERE id=?',
    [id],
  );
  return res.rows.length > 0 ? res.rows.item(0) : null;
};
// Thêm hàm update Username
export const updateUsername = async (id: number, newUsername: string) => {
  const db = await getDb();
  return db.executeSql('UPDATE users SET username=? WHERE id=?', [newUsername, id]);
};
// Hàm cập nhật ảnh đại diện
export const updateUserImage = async (id: number, newImage: string) => {
  const db = await getDb();
  return db.executeSql('UPDATE users SET img=? WHERE id=?', [newImage, id]);
};

// --- PRODUCT & CATEGORY ---
export const fetchCategories = async (): Promise<Category[]> => {
  const db = await getDb();
  const [res] = await db.executeSql('SELECT * FROM categories');
  return res.rows.raw();
};
export const addCategory = async (name: string) => {
  const db = await getDb();
  return db.executeSql('INSERT INTO categories (name) VALUES (?)', [name]);
};
export const updateCategory = async (id: number, name: string) => {
  const db = await getDb();
  return db.executeSql('UPDATE categories SET name=? WHERE id=?', [name, id]);
};
export const deleteCategory = async (id: number) => {
  const db = await getDb();
  await db.executeSql('DELETE FROM products WHERE categoryId=?', [id]);
  return db.executeSql('DELETE FROM categories WHERE id=?', [id]);
};
export const fetchProducts = async (): Promise<Product[]> => {
  const db = await getDb();
  const [res] = await db.executeSql('SELECT * FROM products');
  return res.rows.raw();
};
export const searchProducts = async (
  query: string,
  categoryId?: number,
  minPrice?: number,
  maxPrice?: number,
): Promise<Product[]> => {
  const db = await getDb();
  let sql = `SELECT p.*, c.name as categoryName FROM products p LEFT JOIN categories c ON p.categoryId = c.id WHERE (p.name LIKE ? OR c.name LIKE ?)`;
  const params: any[] = [`%${query}%`, `%${query}%`];
  if (categoryId) {
    sql += ' AND p.categoryId = ?';
    params.push(categoryId);
  }
  if (minPrice) {
    sql += ' AND p.price >= ?';
    params.push(minPrice);
  }
  if (maxPrice) {
    sql += ' AND p.price <= ?';
    params.push(maxPrice);
  }
  const [res] = await db.executeSql(sql, params);
  return res.rows.raw();
};
export const addProduct = async (p: any) => {
  const db = await getDb();
  return db.executeSql(
    'INSERT INTO products (name, price, img, categoryId) VALUES (?, ?, ?, ?)',
    [p.name, p.price, p.img, p.categoryId],
  );
};
export const updateProduct = async (p: Product) => {
  const db = await getDb();
  return db.executeSql(
    'UPDATE products SET name=?, price=?, img=?, categoryId=? WHERE id=?',
    [p.name, p.price, p.img, p.categoryId, p.id],
  );
};
export const deleteProduct = async (id: number) => {
  const db = await getDb();
  return db.executeSql('DELETE FROM products WHERE id=?', [id]);
};

// --- CART ---
export const addToCart = async (userId: number, productId: number) => {
  const db = await getDb();
  const [result] = await db.executeSql(
    'SELECT * FROM cart WHERE userId = ? AND productId = ?',
    [userId, productId],
  );
  if (result.rows.length > 0) {
    const currentQty = result.rows.item(0).quantity;
    await db.executeSql(
      'UPDATE cart SET quantity = ? WHERE userId = ? AND productId = ?',
      [currentQty + 1, userId, productId],
    );
  } else {
    await db.executeSql(
      'INSERT INTO cart (userId, productId, quantity) VALUES (?, ?, 1)',
      [userId, productId],
    );
  }
};
export const fetchCart = async (userId: number) => {
  const db = await getDb();
  const [results] = await db.executeSql(
    `SELECT c.id, c.quantity, p.id as productId, p.name, p.price, p.img FROM cart c JOIN products p ON c.productId = p.id WHERE c.userId = ?`,
    [userId],
  );
  return results.rows.raw();
};
export const removeFromCart = async (cartId: number) => {
  const db = await getDb();
  await db.executeSql('DELETE FROM cart WHERE id = ?', [cartId]);
};
export const clearCart = async (userId: number) => {
  const db = await getDb();
  await db.executeSql('DELETE FROM cart WHERE userId = ?', [userId]);
};

export const updateCartQuantity = (itemId: number, newQuantity: number) => {
  return new Promise((resolve, reject) => {
    // Sử dụng db thay vì phải gọi lại getDb() nếu đã có instance (như trong transaction)
    // Nhưng vì đây là hàm export độc lập, ta nên gọi lại getDb() hoặc sử dụng db global.
    // Vì db global có thể bị null, ta dùng db.transaction() để đảm bảo db được sử dụng.

    // Ta sẽ dùng await getDb() để đảm bảo db sẵn sàng (phương pháp an toàn hơn)
    getDb().then(database => {
      database.transaction(tx => {
        tx.executeSql(
          'UPDATE cart SET quantity = ? WHERE id = ?',
          [newQuantity, itemId],
          (_, result) => {
            console.log(`Updated item ${itemId} quantity to ${newQuantity}`);
            resolve(result);
          },
          (_, error) => {
            console.error('Error updating cart quantity:', error);
            reject(error);
            return true;
          },
        );
      });
    }).catch(reject);
  });
}; // <-- Dấu đóng ngoặc nhọn và ngoặc tròn đã được thêm vào đây

// --- ORDER LOGIC ---
export const placeOrder = async (
  userId: number,
  cartItems: any[],
  total: number,
) => {
  const db = await getDb();

  try {
    await db.executeSql('BEGIN TRANSACTION');

    const [res] = await db.executeSql(
      // ĐÃ SỬA: Trạng thái mặc định khi đặt hàng là 'new'
      "INSERT INTO orders (userId, totalPrice, orderDate, status) VALUES (?, ?, datetime('now','localtime'), 'new')",
      [userId, total],
    );

    const orderId = res.insertId;

    for (let item of cartItems) {
      await db.executeSql(
        'INSERT INTO order_items (orderId, productId, productName, price, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.productId, item.name, item.price, item.quantity],
      );
    }

    await db.executeSql('DELETE FROM cart WHERE userId = ?', [userId]);

    await db.executeSql('COMMIT');
    console.log(`✅ Đã tạo đơn hàng ${orderId} và xóa giỏ hàng thành công`);
  } catch (error) {
    console.error('❌ Lỗi thanh toán:', error);
    await db.executeSql('ROLLBACK');
    throw error;
  }
};

export const getOrderHistory = async (userId: number) => {
  const db = await getDb();
  const [res] = await db.executeSql(
    'SELECT * FROM orders WHERE userId = ? ORDER BY id DESC',
    [userId],
  );
  return res.rows.raw();
};
// ĐÃ THÊM: Hàm lấy chi tiết các sản phẩm trong 1 đơn hàng
export const fetchOrderItems = async (orderId: number) => {
  const db = await getDb();
  const [res] = await db.executeSql(
    'SELECT * FROM order_items WHERE orderId = ?',
    [orderId],
  );
  return res.rows.raw();
}

export const getAllOrders = async () => {
  const db = await getDb();
  const [res] = await db.executeSql(
    'SELECT o.*, u.username FROM orders o JOIN users u ON o.userId = u.id ORDER BY o.id DESC',
  );
  return res.rows.raw();
};

// ĐÃ SỬA: Cập nhật kiểu dữ liệu status
export const updateOrderStatus = async (orderId: number, status: OrderStatus) => {
  const db = await getDb();
  return db.executeSql('UPDATE orders SET status = ? WHERE id = ?', [
    status,
    orderId,
  ]);
};