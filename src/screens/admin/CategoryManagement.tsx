import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {
  fetchCategories,
  addCategory,
  deleteCategory,
  updateCategory,
} from '../../database/db';
import {Category} from '../../types';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const CARD_BG_COLOR = '#fff';
const INPUT_BG = '#f5f5f5';
const SAVE_COLOR = PRIMARY_COLOR; // Màu hồng cho nút Lưu/Thêm
const DELETE_COLOR = '#dc3545'; // Màu đỏ cho Xóa

const CategoryManagement = () => {
  const navigation = useNavigation<any>();
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setCats(await fetchCategories());
  };

  const handleSave = async () => {
    if (!name.trim()) {
      return Alert.alert('Lỗi', 'Vui lòng nhập tên danh mục.');
    }

    try {
      if (editId) {
        await updateCategory(editId, name.trim());
        Alert.alert('Thành công', `Đã cập nhật danh mục: ${name}`);
      } else {
        await addCategory(name.trim());
        Alert.alert('Thành công', `Đã thêm danh mục mới: ${name}`);
      }
    } catch (error) {
        Alert.alert('Lỗi', 'Không thể lưu danh mục. Có thể tên đã tồn tại.');
    }
    
    setName('');
    setEditId(null);
    load();
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Cảnh báo nghiêm trọng',
      'Xóa loại này sẽ xóa **TOÀN BỘ** sản phẩm thuộc loại này. Bạn có chắc chắn?',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            await deleteCategory(id);
            load();
            Alert.alert('Thông báo', 'Danh mục đã được xóa.');
          },
        },
      ],
    );
  };
  
  const handleEditClick = (item: Category) => {
    setName(item.name);
    setEditId(item.id);
  }

  const renderCategoryItem = ({item}: {item: Category}) => (
    <View style={styles.itemWrapper}>
      {/* --- Khu vực thông tin (Chuyển sang ProductManagement) --- */}
      <TouchableOpacity
        style={styles.infoArea}
        onPress={() =>
          navigation.navigate('ProductManagement', {
            categoryId: item.id,
            categoryName: item.name,
          })
        }>
        <Text style={[styles.icon, {color: PRIMARY_COLOR}]}>🛍️</Text>
        <View>
          <Text style={styles.catName}>{item.name}</Text>
          <Text style={styles.subText}>👉 Xem & Quản lý sản phẩm</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        {/* Nút Sửa */}
        <TouchableOpacity
          onPress={() => handleEditClick(item)}
          style={[styles.iconBtn, {backgroundColor: '#ffc107' + '30'}]}>
          <Text style={{fontSize: 18}}>✏️</Text>
        </TouchableOpacity>
        
        {/* Nút Xóa */}
        <TouchableOpacity
          onPress={() => handleDelete(item.id)}
          style={[styles.iconBtn, {backgroundColor: DELETE_COLOR + '30'}]}>
          <Text style={{fontSize: 18}}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#f0f2f5" />
        <View style={styles.container}>
            <Text style={styles.title}>QUẢN LÝ DANH MỤC SẢN PHẨM</Text>

            {/* Form Thêm/Sửa */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={[styles.input, editId && styles.inputEditing]}
                    placeholder={editId ? `Đang sửa: ${name}` : "Tên danh mục mới..."}
                    placeholderTextColor={editId ? PRIMARY_COLOR : '#999'}
                    value={name}
                    onChangeText={setName}
                />
                <TouchableOpacity 
                    style={[styles.addBtn, {backgroundColor: SAVE_COLOR}]} 
                    onPress={handleSave}
                >
                    <Text style={styles.addBtnText}>
                        {editId ? 'LƯU' : 'THÊM'}
                    </Text>
                </TouchableOpacity>
            </View>
            {editId && (
                <TouchableOpacity onPress={() => { setName(''); setEditId(null); }} style={styles.cancelEdit}>
                    <Text style={styles.cancelEditText}>X Hủy bỏ chỉnh sửa</Text>
                </TouchableOpacity>
            )}

            <FlatList
                data={cats}
                keyExtractor={item => item.id.toString()}
                renderItem={renderCategoryItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={() => (
                    <Text style={styles.emptyText}>Chưa có danh mục nào.</Text>
                )}
            />
        </View>
    </SafeAreaView>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f0f2f5',
    },
    container: {
        flex: 1, 
        padding: 15, 
        backgroundColor: '#f0f2f5'
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: PRIMARY_COLOR,
    },
    // --- Input Form ---
    inputContainer: {
        flexDirection: 'row', 
        marginBottom: 10,
        backgroundColor: CARD_BG_COLOR,
        borderRadius: 15,
        padding: 8,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    input: {
        flex: 1,
        padding: 12,
        borderRadius: 10,
        backgroundColor: INPUT_BG,
        fontSize: 16,
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    inputEditing: {
        borderColor: PRIMARY_COLOR, // Viền hồng khi đang sửa
        backgroundColor: '#fff',
    },
    addBtn: {
        justifyContent: 'center',
        paddingHorizontal: 15,
        borderRadius: 10,
    },
    addBtnText: {
        color: 'white', 
        fontWeight: 'bold', 
        fontSize: 16
    },
    cancelEdit: {
        marginBottom: 15,
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
    },
    cancelEditText: {
        color: DELETE_COLOR,
        fontSize: 14,
        fontWeight: '600',
    },
    // --- List Item ---
    listContent: {
        paddingBottom: 20,
    },
    itemWrapper: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        backgroundColor: CARD_BG_COLOR,
        marginBottom: 10,
        borderRadius: 15, // Bo góc lớn hơn
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.08,
        shadowRadius: 6,
    },
    infoArea: {
        flex: 1, 
        flexDirection: 'row', 
        alignItems: 'center',
    },
    icon: {
        fontSize: 28, 
        marginRight: 15,
    },
    catName: {
        fontSize: 17, 
        fontWeight: '700', 
        color: '#333'
    },
    subText: {
        fontSize: 13, 
        color: PRIMARY_COLOR, 
        marginTop: 2,
        fontWeight: '500',
    },
    actions: {
        flexDirection: 'row',
    },
    iconBtn: {
        padding: 10,
        marginLeft: 8,
        borderRadius: 10,
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        marginTop: 50,
        fontSize: 16,
    }
});

export default CategoryManagement;