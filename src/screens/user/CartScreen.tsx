/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
// Giả định updateCartQuantity đã được thêm vào db.js
import {fetchCart, removeFromCart, placeOrder, updateCartQuantity} from '../../database/db'; 
import {getProductImage} from '../../utils/imageMap';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const ACCENT_COLOR = '#dc3545'; // Màu đỏ cho giá
const BG_COLOR = '#f0f2f5';
const CARD_COLOR = '#fff';

const CartScreen = ({route, navigation}: any) => {
  const user = route.params?.user;
  const isFocused = useIsFocused();
  const [cartItems, setCartItems] = useState<any[]>([]);

  const loadCart = async () => {
    if (user) {
      const data = await fetchCart(user.id);
      setCartItems(data);
    }
  };

  useEffect(() => {
    if (isFocused) loadCart();
  }, [isFocused, user]);

  const handleDelete = async (id: number) => {
    Alert.alert('Xác nhận', 'Xóa sản phẩm này khỏi giỏ hàng?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await removeFromCart(id);
          loadCart();
        },
      },
    ]);
  };

  /**
   * Cập nhật số lượng sản phẩm trong giỏ hàng.
   * Nếu newQuantity là 0, sẽ gọi hàm xóa.
   */
  const handleQuantityChange = async (itemId: number, currentQuantity: number, type: 'increment' | 'decrement') => {
    let newQuantity = currentQuantity;
    
    if (type === 'increment') {
      newQuantity += 1;
    } else if (type === 'decrement') {
      newQuantity -= 1;
    }

    if (newQuantity <= 0) {
      // Nếu giảm xuống 0 hoặc âm, gọi hàm xóa
      handleDelete(itemId);
      return;
    }
    
    // Cập nhật số lượng trong DB và tải lại giỏ hàng
    await updateCartQuantity(itemId, newQuantity);
    loadCart();
  };


  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
        Alert.alert("Giỏ hàng trống", "Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.");
        return;
    }
    Alert.alert(
      'Xác nhận Thanh toán',
      `Bạn có chắc muốn thanh toán tổng cộng ${totalPrice.toLocaleString()} đ?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'ĐỒNG Ý THANH TOÁN',
          style: 'default',
          onPress: async () => {
            if (!user || !user.id) {
                Alert.alert("Lỗi", "Thông tin người dùng không hợp lệ.");
                return;
            }

            await placeOrder(user.id, cartItems, totalPrice);
            Alert.alert('Thành công', 'Đặt hàng thành công! Đơn hàng đang được xử lý.');
            loadCart();
            // ĐÃ SỬA: Phải truyền user vào params của màn hình OrderHistory
            navigation.navigate('OrderHistory', {user});
          },
        },
      ],
    );
  };

  // --- NẾU LÀ KHÁCH (CHƯA ĐĂNG NHẬP) ---
  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.needLoginText}>
          Giỏ hàng trống. Vui lòng đăng nhập để mua sắm!
        </Text>
        <TouchableOpacity
          style={[styles.checkoutBtn, {width: 200, backgroundColor: PRIMARY_COLOR}]}
          onPress={() => navigation.navigate('Login')}>
          <Text style={{color: 'white', fontWeight: 'bold', fontSize: 16}}>
            🔑 ĐĂNG NHẬP NGAY
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- GIAO DIỆN GIỎ HÀNG (ĐÃ ĐĂNG NHẬP) ---
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_COLOR} />
      <View style={styles.container}>
        <Text style={styles.headerTitle}>🛒 Giỏ hàng của {user.username}</Text>

        <FlatList
          data={cartItems}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{paddingHorizontal: 5}}
          ListEmptyComponent={
            <View style={styles.centerEmpty}>
                <Text style={{fontSize: 18, color: '#999', marginTop: 50}}>
                    Giỏ hàng của bạn hiện đang trống.
                </Text>
                <Text style={{fontSize: 16, color: '#999', marginTop: 10}}>
                    Hãy tìm kiếm sản phẩm yêu thích ngay!
                </Text>
            </View>
          }
          renderItem={({item}) => (
            <View style={styles.item}>
              {/* Hình ảnh sản phẩm */}
              <Image source={getProductImage(item.img)} style={styles.img} />
              
              {/* Chi tiết sản phẩm */}
              <View style={styles.itemDetails}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>

                {/* Bộ điều chỉnh số lượng */}
                <View style={styles.quantityControl}>
                  <TouchableOpacity 
                    style={styles.qtyButton} 
                    onPress={() => handleQuantityChange(item.id, item.quantity, 'decrement')}>
                    <Text style={styles.qtyButtonText}>-</Text>
                  </TouchableOpacity>
                  
                  <Text style={styles.quantityText}>{item.quantity}</Text>
                  
                  <TouchableOpacity 
                    style={styles.qtyButton} 
                    onPress={() => handleQuantityChange(item.id, item.quantity, 'increment')}>
                    <Text style={styles.qtyButtonText}>+</Text>
                  </TouchableOpacity>
                </View>

              </View>
              
              {/* Nút xóa */}
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={styles.deleteBtn}>
                <Text style={{fontSize: 20, color: '#999'}}>🗑️</Text>
              </TouchableOpacity>
            </View>
          )}
        />

        {cartItems.length > 0 && (
          <View style={styles.footer}>
            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TỔNG CỘNG:</Text>
                <Text style={styles.totalValue}>
                  {totalPrice.toLocaleString()} đ
                </Text>
            </View>
            
            <TouchableOpacity 
                style={styles.checkoutBtn} 
                onPress={handleCheckout}
            >
              <Text style={{color: 'white', fontWeight: 'bold', fontSize: 18}}>
                THANH TOÁN (MUA HÀNG)
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  container: {flex: 1, backgroundColor: BG_COLOR, padding: 10},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: CARD_COLOR},
  centerEmpty: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 30,
    backgroundColor: CARD_COLOR,
    borderRadius: 15,
  },
  needLoginText: {
    fontSize: 18, 
    marginBottom: 20, 
    color: '#333', 
    fontWeight: '500'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: PRIMARY_COLOR,
    paddingTop: 10,
  },
  // --- Item Card ---
  item: {
    flexDirection: 'row',
    backgroundColor: CARD_COLOR,
    padding: 15,
    borderRadius: 12,
    marginHorizontal: 5,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  img: {
    width: 70, 
    height: 70, 
    marginRight: 15, 
    borderRadius: 8,
    resizeMode: 'contain',
    borderWidth: 1,
    borderColor: '#eee',
  },
  itemDetails: {
    flex: 1,
  },
  name: {fontWeight: '700', fontSize: 16, color: '#333'}, // Giảm size 1 chút để có chỗ cho Quantity Control
  price: {color: ACCENT_COLOR, fontWeight: 'bold', fontSize: 15, marginTop: 4, marginBottom: 5},
  
  // --- Quantity Control ---
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    backgroundColor: BG_COLOR,
    borderRadius: 8,
    alignSelf: 'flex-start', // Chỉ chiếm không gian cần thiết
  },
  qtyButton: {
    backgroundColor: PRIMARY_COLOR,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  qtyButtonText: {
    color: CARD_COLOR,
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 12,
    color: '#333',
  },
  
  deleteBtn: {
    padding: 10,
  },
  // --- Footer ---
  footer: {
    marginTop: 15,
    paddingTop: 15,
    paddingHorizontal: 15,
    backgroundColor: CARD_COLOR,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderTopWidth: 1,
    borderColor: '#eee',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  totalLabel: {
    fontSize: 20, 
    fontWeight: '600', 
    color: '#333'
  },
  totalValue: {
    fontSize: 20, 
    fontWeight: 'bold', 
    color: ACCENT_COLOR
  },
  checkoutBtn: {
    backgroundColor: PRIMARY_COLOR,
    padding: 18,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});

export default CartScreen;