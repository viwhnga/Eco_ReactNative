import React from 'react';
import {
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  View, // Thêm View để tạo container cho nội dung chi tiết
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {addToCart} from '../../database/db';
import {getProductImage} from '../../utils/imageMap';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const ACCENT_COLOR = '#dc3545'; // Màu đỏ cho giá và hành động
const BG_COLOR = '#f0f2f5';
const CARD_COLOR = '#fff';

const ProductDetailScreen = ({route, navigation}: any) => {
  const {product, user} = route.params; 

  const handleAddToCart = async () => {
    if (!user) {
      Alert.alert(
        'Yêu cầu đăng nhập',
        'Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.',
        [
          {text: 'Hủy', style: 'cancel'},
          {text: 'Đăng nhập ngay', onPress: () => navigation.navigate('Login')},
        ],
      );
      return;
    }

    await addToCart(user.id, product.id);
    Alert.alert('Thành công', 'Đã thêm vào giỏ hàng!', [
      {text: 'Tiếp tục xem', style: 'cancel'},
      {text: 'Đến giỏ hàng', onPress: () => navigation.navigate('Cart')},
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_COLOR} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Khu vực Hình ảnh */}
        <View style={styles.imageContainer}>
          <Image source={getProductImage(product.img)} style={styles.img} />
        </View>

        {/* Khu vực Thông tin */}
        <View style={styles.detailCard}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>
            {product.price.toLocaleString()} đ
          </Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
          <Text style={styles.desc}>
            Sản phẩm chính hãng chất lượng cao, được chế tạo từ vật liệu tốt nhất, đảm bảo độ bền và an toàn tuyệt đối. Thích hợp cho mọi đối tượng sử dụng.
          </Text>

          <View style={styles.divider} />
          
          <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart}>
            <Text style={styles.addText}>🛒 THÊM VÀO GIỎ HÀNG</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  // --- Image Section ---
  imageContainer: {
    width: '100%',
    padding: 20,
    backgroundColor: CARD_COLOR, // Nền trắng cho khu vực ảnh
    alignItems: 'center',
    marginBottom: 10,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  img: {
    width: '80%', 
    height: 300, 
    resizeMode: 'contain',
  },
  // --- Detail Card Section ---
  detailCard: {
    padding: 20,
    marginHorizontal: 15,
    backgroundColor: CARD_COLOR,
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  name: {
    fontSize: 28, 
    fontWeight: '800', 
    marginBottom: 8,
    color: '#333',
    textAlign: 'left',
  },
  price: {
    fontSize: 26, 
    color: ACCENT_COLOR, // Màu đỏ mạnh
    marginBottom: 15, 
    fontWeight: 'bold',
    textAlign: 'left',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PRIMARY_COLOR,
    marginBottom: 10,
  },
  desc: {
    fontSize: 15, 
    color: '#666', 
    marginBottom: 10, 
    textAlign: 'justify',
  },
  // --- Button ---
  addBtn: {
    width: '100%',
    backgroundColor: PRIMARY_COLOR, // Màu hồng
    paddingVertical: 18,
    borderRadius: 12, // Bo góc lớn hơn
    alignItems: 'center',
    marginTop: 20,
    // Đổ bóng nổi bật hơn cho nút hành động
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  addText: {
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold'
  },
});

export default ProductDetailScreen;