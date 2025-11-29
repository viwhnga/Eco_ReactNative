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
import {registerUser} from '../../database/db';

const {height} = Dimensions.get('window');
const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const TEXT_GRAY = '#666';
const INPUT_BORDER_COLOR = '#e0e0e0';

const SignupScreen = () => {
  const navigation = useNavigation<any>();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // Thêm trường xác nhận

  const handleSignup = async () => {
    try {
      if (!username || !password || !confirmPassword) {
        Alert.alert('Lỗi', 'Vui lòng nhập đủ thông tin');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp.');
        return;
      }

      await registerUser(username, password);
      Alert.alert('Thành công', 'Đăng ký thành công! Vui lòng đăng nhập.', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Login'), // Chuyển sang Login
        },
      ]);
    } catch (e) {
      // Giả định lỗi: Tên đăng nhập đã tồn tại
      Alert.alert('Lỗi', 'Tên đăng nhập đã tồn tại');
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
          <Text style={styles.welcomeTitle}>ĐĂNG KÝ</Text>

          {/* Username Input */}
          <Text style={styles.label}>Tên đăng nhập</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên đăng ký"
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
              placeholder="Nhập mật khẩu"
              placeholderTextColor="#aaa"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
          
          {/* ĐÃ THÊM: Confirm Password Input */}
          <Text style={styles.label}>Xác nhận mật khẩu</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>🔑</Text>
            <TextInput
              style={styles.input}
              placeholder="Xác nhận mật khẩu"
              placeholderTextColor="#aaa"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          {/* Signup Button */}
          <TouchableOpacity style={styles.signupBtn} onPress={handleSignup}>
            <Text style={styles.signupBtnText}>ĐĂNG KÝ TÀI KHOẢN</Text>
          </TouchableOpacity>

          {/* Login Link */}
          <View style={styles.loginPrompt}>
            <Text style={styles.loginText}>Đã có tài khoản? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Đăng nhập ngay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

// --- STYLES ---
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
    height: height * 0.35, // Giảm chiều cao sóng để chừa chỗ cho form
    backgroundColor: PRIMARY_COLOR,
  },
  // --- Content Card (Form) ---
  card: {
    backgroundColor: '#fff',
    width: '90%',
    borderRadius: 30,
    padding: 25,
    paddingTop: 40,
    marginBottom: height * 0.2, // Đẩy lên cao hơn một chút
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
    marginBottom: 20,
    textAlign: 'left',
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
    marginTop: 10,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: INPUT_BORDER_COLOR,
    marginBottom: 10,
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
  // --- Signup Button ---
  signupBtn: {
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
    marginTop: 25,
  },
  signupBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  // --- Login Link ---
  loginPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: TEXT_GRAY,
    fontSize: 15,
  },
  loginLink: {
    color: PRIMARY_COLOR,
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default SignupScreen;