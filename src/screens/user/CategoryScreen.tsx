import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {useNavigation, useIsFocused} from '@react-navigation/native';
import {fetchCategories} from '../../database/db';
import {Category} from '../../types';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const BG_COLOR = '#f0f2f5';
const CARD_COLOR = '#fff';

const CategoryScreen = ({route}: any) => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const user = route.params?.user;
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (isFocused) {
      loadCategories();
    }
  }, [isFocused]);

  const loadCategories = async () => {
    const data = await fetchCategories();
    setCategories(data);
  };

  const renderCategoryItem = ({item}: {item: Category}) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() =>
        navigation.navigate('ProductsByCategory', {
          categoryId: item.id,
          categoryName: item.name,
          user: user,
        })
      }>
      {/* Thay thế icon cũ bằng biểu tượng nổi bật hơn */}
      <Text style={[styles.icon, {color: PRIMARY_COLOR}]}>🛍️</Text>
      
      <View style={{flex: 1}}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.subText}>Xem các sản phẩm</Text>
      </View>
      
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_COLOR} />
      <View style={styles.container}>
        <Text style={styles.title}>🛍️ DANH MỤC SẢN PHẨM</Text>
        
        <FlatList
          data={categories}
          keyExtractor={item => item.id.toString()}
          renderItem={renderCategoryItem}
          contentContainerStyle={{paddingBottom: 20}}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Chưa có danh mục nào để hiển thị.</Text>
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
  container: {flex: 1, backgroundColor: BG_COLOR, padding: 15},
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: PRIMARY_COLOR,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: CARD_COLOR,
    marginBottom: 10,
    borderRadius: 15, // Bo góc lớn hơn
    // Đổ bóng hiện đại
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  icon: {fontSize: 28, marginRight: 15},
  name: {fontSize: 18, fontWeight: '700', color: '#333'},
  subText: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  arrow: {
    fontSize: 24, 
    color: PRIMARY_COLOR, 
    fontWeight: 'bold'
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 50,
    fontSize: 16,
  }
});

export default CategoryScreen;