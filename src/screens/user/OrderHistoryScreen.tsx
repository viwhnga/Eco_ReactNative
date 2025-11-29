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
import {getOrderHistory, fetchOrderItems} from '../../database/db'; 
import {Order, OrderItem, OrderStatus} from '../../types';

const PRIMARY_COLOR = '#ff6b81';
const BG_COLOR = '#f0f2f5';
const CARD_COLOR = '#fff';
const ACCENT_COLOR = '#dc3545'; // Màu đỏ cho giá

// ĐÃ CẬP NHẬT: Map trạng thái và màu sắc
const STATUS_COLORS: {[key in OrderStatus]: string} = {
  new: '#6c757d', // Xám - Đơn hàng mới
  waiting_payment: '#ffc107', // Vàng - Chờ thanh toán
  confirmed: '#007bff', // Xanh dương - Đã xác nhận
  processing: '#20c997', // Xanh ngọc - Đang xử lý
  shipping: '#fd7e14', // Cam - Đang vận chuyển
  completed: '#28a745', // Xanh lá - Hoàn tất
  cancelled: '#dc3545', // Đỏ - Đã hủy
  returned: '#6f42c1', // Tím - Trả hàng
};

// ĐÃ THÊM: Map trạng thái và tên hiển thị tiếng Việt
const STATUS_LABELS: {[key in OrderStatus]: string} = {
    new: 'Đơn hàng mới',
    waiting_payment: 'Chờ thanh toán',
    confirmed: 'Đã xác nhận',
    processing: 'Đang xử lý',
    shipping: 'Đang vận chuyển',
    completed: 'Hoàn tất',
    cancelled: 'Đã hủy',
    returned: 'Trả hàng/Hoàn tiền',
}

// Component con để hiển thị chi tiết sản phẩm trong đơn hàng
const OrderItemDetail = ({item}: {item: OrderItem}) => (
  <View style={itemStyles.container}>
    <Text style={itemStyles.name} numberOfLines={2}>
      {item.productName}
    </Text>
    <View style={itemStyles.info}>
      <Text style={itemStyles.qty}>x{item.quantity}</Text>
      <Text style={itemStyles.price}>
        {(item.price * item.quantity).toLocaleString()} đ
      </Text>
    </View>
  </View>
);

const OrderHistoryScreen = ({route}: any) => {
  const {user} = route.params;
  // Sử dụng OrderItem[] cho kiểu dữ liệu items để hiển thị chi tiết
  const [orders, setOrders] = useState<(Order & {isExpanded?: boolean, items?: OrderItem[]})[]>([]);
  const [loadingItems, setLoadingItems] = useState<number[]>([]);

  useEffect(() => {
    getOrderHistory(user.id).then((data: Order[]) => {
      // Thêm trạng thái isExpanded = false ban đầu cho mỗi đơn hàng
      setOrders(data.map(order => ({...order, isExpanded: false})));
    });
  }, [user.id]);

  const toggleExpand = async (orderId: number, index: number) => {
    const orderToToggle = orders[index];

    // Nếu đang mở, chỉ đóng lại
    if (orderToToggle.isExpanded) {
      setOrders(prev =>
        prev.map(o =>
          o.id === orderId ? {...o, isExpanded: false} : o,
        ),
      );
      return;
    }

    // Nếu đang đóng và chưa có items, fetch items
    if (!orderToToggle.items) {
      setLoadingItems(prev => [...prev, orderId]);
      try {
        // Gọi hàm fetchOrderItems mới từ database
        const items = await fetchOrderItems(orderId); 
        setOrders(prev =>
          prev.map(o =>
            o.id === orderId
              ? {...o, items: items as OrderItem[], isExpanded: true}
              : o,
          ),
        );
      } catch (error) {
        console.error('Lỗi khi lấy Order Items:', error);
      } finally {
        setLoadingItems(prev => prev.filter(id => id !== orderId));
      }
    } else {
      // Nếu đã có items, chỉ mở ra
      setOrders(prev =>
        prev.map(o =>
          o.id === orderId ? {...o, isExpanded: true} : o,
        ),
      );
    }
  };

  const renderOrder = ({item, index}: {item: Order & {isExpanded?: boolean, items?: OrderItem[]}, index: number}) => {
    const statusColor = STATUS_COLORS[item.status as OrderStatus] || '#6c757d';
    const isLoading = loadingItems.includes(item.id);

    return (
      <View style={styles.orderCard}>
        <TouchableOpacity 
          style={styles.header}
          onPress={() => toggleExpand(item.id, index)}
          disabled={isLoading}>
          
          <View style={{flex: 1}}>
            <Text style={styles.orderId}>
              Đơn hàng <Text style={{color: PRIMARY_COLOR, fontWeight: '900'}}>#{item.id}</Text>
            </Text>
            <Text style={styles.date}>Ngày đặt: {item.orderDate?.split(' ')[0]}</Text>
            <Text style={[styles.status, {color: statusColor, borderColor: statusColor}]}>
              {STATUS_LABELS[item.status as OrderStatus].toUpperCase()} 
            </Text>
          </View>

          <View style={styles.totalInfo}>
            <Text style={styles.totalLabel}>TỔNG CỘNG</Text>
            <Text style={styles.totalPrice}>
              {item.totalPrice.toLocaleString()} đ
            </Text>
            <Text style={styles.chevron}>
              {isLoading ? 'Đang tải...' : (item.isExpanded ? '▼' : '›')}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Chi tiết đơn hàng (Chỉ hiển thị khi mở) */}
        {item.isExpanded && (
          <View style={styles.itemsContainer}>
            <Text style={styles.itemTitle}>Chi tiết sản phẩm:</Text>
            {isLoading ? (
                <Text style={{color: '#999', paddingVertical: 10, textAlign: 'center'}}>
                    Đang tải chi tiết đơn hàng...
                </Text>
            ) : item.items && item.items.length > 0 ? (
              item.items.map(i => <OrderItemDetail key={i.id} item={i} />)
            ) : (
              <Text style={{color: '#999', paddingVertical: 10}}>
                Không có sản phẩm nào.
              </Text>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_COLOR} />
      <View style={styles.container}>
        <Text style={styles.screenTitle}>📜 LỊCH SỬ MUA HÀNG</Text>
        <FlatList
          data={orders}
          keyExtractor={item => item.id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={{paddingBottom: 20}}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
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
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: BG_COLOR,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: PRIMARY_COLOR,
  },
  orderCard: {
    backgroundColor: CARD_COLOR,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 5,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#777',
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    alignSelf: 'flex-start',
    marginTop: 5,
    borderWidth: 1,
  },
  totalInfo: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 12,
    color: '#888',
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: ACCENT_COLOR,
    marginTop: 4,
  },
  chevron: {
    fontSize: 18,
    color: PRIMARY_COLOR,
    marginTop: 5,
    fontWeight: 'bold',
  },
  itemsContainer: {
    padding: 15,
    backgroundColor: '#fafafa',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#555',
    marginBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingBottom: 5,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#999',
  },
});

const itemStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  name: {
    flex: 3,
    fontSize: 14,
    color: '#333',
  },
  info: {
    flexDirection: 'row',
    flex: 2,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  qty: {
    fontSize: 14,
    color: '#777',
    marginRight: 10,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: ACCENT_COLOR,
    minWidth: 80,
    textAlign: 'right',
  },
});

export default OrderHistoryScreen;