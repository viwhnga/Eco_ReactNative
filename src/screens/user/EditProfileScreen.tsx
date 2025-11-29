import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
  Modal,
} from 'react-native';
import {useNavigation, useIsFocused} from '@react-navigation/native';
import {updateUsername, updatePassword, fetchUserById, updateUserImage} from '../../database/db';
import {getProductImage, avatarSelectionList} from '../../utils/imageMap'; // ĐÃ SỬA: Import avatarSelectionList
import {User} from '../../types';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const BG_COLOR = '#f5f5f5'; // Nền nhẹ nhàng
const CARD_COLOR = '#fff';
const INPUT_BORDER_COLOR = '#e0e0e0';
const ACCENT_COLOR = '#4a90e2'; // Màu xanh phụ trợ

// ĐÃ SỬA: Lấy danh sách ảnh CHỈ từ avatarSelectionList
const AVATAR_LIST = avatarSelectionList; 

const EditProfileScreen = ({route}: any) => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const initialUser: User = route.params?.user; 

  const [currentUser, setCurrentUser] = useState<User>(initialUser);
  const [newUsername, setNewUsername] = useState(initialUser.username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  // Revert về state đơn giản cho Modal
  const [isImageModalVisible, setIsImageModalVisible] = useState(false); 

  // Tải lại thông tin user khi focus màn hình 
  useEffect(() => {
    if (isFocused && initialUser?.id) {
      loadUser();
    }
  }, [isFocused, initialUser]);

  const loadUser = async () => {
    const freshUser = await fetchUserById(initialUser.id);
    if (freshUser) {
      setCurrentUser(freshUser);
      setNewUsername(freshUser.username);
    }
  }

  // Hàm chung để cập nhật ảnh (chỉ từ Assets)
  const handleUpdateImage = async (imgName: string) => { 
    if (imgName === currentUser.img) {
      setIsImageModalVisible(false);
      return;
    }
    try {
      await updateUserImage(currentUser.id, imgName);
      const updatedUser = await fetchUserById(currentUser.id);

      if(updatedUser) {
        // Cập nhật params user trong Tab Navigator để Profile/Home refresh
        navigation.getParent()?.setParams({user: updatedUser}); 
        
        Alert.alert('Thành công', 'Đã cập nhật ảnh đại diện');
        setCurrentUser(updatedUser);
      }
    } catch (error) {
      console.error('Lỗi cập nhật ảnh:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật ảnh đại diện.');
    } finally {
      setIsImageModalVisible(false); // Đóng modal
    }
  };


  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) {
      return Alert.alert('Lỗi', 'Tên đăng nhập không được để trống.');
    }
    if (newUsername.trim() === currentUser.username) {
        return Alert.alert('Thông báo', 'Tên đăng nhập mới phải khác tên cũ.');
    }

    try {
      await updateUsername(currentUser.id, newUsername.trim());
      const updatedUser = await fetchUserById(currentUser.id);

      if(updatedUser) {
        navigation.getParent()?.setParams({user: updatedUser}); 
        
        Alert.alert('Thành công', `Đã cập nhật tên đăng nhập thành ${newUsername.trim()}`);
        setCurrentUser(updatedUser);
      }
    } catch (error: any) {
      if (error.message?.includes('UNIQUE constraint failed')) {
        Alert.alert('Lỗi', 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.');
      } else {
        console.error('Lỗi cập nhật username:', error);
        Alert.alert('Lỗi', 'Không thể cập nhật tên đăng nhập.');
      }
    }
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || !confirmPassword) {
      return Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu mới và xác nhận.');
    }
    if (newPassword.length < 4) { 
      return Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 4 ký tự.');
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp.');
    }

    try {
      await updatePassword(currentUser.id, newPassword);
      Alert.alert('Thành công', 'Đã cập nhật mật khẩu thành công!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Lỗi cập nhật mật khẩu:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật mật khẩu.');
    }
  };

  // Render Modal đơn giản (chỉ Asset Grid)
  const renderImageModal = () => (
    <Modal
      visible={isImageModalVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setIsImageModalVisible(false)}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>🖼️ CHỌN ẢNH ĐẠI DIỆN</Text>
          
          <ScrollView style={styles.modalScrollArea}>
              <View style={styles.imageGrid}>
                  {AVATAR_LIST.map((imgName, index) => (
                      <TouchableOpacity
                          key={index}
                          style={[
                              styles.imageChoice,
                              currentUser.img === imgName && styles.imageChoiceActive,
                          ]}
                          onPress={() => handleUpdateImage(imgName)}>
                          <Image
                              source={getProductImage(imgName)}
                              style={styles.modalImg}
                          />
                      </TouchableOpacity>
                  ))}
              </View>
          </ScrollView>
          
          <TouchableOpacity
            style={[styles.closeBtn, {backgroundColor: PRIMARY_COLOR}]}
            onPress={() => setIsImageModalVisible(false)}>
            <Text style={styles.closeBtnText}>ĐÓNG</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );


  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_COLOR} />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>CẬP NHẬT THÔNG TIN CÁ NHÂN</Text>
        
        {/* Cập nhật Ảnh đại diện */}
        <View style={[styles.card, styles.avatarCard]}>
            <Text style={[styles.cardTitle, {color: PRIMARY_COLOR}]}>🖼️ Ảnh đại diện</Text>
            
            <Image
                source={getProductImage(currentUser.img || 'anh10.png')}
                style={styles.avatarPreview}
            />
            
            <Text style={styles.currentUsernameLabel}>{currentUser.username}</Text>
            
            <TouchableOpacity 
                style={[styles.btn, styles.imageSelectBtn]} 
                onPress={() => setIsImageModalVisible(true)}> 
                <Text style={styles.btnText}>CHỌN ẢNH KHÁC</Text>
            </TouchableOpacity>
        </View>


        {/* Cập nhật Tên đăng nhập */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, {color: ACCENT_COLOR}]}>👤 Tên đăng nhập</Text>
          
          <Text style={styles.inputLabel}>Tên đăng nhập mới</Text>
          <TextInput
            style={styles.input}
            placeholder="Tên đăng nhập mới"
            placeholderTextColor="#999"
            value={newUsername}
            onChangeText={setNewUsername}
            autoCapitalize="none"
          />
          <TouchableOpacity 
            style={[styles.btn, styles.primaryBtn]} 
            onPress={handleUpdateUsername}>
            <Text style={styles.btnText}>LƯU TÊN ĐĂNG NHẬP MỚI</Text>
          </TouchableOpacity>
        </View>

        {/* Cập nhật Mật khẩu */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, {color: '#dc3545'}]}>🔒 Mật khẩu</Text>
          
          <Text style={styles.inputLabel}>Mật khẩu mới</Text>
          <TextInput
            style={styles.input}
            placeholder="Mật khẩu mới"
            placeholderTextColor="#999"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />

          <Text style={styles.inputLabel}>Xác nhận mật khẩu mới</Text>
          <TextInput
            style={styles.input}
            placeholder="Xác nhận mật khẩu mới"
            placeholderTextColor="#999"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity 
            style={[styles.btn, styles.secondaryBtn]} 
            onPress={handleUpdatePassword}>
            <Text style={styles.btnText}>LƯU MẬT KHẨU MỚI</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
      {renderImageModal()}
    </SafeAreaView>
  );
};

// --- STYLES ĐÃ CẢI THIỆN ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  container: {
    padding: 15,
    paddingBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 25,
    textAlign: 'center',
    color: PRIMARY_COLOR,
  },
  card: {
    backgroundColor: CARD_COLOR,
    padding: 20,
    borderRadius: 15, // Bo góc lớn
    marginBottom: 20,
    // Bóng đổ chuyên nghiệp
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  avatarCard: {
    alignItems: 'center', 
    paddingTop: 30,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: PRIMARY_COLOR + '30',
    paddingBottom: 8,
    width: '100%',
    textAlign: 'center', 
  },
  currentUsernameLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    marginTop: -5,
  },
  avatarPreview: { 
    width: 120, // Kích thước lớn hơn
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: PRIMARY_COLOR,
    marginBottom: 15,
  },
  imageSelectBtn: { 
      backgroundColor: ACCENT_COLOR, // Màu xanh nổi bật
      width: '80%',
      marginTop: 5,
      shadowColor: ACCENT_COLOR,
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 5,
  },
  inputLabel: {
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: INPUT_BORDER_COLOR,
    padding: 12,
    marginBottom: 15, // Khoảng cách input
    borderRadius: 10,
    backgroundColor: BG_COLOR,
    fontSize: 16,
    color: '#333',
    width: '100%',
  },
  btn: {
    padding: 15,
    borderRadius: 12, // Bo góc đồng nhất
    alignItems: 'center',
    marginTop: 15,
  },
  primaryBtn: {
    backgroundColor: PRIMARY_COLOR,
    shadowColor: PRIMARY_COLOR,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  secondaryBtn: {
    backgroundColor: '#dc3545', // Màu đỏ cho mật khẩu (hành động quan trọng)
    shadowColor: '#dc3545',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // --- Modal Styles ---
  modalContainer: { 
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)', // Nền tối hơn
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%', // Giới hạn chiều cao cho scroll view
    backgroundColor: CARD_COLOR,
    borderRadius: 20, 
    padding: 20,
    alignItems: 'center',
  },
  modalScrollArea: {
      width: '100%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: PRIMARY_COLOR,
  },
  // Style cho lưới ảnh Assets
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingBottom: 20,
  },
  imageChoice: {
    width: '30%',
    aspectRatio: 1,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3, // Viền dày hơn
    borderColor: '#eee',
    borderRadius: 10,
    padding: 5,
    backgroundColor: BG_COLOR,
  },
  imageChoiceActive: {
    borderColor: PRIMARY_COLOR,
    backgroundColor: PRIMARY_COLOR + '10',
  },
  modalImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
    borderRadius: 8,
  },
  closeBtn: {
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    width: '100%',
  },
  closeBtnText: {
    color: 'white', 
    fontWeight: 'bold'
  }
});

export default EditProfileScreen;