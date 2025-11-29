import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {loginUser} from '../../database/db'; // Đảm bảo đường dẫn đúng

const {height} = Dimensions.get('window');
const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const TEXT_GRAY = '#666';
const INPUT_BORDER_COLOR = '#e0e0e0';

const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  // Đã bỏ state rememberMe

  const handleLogin = async () => {
    if (!username || !password) {
      return Alert.alert('Lỗi', 'Vui lòng nhập đủ thông tin');
    }

    const user = await loginUser(username, password);
    if (user) {
      Alert.alert('Thành công', `Chào mừng ${user.username}`, [
        {
          text: 'OK',
          onPress: () => {
            if (user.role === 'admin') {
              navigation.reset({
                index: 0,
                routes: [{name: 'AdminTab', params: {user}}],
              });
            } else {
              navigation.reset({
                index: 0,
                routes: [{name: 'UserTab', params: {user}}],
              });
            }
          },
        },
      ]);
    } else {
      Alert.alert('Lỗi', 'Sai tên đăng nhập hoặc mật khẩu!');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        {/* Top Wave Background */}
        <View style={styles.topWaveBackground} />

        {/* Content Card */}
        <View style={styles.card}>
          <Text style={styles.welcomeTitle}>ĐĂNG NHẬP</Text>

          {/* Username Input */}
          <Text style={styles.label}>Tên đăng nhập</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên đăng nhập (admin/user)"
              placeholderTextColor="#aaa"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          {/* Password Input */}
          <Text style={styles.label}>Mật khẩu</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập mật khẩu (123)"
              placeholderTextColor="#aaa"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            {/* Giữ lại icon mắt để dễ dàng thêm chức năng show/hide nếu cần */}
            <TouchableOpacity style={styles.eyeIconContainer}>
              <Text style={styles.eyeIcon}>👁️</Text>
            </TouchableOpacity>
          </View>

          {/* Đã bỏ Remember Me và Forgot Password */}

          {/* Login Button */}
          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
            <Text style={styles.loginBtnText}>ĐĂNG NHẬP</Text>
          </TouchableOpacity>

          {/* Don't have an Account */}
          <View style={styles.signupPrompt}>
            <Text style={styles.signupText}>Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.signupLink}>Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PRIMARY_COLOR,
  },
  container: {
    flex: 1,
    backgroundColor: PRIMARY_COLOR,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  // --- Wave Background ---
  topWaveBackground: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: height * 0.45,
    backgroundColor: PRIMARY_COLOR,
  },
  // --- Content Card ---
 card: {
    backgroundColor: '#fff',
    width: '90%', // Chiều rộng của form
    borderRadius: 30, // Bo góc lớn cho card chính
    padding: 25,
    paddingTop: 40,
    marginBottom: height * 0.2, // Khoảng cách từ dưới lên
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 15,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
    borderBottomWidth: 3,
    borderBottomColor: PRIMARY_COLOR,
    paddingBottom: 5,
    alignSelf: 'center',
  },
  // --- Input Styles ---
  label: {
    fontSize: 16,
    color: TEXT_GRAY,
    marginBottom: 8,
    marginTop: 15,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: INPUT_BORDER_COLOR,
    marginBottom: 15,
    paddingHorizontal: 15,
    height: 55,
  },
  inputIcon: {
    fontSize: 18,
    color: PRIMARY_COLOR,
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 0,
  },
  eyeIconContainer: {
    padding: 5,
  },
  eyeIcon: {
    fontSize: 18,
    color: '#ccc',
  },
  // --- Login Button ---
  loginBtn: {
    backgroundColor: PRIMARY_COLOR,
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: PRIMARY_COLOR,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
    marginBottom: 25,
    marginTop: 30, // Tăng khoảng cách sau khi bỏ Remember Me/Forgot Password
  },
  loginBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  // --- Signup Prompt ---
  signupPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    color: TEXT_GRAY,
    fontSize: 15,
  },
  signupLink: {
    color: PRIMARY_COLOR,
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default LoginScreen;