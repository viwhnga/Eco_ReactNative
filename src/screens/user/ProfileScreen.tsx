import React, { useState, useEffect } from 'react'; 
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert, 
  SafeAreaView,
} from 'react-native';
import {useNavigation, useIsFocused} from '@react-navigation/native'; 
import {getProductImage} from '../../utils/imageMap'; 
import {fetchUserById} from '../../database/db'; 
import {User} from '../../types'; 

const PRIMARY_COLOR = '#ff6b81'; 
const SECONDARY_COLOR = '#4a90e2'; 

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  
  // --- Style cho GIAO DIỆN KHÁCH ---
  containerCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#fff',
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    marginBottom: 10,
  },
  guestSubtitle: {
    fontSize: 15,
    color: '#777',
    textAlign: 'center',
    marginBottom: 30,
  },
  actionBtn: {
    padding: 15,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  primaryBtn: {
    backgroundColor: PRIMARY_COLOR,
  },
  primaryBtnText: {
    fontWeight: '700',
    fontSize: 16,
    color: '#fff',
  },
  secondaryBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: PRIMARY_COLOR,
  },
  secondaryBtnText: {
    fontWeight: '700',
    fontSize: 16,
    color: PRIMARY_COLOR,
  },

  // --- Style cho GIAO DIỆN ĐÃ ĐĂNG NHẬP ---
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: PRIMARY_COLOR, // Viền avatar màu hồng
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  roleTag: {
    backgroundColor: PRIMARY_COLOR + '20', // Màu hồng nhạt
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  roleText: {
    color: PRIMARY_COLOR,
    fontWeight: '600',
    fontSize: 12,
  },

  body: {
    paddingHorizontal: 15,
  },
  
  // Menu Item
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 5,
    borderLeftColor: SECONDARY_COLOR, // Dùng màu xanh cho lịch sử
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  primaryItem: {
    borderLeftColor: PRIMARY_COLOR, // Màu hồng cho Cập nhật thông tin
  },
  primaryItemText: {
    fontWeight: '600',
    fontSize: 16,
    color: PRIMARY_COLOR,
  },
  adminItem: {
    borderLeftColor: '#28a745', // Màu xanh lá cho Admin
  },
  menuItemText: {
    fontWeight: '600',
    fontSize: 16,
    color: '#444',
  },
  adminItemText: {
    fontWeight: '600',
    fontSize: 16,
    color: '#28a745',
  },
  chevron: {
    fontSize: 18,
    color: '#ccc',
    fontWeight: '300',
  },

  // Logout Button
  logoutBtn: {
    backgroundColor: '#dc3545',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#dc3545',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 10,
  },
  logoutBtnText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
});
// -------------------------------------------------------------------


const ProfileScreen = ({route}: any) => {
  const initialUser: User = route.params?.user;
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [currentUser, setCurrentUser] = useState<User | undefined>(initialUser); // Khai báo state để lưu user hiện tại

  // Logic Tải lại user khi màn hình được focus
  useEffect(() => {
    if (isFocused && initialUser?.id) {
        // Luôn fetch user mới nhất từ DB khi màn hình được focus
        fetchUserById(initialUser.id).then(freshUser => {
            if (freshUser) {
                setCurrentUser(freshUser);
            }
        });
    }
  }, [isFocused, initialUser?.id]);


  const handleLogout = () => {
    navigation.reset({
      index: 0,
      routes: [{name: 'GuestTab'}],
    });
  };

  const handleHistory = () => {
    navigation.navigate('OrderHistory', {user: currentUser});
  };

  const userToDisplay = currentUser || initialUser; // Sử dụng state nếu có

  if (!userToDisplay) { 
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.containerCenter}>
          <Text style={styles.guestTitle}>Chào mừng đến với cửa hàng!</Text>
          <Text style={styles.guestSubtitle}>
            Vui lòng đăng nhập để xem thông tin cá nhân và lịch sử mua hàng.
          </Text>

          <TouchableOpacity
            style={[styles.actionBtn, styles.primaryBtn]}
            onPress={() => navigation.navigate('Login')}>
            <Text style={styles.primaryBtnText}>Đăng nhập ngay</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.secondaryBtn]}
            onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.secondaryBtnText}>Đăng ký tài khoản</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={getProductImage(userToDisplay.img || 'anh10.png')} 
          style={styles.avatar}
        />
        <Text style={styles.username}>{userToDisplay.username}</Text>
        <View style={styles.roleTag}>
          <Text style={styles.roleText}>{userToDisplay.role.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.body}>
        {/* Nút Cập nhật thông tin */}
        <TouchableOpacity
          style={[styles.menuItem, styles.primaryItem]}
          onPress={() => navigation.navigate('EditProfile', {user: userToDisplay})}> 
          <Text style={styles.primaryItemText}>⚙️ Cập nhật thông tin cá nhân</Text>
          <Text style={styles.chevron}>&gt;</Text>
        </TouchableOpacity>

        {/* Nút Lịch sử mua hàng */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={handleHistory}>
          <Text style={styles.menuItemText}>📜 Lịch sử mua hàng</Text>
          <Text style={styles.chevron}>&gt;</Text>
        </TouchableOpacity>

        {/* Nút Quản trị (Chỉ Admin) */}
        {userToDisplay.role === 'admin' && ( 
          <TouchableOpacity
            style={[styles.menuItem, styles.adminItem]}
            onPress={() => navigation.navigate('AdminTab', {user: userToDisplay})}> 
            <Text style={styles.adminItemText}>🛠️ Vào trang quản trị</Text>
            <Text style={styles.chevron}>&gt;</Text>
          </TouchableOpacity>
        )}

        {/* Nút Đăng xuất */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>🚪 Đăng xuất</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ProfileScreen;