/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ScrollView,
  Platform,
  Modal, // Dùng để tạo popup/modal lọc giá
} from 'react-native';
import {useNavigation, useIsFocused} from '@react-navigation/native';
import {fetchCategories, searchProducts, fetchUserById} from '../../database/db'; 
import {Product, Category, User} from '../../types';
import {getProductImage} from '../../utils/imageMap';

// --- CONFIG KÍCH THƯỚC CARD ---
const {width} = Dimensions.get('window');
const COLUMN_COUNT = 2;
const SPACING = 12; // Khoảng cách giữa các card
const PADDING_HORIZONTAL = 12; // Lề 2 bên màn hình
const PRIMARY_COLOR = '#ff6b81'; // Màu Hồng chủ đạo
const CARD_WIDTH =
  (width - PADDING_HORIZONTAL * 2 - SPACING * (COLUMN_COUNT - 1)) /
  COLUMN_COUNT;

// --- STYLES (ĐÃ CHUYỂN LÊN ĐẦU) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  /* Header cố định (Phần không cuộn) */
  fixedHeader: {
    backgroundColor: '#fff',
    paddingBottom: 12,
    paddingTop: Platform.OS === 'android' ? 10 : 0,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 6,
    zIndex: 10,
  },

  /* Header Row (User Info) */
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  welcomeText: {fontSize: 13, color: '#777'},
  userName: {fontWeight: '800', fontSize: 18, color: '#222'},
  loginText: {
    fontWeight: '700', 
    fontSize: 15, 
    color: PRIMARY_COLOR, 
    marginTop: 2
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: PRIMARY_COLOR, 
  },
  avatarPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd'
  },
  avatarIcon: {
    fontSize: 20,
    color: '#999'
  },


  /* Search bar và Filter Icon */
  filterContainer: {
    paddingHorizontal: 15,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchBar: {
    flex: 1, 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 45,
    borderWidth: 1, // Đã thêm border mặc định
    borderColor: 'transparent',
  },
  // NEW: Styles cho bộ lọc
  searchBarActive: {
    borderColor: PRIMARY_COLOR, // Highlight viền
    backgroundColor: PRIMARY_COLOR + '10', // Nền mờ
  },
  filterIconBtnActive: {
    backgroundColor: '#007bff', // Màu xanh cho bộ lọc giá đang hoạt động
    shadowColor: '#007bff',
  },
  
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    paddingVertical: 0,
  },
  searchIcon: {marginRight: 10, fontSize: 16, color: '#666'},
  filterIconBtn: {
    marginLeft: 10,
    backgroundColor: PRIMARY_COLOR, 
    borderRadius: 10,
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  filterIcon: {
    fontSize: 20,
    color: '#fff',
  },

  /* Category pills */
  catContainer: {
    height: 42,
  },
  catBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 25,
    marginRight: 10,
    backgroundColor: '#e8e8e8',
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catActive: {
    backgroundColor: PRIMARY_COLOR, 
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  catText: {
    fontSize: 14,
    color: '#444',
    fontWeight: '500',
  },
  catTextActive: {
    color: '#fff',
    fontWeight: '700',
  },

  /* Banner (Trong List Header) */
  listHeaderContent: {
    marginBottom: 5,
  },
  bannerContainer: {
    width: '100%',
    paddingHorizontal: 5, 
    marginBottom: 10, 
  },
  banner: {
    width: '100%',
    height: 160,
    borderRadius: 16, 
    resizeMode: 'cover',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 12,
    borderWidth: 1,
    borderColor: '#fff',
  },

  /* Danh sách */
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 60,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: SPACING,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    marginBottom: 12,
    marginLeft: 3,
    marginTop: 15,
  },

  /* Card sản phẩm */
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 5,
  },

  imageContainer: {
    width: '100%',
    height: 160,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  img: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },

  infoContainer: {
    padding: 10,
    paddingTop: 6,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
    height: 40,
  },
  price: {
    color: PRIMARY_COLOR, 
    fontWeight: 'bold',
    fontSize: 16,
  },

  /* Empty State */
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#444',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
  },
});

// --- MODAL STYLES (Cho bộ lọc giá) ---
const modalStyles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalView: {
    width: '100%',
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 20,
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  priceInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    fontSize: 15,
    textAlign: 'center',
    height: 48,
    color: '#333',
  },
  priceDash: {
    marginHorizontal: 10,
    color: '#aaa',
    fontWeight: '600',
    fontSize: 18,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    padding: 12,
    marginRight: 10,
  },
  clearButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
    textAlign: 'center',
  },
  applyButton: {
    flex: 1,
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 10,
    padding: 12,
    marginLeft: 10,
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  applyButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    textAlign: 'center',
  },
});
// -----------------------------


// Component Header đã được chỉnh sửa logic hiển thị
const UserHeader = ({user, navigation}: {user?: User, navigation: any}) => (
  <View style={styles.headerRow}>
    <View>
      <Text style={styles.welcomeText}>
        {user ? 'Chào mừng,' : 'Xin chào!'}
      </Text>
      {user ? (
        <Text style={styles.userName}>{user.username}</Text>
      ) : (
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginText}>Đăng nhập/Đăng ký</Text>
        </TouchableOpacity>
      )}
    </View>
    {user ? (
      <Image
        source={getProductImage(user.img || 'anh10.png')}
        style={styles.avatar}
      />
    ) : (
      // Biểu tượng default khi chưa đăng nhập
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarIcon}>👤</Text>
      </View>
    )}
  </View>
);

// Component Modal Lọc Giá
const PriceFilterModal = ({
  visible,
  onClose,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  onApply,
  onClear,
}: any) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}>
      <View style={modalStyles.centeredView}>
        <View style={modalStyles.modalView}>
          <Text style={modalStyles.modalTitle}>Bộ Lọc Giá</Text>
          <View style={modalStyles.priceInputRow}>
            <TextInput
              style={modalStyles.priceInput}
              placeholder="Thấp nhất (VND)"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={minPrice}
              onChangeText={setMinPrice}
            />
            <Text style={modalStyles.priceDash}>-</Text>
            <TextInput
              style={modalStyles.priceInput}
              placeholder="Cao nhất (VND)"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={maxPrice}
              onChangeText={setMaxPrice}
            />
          </View>
          <View style={modalStyles.buttonContainer}>
            <TouchableOpacity style={modalStyles.clearButton} onPress={onClear}>
              <Text style={modalStyles.clearButtonText}>Xóa Lọc</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={modalStyles.applyButton}
              onPress={onApply}>
              <Text style={modalStyles.applyButtonText}>Áp Dụng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const SearchAndFilter = ({
  search,
  setSearch,
  categories,
  selectedCat,
  setSelectedCat,
  togglePriceModal,
  minPrice, // NEW: Để kiểm tra trạng thái lọc giá
  maxPrice, // NEW: Để kiểm tra trạng thái lọc giá
}: any) => {
  const isPriceFilterActive = !!minPrice || !!maxPrice;
  const isTextFilterActive = !!search;

  return (
    <View style={styles.filterContainer}>
      <View style={styles.searchRow}>
        {/* Highlight Search Bar khi có text filter */}
        <View style={[
            styles.searchBar, 
            isTextFilterActive && styles.searchBarActive
        ]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm sản phẩm..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#999"
          />
        </View>
        {/* Highlight Filter Icon khi có price filter */}
        <TouchableOpacity 
          style={[
            styles.filterIconBtn, 
            isPriceFilterActive && styles.filterIconBtnActive // Dùng màu xanh khi active
          ]} 
          onPress={togglePriceModal}>
          <Text style={styles.filterIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Category Pills */}
      <View style={styles.catContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingRight: 10, alignItems: 'center'}}>
          <TouchableOpacity
            style={[styles.catBtn, !selectedCat && styles.catActive]}
            onPress={() => setSelectedCat(null)}>
            <Text
              style={[styles.catText, !selectedCat && styles.catTextActive]}>
              Tất cả
            </Text>
          </TouchableOpacity>
          {categories.map((c: Category) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.catBtn, selectedCat === c.id && styles.catActive]}
              onPress={() => setSelectedCat(c.id)}>
              <Text
                style={[
                  styles.catText,
                  selectedCat === c.id && styles.catTextActive,
                ]}>
                {c.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

// --- MAIN SCREEN ---
const HomeScreen = ({route}: any) => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const initialUser: User = route.params?.user; 

  // ĐÃ THÊM: State để lưu user đã cập nhật
  const [currentUser, setCurrentUser] = useState<User | undefined>(initialUser);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<number | null>(null);

  // State quản lý giá và modal
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [tempMinPrice, setTempMinPrice] = useState('');
  const [tempMaxPrice, setTempMaxPrice] = useState('');

  // ĐÃ THÊM: useEffect để tải lại user khi màn hình được focus
  useEffect(() => {
    if (isFocused && initialUser?.id) {
        fetchUserById(initialUser.id).then(freshUser => {
            if (freshUser) {
                setCurrentUser(freshUser);
            }
        });
    }
  }, [isFocused, initialUser?.id]);
  
  // ĐÃ SỬA: LoadData dependency array chỉ cần quan tâm đến các giá trị lọc
  useEffect(() => {
    loadData();
  }, [search, selectedCat, minPrice, maxPrice]); // Loại bỏ isFocused khỏi dependency array

  const loadData = async () => {
    const cats = await fetchCategories();
    setCategories(cats);
    const prods = await searchProducts(
      search,
      selectedCat || undefined,
      minPrice ? parseFloat(minPrice) : undefined,
      maxPrice ? parseFloat(maxPrice) : undefined,
    );
    setProducts(prods);
  };

  const handleApplyPrice = () => {
    setMinPrice(tempMinPrice);
    setMaxPrice(tempMaxPrice);
    setShowPriceModal(false);
  };

  const handleClearPrice = () => {
    setTempMinPrice('');
    setTempMaxPrice('');
    setMinPrice('');
    setMaxPrice('');
    setShowPriceModal(false);
  }

  // ListHeaderComponent cuộn cùng danh sách
  const renderHeaderList = () => (
    <View style={styles.listHeaderContent}>
      <View style={styles.bannerContainer}>
        <Image
          source={require('../../assets/image/banner.jpg')}
          style={styles.banner}
        />
      </View>
      <Text style={styles.sectionTitle}>Gợi ý cho bạn</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header cố định (User info + Search/Filter/Category) */}
      <View style={styles.fixedHeader}>
        {/* SỬ DỤNG currentUser đã được refresh */}
        <UserHeader user={currentUser || initialUser} navigation={navigation} /> 
        <SearchAndFilter
          search={search}
          setSearch={setSearch}
          categories={categories}
          selectedCat={selectedCat}
          setSelectedCat={setSelectedCat}
          togglePriceModal={() => {
            setTempMinPrice(minPrice); // Đảm bảo giá trị hiện tại được load vào temp
            setTempMaxPrice(maxPrice);
            setShowPriceModal(true);
          }}
          // TRUYỀN THÊM minPrice và maxPrice
          minPrice={minPrice}
          maxPrice={maxPrice}
        />
      </View>

      {/* Modal Lọc Giá */}
      <PriceFilterModal
        visible={showPriceModal}
        onClose={() => setShowPriceModal(false)}
        minPrice={tempMinPrice}
        setMinPrice={setTempMinPrice}
        maxPrice={tempMaxPrice}
        setMaxPrice={setTempMaxPrice}
        onApply={handleApplyPrice}
        onClear={handleClearPrice}
      />

      {/* Danh sách sản phẩm (Bao gồm banner ở ListHeaderComponent) */}
      <FlatList
        data={products}
        keyExtractor={item => item.id.toString()}
        numColumns={COLUMN_COUNT}
        ListHeaderComponent={renderHeaderList}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.9}
            onPress={() =>
              navigation.navigate('ProductDetail', {product: item, user: currentUser || initialUser})
            }>
            <View style={styles.imageContainer}>
              <Image source={getProductImage(item.img)} style={styles.img} />
            </View>

            <View style={styles.infoContainer}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.price}>{item.price.toLocaleString()} đ</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Không tìm thấy sản phẩm nào.</Text>
            <Text style={styles.emptySubText}>Hãy thử điều chỉnh bộ lọc của bạn.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default HomeScreen;