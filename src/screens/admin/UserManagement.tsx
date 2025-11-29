import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {fetchUsers, deleteUser, updateUserRole} from '../../database/db';
import {User} from '../../types';

const PRIMARY_COLOR = '#ff6b81'; // Màu hồng chủ đạo
const CARD_BG_COLOR = '#fff';
const ROLE_ADMIN_COLOR = '#4CAF50'; // Xanh lá
const ROLE_USER_COLOR = '#2196F3'; // Xanh dương
const DELETE_COLOR = '#dc3545'; // Đỏ

// Tiêu chí B.5: Quản trị user
const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setUsers(await fetchUsers());
  };

  const handleDelete = (id: number, username: string) => {
    if (username === 'admin') {
      return Alert.alert('Lỗi', 'Không thể xóa Admin gốc');
    }
    Alert.alert(
      'Xác nhận Xóa',
      `Bạn có chắc chắn muốn xóa người dùng "${username}" không?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            await deleteUser(id);
            load();
            Alert.alert('Thông báo', `Đã xóa người dùng ${username}.`);
          },
        },
      ],
    );
  };

  const handleRole = async (
    id: number,
    currentRole: string,
    username: string,
  ) => {
    if (username === 'admin') {
      return Alert.alert('Lỗi', 'Không thể thay đổi Role của Admin gốc.');
    }
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const message = `Chuyển ${username} từ ${currentRole.toUpperCase()} sang ${newRole.toUpperCase()}?`;

    Alert.alert('Đổi Quyền', message, [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Đồng ý',
        onPress: async () => {
          await updateUserRole(id, newRole);
          load();
          Alert.alert('Thành công', `Đã chuyển Role của ${username} thành ${newRole}.`);
        },
      },
    ]);
  };

  const renderUserItem = ({item}: {item: User}) => {
    const isMainAdmin = item.username === 'admin';
    const nextRole = item.role === 'admin' ? 'USER' : 'ADMIN';
    const roleColor = item.role === 'admin' ? ROLE_ADMIN_COLOR : ROLE_USER_COLOR;

    return (
      <View style={styles.itemCard}>
        <View style={styles.userInfo}>
          <Text style={styles.username}>{item.username}</Text>
          <View style={[styles.roleTag, {backgroundColor: roleColor + '20'}]}>
            <Text style={[styles.roleText, {color: roleColor}]}>
              {item.role.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {/* Nút Đổi Role */}
          <TouchableOpacity
            onPress={() => handleRole(item.id, item.role, item.username)}
            style={[
              styles.btn,
              styles.roleBtn,
              isMainAdmin && styles.disabledBtn, // Vô hiệu hóa nút
            ]}
            disabled={isMainAdmin}>
            <Text style={styles.roleBtnText}>
              Đổi sang {nextRole}
            </Text>
          </TouchableOpacity>

          {/* Nút Xóa */}
          <TouchableOpacity
            onPress={() => handleDelete(item.id, item.username)}
            style={[
              styles.btn,
              styles.deleteBtn,
              isMainAdmin && styles.disabledBtn, // Vô hiệu hóa nút
            ]}
            disabled={isMainAdmin}>
            <Text style={styles.deleteBtnText}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.fullContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#f0f2f5" />
      <FlatList
        data={users}
        keyExtractor={item => item.id.toString()}
        renderItem={renderUserItem}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={() => (
          <Text style={styles.headerTitle}>Danh Sách Người Dùng ({users.length})</Text>
        )}
        ListEmptyComponent={() => (
            <Text style={styles.emptyText}>Không có người dùng nào được tìm thấy.</Text>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  fullContainer: {
    flex: 1,
    backgroundColor: '#f0f2f5', // Nền nhẹ
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 15,
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  listContainer: {
    paddingHorizontal: 10,
    paddingBottom: 20,
  },
  // --- Item Card Style ---
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: CARD_BG_COLOR,
    marginBottom: 10,
    borderRadius: 12, // Bo góc hiện đại
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userInfo: {
    flex: 1,
    marginRight: 10,
  },
  username: {
    fontWeight: '700',
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  // Role Tag Style
  roleTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // --- Actions ---
  actions: {
    flexDirection: 'row',
  },
  btn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBtn: {
    backgroundColor: PRIMARY_COLOR, // Màu hồng cho nút Đổi Role
  },
  roleBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 13,
  },
  deleteBtn: {
    backgroundColor: DELETE_COLOR,
  },
  deleteBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 13,
  },
  disabledBtn: {
    opacity: 0.5,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 50,
    fontSize: 16,
  }
});

export default UserManagement;