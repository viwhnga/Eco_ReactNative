import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {searchProducts} from '../../database/db';
import {Product} from '../../types';
import {getProductImage} from '../../utils/imageMap';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const ACCENT_COLOR = '#dc3545'; // Màu đỏ cho giá
const BG_COLOR = '#f0f2f5';
const CARD_COLOR = '#fff';

const ProductsByCategoryScreen = ({route, navigation}: any) => {
  const {categoryId, categoryName, user} = route.params;
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const load = async () => {
      // Gọi hàm searchProducts nhưng chỉ truyền categoryId
      const data = await searchProducts('', categoryId);
      setProducts(data);
    };
    load();
  }, [categoryId]);

  const renderProductCard = ({item}: {item: Product}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('ProductDetail', {product: item, user})
      }>
      <Image source={getProductImage(item.img)} style={styles.img} />
      <Text style={styles.name} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_COLOR} />
      <View style={styles.container}>
        <Text style={styles.header}>
          DANH MỤC: {categoryName.toUpperCase()}
        </Text>
        <FlatList
          data={products}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          renderItem={renderProductCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Chưa có sản phẩm nào trong danh mục này.
            </Text>
          }
        />
      </View>
    </SafeAreaView>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  container: {flex: 1, backgroundColor: BG_COLOR, paddingHorizontal: 5},
  header: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 15,
    marginTop: 10,
    textAlign: 'center',
    color: PRIMARY_COLOR,
    borderBottomWidth: 2,
    borderBottomColor: PRIMARY_COLOR + '50',
    paddingBottom: 5,
    marginHorizontal: 10,
  },
  listContent: {
    paddingHorizontal: 5,
    paddingBottom: 20,
  },
  card: {
    flex: 1,
    margin: 8,
    padding: 15,
    backgroundColor: CARD_COLOR,
    borderRadius: 15, // Bo góc lớn
    alignItems: 'center',
    // Đổ bóng nhẹ
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  img: {
    width: '90%', 
    height: 140, 
    marginBottom: 10,
    resizeMode: 'contain',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  name: {
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 15,
    height: 36, // Đảm bảo chiều cao cố định cho 2 dòng
    color: '#333',
  },
  price: {
    color: ACCENT_COLOR, // Màu đỏ mạnh
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 8,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#999',
  },
});

export default ProductsByCategoryScreen;