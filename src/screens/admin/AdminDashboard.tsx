import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const CARD_BG_COLOR = '#fff';
const TEXT_COLOR_DARK = '#333';
const TEXT_COLOR_LIGHT = '#666';

const AdminDashboard = ({route}: any) => {
  const user = route.params?.user;
  const navigation = useNavigation<any>();

  // Dữ liệu cho các nút chức năng
  const adminMenuItems = [
    {
      id: 'user',
      title: 'Quản lý User',
      description: 'Xem, xóa, phân quyền người dùng',
      icon: '👤',
      color: '#4CAF50', // Xanh lá
      screen: 'UserManagement',
    },
    {
      id: 'category',
      title: 'Quản lý Danh mục',
      description: 'Thêm loại mới, thêm sản phẩm vào loại',
      icon: '📂',
      color: '#2196F3', // Xanh dương
      screen: 'CategoryManagement',
    },
    {
      id: 'product',
      title: 'Quản lý Sản phẩm',
      description: 'Thêm, sửa, xóa giá và ảnh sản phẩm',
      icon: '📦',
      color: '#FF9800', // Cam
      screen: 'ProductManagement',
    },
    {
      id: 'order',
      title: 'Quản lý Đơn hàng',
      description: 'Xem đơn hàng, duyệt đơn',
      icon: '🧾',
      color: PRIMARY_COLOR, // Hồng
      screen: 'OrderManagement',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={PRIMARY_COLOR} />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>TRANG QUẢN TRỊ</Text>
          <Text style={styles.welcomeText}>
            Xin chào, <Text style={styles.adminUsername}>{user?.username}</Text>
          </Text>
        </View>

        {/* Menu Items */}
        <View style={styles.menuGrid}>
          {adminMenuItems.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.menuCard, {borderLeftColor: item.color}]}
              onPress={() => navigation.navigate(item.screen)}>
              <View style={styles.cardContent}>
                <Text style={[styles.cardIcon, {color: item.color}]}>{item.icon}</Text>
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardDescription}>{item.description}</Text>
                </View>
                <Text style={styles.cardArrow}>&gt;</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PRIMARY_COLOR, // Nền trên cùng
  },
  container: {
    flexGrow: 1,
    padding: 15,
    backgroundColor: '#f0f2f5', // Nền tổng thể nhẹ nhàng
  },

  // --- Header ---
  header: {
    backgroundColor: PRIMARY_COLOR,
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 2,
  },
  welcomeText: {
    fontSize: 18,
    color: '#fff',
  },
  adminUsername: {
    fontWeight: 'bold',
    color: '#fff', // Giữ màu trắng cho nổi bật
  },

  // --- Menu Grid ---
  menuGrid: {
    // Nếu muốn grid 2 cột, có thể dùng FlatList hoặc flexWrap
    // Hiện tại là các card xếp dọc
  },
  menuCard: {
    backgroundColor: CARD_BG_COLOR,
    padding: 18,
    borderRadius: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 5,
    borderLeftWidth: 6, // Đường kẻ màu bên trái
    borderLeftColor: '#ccc', // Mặc định
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardIcon: {
    fontSize: 32,
    marginRight: 15,
    width: 40, // Đảm bảo icon có đủ không gian
    textAlign: 'center',
  },
  cardTextContainer: {
    flex: 1, // Để phần text chiếm hết không gian còn lại
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_COLOR_DARK,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: TEXT_COLOR_LIGHT,
  },
  cardArrow: {
    fontSize: 20,
    color: '#ccc',
    marginLeft: 15,
    fontWeight: '300',
  },
});

export default AdminDashboard;