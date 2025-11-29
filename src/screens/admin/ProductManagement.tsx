/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Image,
  Modal,
  ScrollView,
  SafeAreaView, // Thêm SafeAreaView
  StatusBar,    // Thêm StatusBar
} from 'react-native';
import {
  fetchProducts,
  searchProducts,
  addProduct,
  deleteProduct,
  updateProduct,
  fetchCategories,
} from '../../database/db';
import {Product, Category} from '../../types';
import {getProductImage, imageList} from '../../utils/imageMap';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const CARD_BG_COLOR = '#fff';
const INPUT_BG = '#f0f2f5';
const SAVE_COLOR = PRIMARY_COLOR; 
const DELETE_COLOR = '#dc3545';
const EDIT_COLOR = '#ffc107';

const ProductManagement = ({route, navigation}: any) => {
  const filterCategoryId = route.params?.categoryId || 0;
  const filterCategoryName = route.params?.categoryName || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isImageModalVisible, setIsImageModalVisible] = useState(false);

  const [form, setForm] = useState({
    name: '',
    price: '',
    img: 'anh1.jpg',
    categoryId: 0,
  });
  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
    if (filterCategoryId) {
      setForm(prev => ({...prev, categoryId: filterCategoryId}));
    }
  }, [filterCategoryId]);

  const loadData = async () => {
    const c = await fetchCategories();
    setCats(c);

    if (filterCategoryId) {
      const filtered = await searchProducts('', filterCategoryId);
      setProducts(filtered);
    } else {
      setProducts(await fetchProducts());
      if (c.length > 0 && form.categoryId === 0) {
        setForm(f => ({...f, categoryId: c[0].id}));
      }
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.price || isNaN(parseFloat(form.price))) {
      return Alert.alert('Lỗi', 'Vui lòng nhập tên và giá hợp lệ.');
    }

    const p = {...form, price: parseFloat(form.price), id: editId || 0};

    if (editId) {
      await updateProduct(p);
      Alert.alert('Thành công', 'Đã cập nhật sản phẩm');
    } else {
      await addProduct(p);
      Alert.alert('Thành công', 'Đã thêm sản phẩm mới');
    }

    setForm({
      name: '',
      price: '',
      img: 'anh1.jpg',
      categoryId: filterCategoryId || cats[0]?.id || 0,
    });
    setEditId(null);
    setIsFormVisible(false);
    loadData();
  };

  const handleDelete = (id: number) => {
    Alert.alert('Xác nhận', 'Xóa sản phẩm này?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await deleteProduct(id);
          loadData();
        },
      },
    ]);
  };

  const handleEdit = (item: Product) => {
    setEditId(item.id);
    setForm({
      name: item.name,
      price: item.price.toString(),
      img: item.img,
      categoryId: item.categoryId,
    });
    setIsFormVisible(true);
  };

  const renderImageModal = () => (
    <Modal
      visible={isImageModalVisible}
      transparent={true}
      animationType="fade" // Đổi animationType
      onRequestClose={() => setIsImageModalVisible(false)}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>🖼️ CHỌN HÌNH ẢNH</Text>
          <ScrollView>
            <View style={styles.imageGrid}>
              {imageList.map((imgName, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.imageChoice,
                    form.img === imgName && styles.imageChoiceActive,
                  ]}
                  onPress={() => {
                    setForm({...form, img: imgName});
                    setIsImageModalVisible(false);
                  }}>
                  <Image
                    source={getProductImage(imgName)}
                    style={styles.modalImg}
                  />
                  <Text style={{fontSize: 10, color: '#666'}} numberOfLines={1}>
                    {imgName.replace('.jpg', '')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <TouchableOpacity
            style={[styles.closeBtn, {backgroundColor: PRIMARY_COLOR}]}
            onPress={() => setIsImageModalVisible(false)}>
            <Text style={{color: 'white', fontWeight: 'bold'}}>ĐÓNG</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={INPUT_BG} />
      <View style={styles.container}>
        {/* HEADER: HIỂN THỊ TRẠNG THÁI LỌC */}
        <View style={styles.headerRow}>
          <View style={{flex: 1}}>
            <Text style={styles.screenTitle}>
              {filterCategoryId
                ? `KHO: ${filterCategoryName.toUpperCase()}`
                : 'QUẢN LÝ SẢN PHẨM'}
            </Text>
            {/* Nút quay lại xem tất cả */}
            {filterCategoryId > 0 && (
              <TouchableOpacity
                onPress={() =>
                  navigation.setParams({categoryId: 0, categoryName: ''})
                }>
                <Text style={styles.backToAll}>
                  ‹ Xem tất cả sản phẩm
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {!isFormVisible && (
            <TouchableOpacity
              style={styles.addNewBtn}
              onPress={() => {
                setEditId(null);
                setForm({
                  name: '',
                  price: '',
                  img: 'anh1.jpg',
                  categoryId: filterCategoryId || cats[0]?.id || 0,
                });
                setIsFormVisible(true);
              }}>
              <Text style={{color: 'white', fontWeight: 'bold'}}>+ Thêm mới</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* FORM NHẬP LIỆU */}
        {isFormVisible && (
          <View style={styles.formContainer}>
            <Text style={[styles.formTitle, {color: PRIMARY_COLOR}]}>
              {editId ? 'SỬA SẢN PHẨM' : 'THÊM SẢN PHẨM MỚI'}
            </Text>
            
            <TextInput
              style={styles.input}
              placeholder="Tên sản phẩm"
              placeholderTextColor="#999"
              value={form.name}
              onChangeText={t => setForm({...form, name: t})}
            />
            <TextInput
              style={styles.input}
              placeholder="Giá (chỉ nhập số)"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={form.price}
              onChangeText={t => setForm({...form, price: t.replace(/[^0-9.]/g, '')})}
            />

            <Text style={styles.label}>Danh mục:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{marginBottom: 10}}>
              {cats.map(c => (
                <TouchableOpacity
                  key={c.id}
                  disabled={!!filterCategoryId && c.id !== filterCategoryId} // Khóa khi đang lọc
                  onPress={() => setForm({...form, categoryId: c.id})}
                  style={[
                    styles.catBadge,
                    form.categoryId === c.id && styles.catBadgeActive,
                    filterCategoryId &&
                    form.categoryId !== c.id && {opacity: 0.4, borderWidth: 0},
                  ]}>
                  <Text
                    style={{color: form.categoryId === c.id ? 'white' : '#333'}}>
                    {c.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Hình ảnh:</Text>
            <View style={styles.imageSelector}>
              <Image
                source={getProductImage(form.img)}
                style={styles.previewImg}
              />
              <TouchableOpacity
                style={styles.selectImgBtn}
                onPress={() => setIsImageModalVisible(true)}>
                <Text style={{color: 'white', fontWeight: 'bold'}}>📷 Đổi ảnh</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity
                style={[
                  styles.btn,
                  {backgroundColor: '#6c757d', flex: 1, marginRight: 5},
                ]}
                onPress={() => setIsFormVisible(false)}>
                <Text style={{color: 'white', textAlign: 'center'}}>HỦY</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btn,
                  {backgroundColor: SAVE_COLOR, flex: 1, marginLeft: 5},
                ]}
                onPress={handleSave}>
                <Text
                  style={{
                    color: 'white',
                    textAlign: 'center',
                    fontWeight: 'bold',
                  }}>
                  LƯU
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <FlatList
          data={products}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{paddingBottom: 20}}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Danh mục này chưa có sản phẩm nào.
            </Text>
          }
          renderItem={({item}) => (
            <View style={styles.itemCard}>
              <Image source={getProductImage(item.img)} style={styles.itemImg} />
              <View style={{flex: 1, paddingHorizontal: 15}}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>
                  {item.price.toLocaleString()} đ
                </Text>
                <Text style={styles.itemCat}>Danh mục ID: {item.categoryId}</Text>
              </View>
              <View style={styles.actionIcons}>
                <TouchableOpacity
                  onPress={() => handleEdit(item)}
                  style={[styles.iconBtn, {backgroundColor: EDIT_COLOR + '20'}]}>
                  <Text style={{fontSize: 18}}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={[styles.iconBtn, {backgroundColor: DELETE_COLOR + '20'}]}>
                  <Text style={{fontSize: 18}}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
        {renderImageModal()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: INPUT_BG,
  },
  container: {flex: 1, padding: 15, backgroundColor: INPUT_BG},
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  screenTitle: {fontSize: 20, fontWeight: '700', color: '#333'},
  backToAll: {
    color: PRIMARY_COLOR, 
    fontSize: 13, 
    marginTop: 4, 
    fontWeight: '500'
  },
  addNewBtn: {
    backgroundColor: PRIMARY_COLOR, // Màu hồng
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  // --- Form ---
  formContainer: {
    backgroundColor: CARD_BG_COLOR,
    padding: 20,
    borderRadius: 15, // Bo góc lớn
    marginBottom: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: PRIMARY_COLOR + '50',
    paddingBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: INPUT_BG,
    fontSize: 15,
  },
  label: {fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#555'},
  catBadge: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 25,
    marginRight: 8,
    backgroundColor: INPUT_BG,
  },
  catBadgeActive: {
    backgroundColor: PRIMARY_COLOR, 
    borderColor: PRIMARY_COLOR,
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  imageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: INPUT_BG,
    borderWidth: 1,
    borderColor: '#eee',
  },
  previewImg: {
    width: 60,
    height: 60,
    borderRadius: 10,
    resizeMode: 'cover',
    borderWidth: 2,
    borderColor: PRIMARY_COLOR,
    marginRight: 15,
  },
  selectImgBtn: {
    backgroundColor: '#17a2b8', 
    padding: 10, 
    borderRadius: 8,
    backgroundColor: PRIMARY_COLOR,
  },
  formActions: {flexDirection: 'row', justifyContent: 'space-between'},
  btn: {padding: 12, borderRadius: 10},
  // --- List Item ---
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD_BG_COLOR,
    padding: 15,
    marginBottom: 10,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  itemImg: {
    width: 60, 
    height: 60, 
    borderRadius: 8, 
    resizeMode: 'cover',
    borderWidth: 1,
    borderColor: '#eee',
  },
  itemName: {fontWeight: '700', fontSize: 16, color: '#333'},
  itemPrice: {color: PRIMARY_COLOR, fontWeight: '700', fontSize: 15},
  itemCat: {fontSize: 12, color: '#888', marginTop: 2},
  actionIcons: {flexDirection: 'column'},
  iconBtn: {
    padding: 10,
    marginBottom: 5,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
  },
  emptyText: {
    textAlign: 'center', 
    marginTop: 50, 
    color: '#999',
    fontSize: 16,
  },
  // --- Modal ---
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: PRIMARY_COLOR,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  imageChoice: {
    width: '30%',
    aspectRatio: 1,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 5,
    backgroundColor: INPUT_BG,
  },
  imageChoiceActive: {
    borderColor: PRIMARY_COLOR,
    backgroundColor: PRIMARY_COLOR + '10',
  },
  modalImg: {
    width: '100%',
    height: '80%',
    resizeMode: 'contain',
    marginBottom: 5,
  },
  closeBtn: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
});

export default ProductManagement;