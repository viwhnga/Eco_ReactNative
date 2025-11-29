import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  Modal, // ĐÃ THÊM: Import Modal
  ScrollView, // ĐÃ THÊM: Import ScrollView
} from 'react-native';
import {getAllOrders, updateOrderStatus, fetchOrderItems} from '../../database/db'; 
import {Order, OrderItem, OrderStatus} from '../../types'; 

const PRIMARY_COLOR = '#ff6b81';
const BG_COLOR = '#f0f2f5';
const CARD_COLOR = '#fff';
const ACCENT_COLOR = '#dc3545';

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

// Map trạng thái và tên hiển thị tiếng Việt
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

const OrderManagement = () => {
  const [orders, setOrders] = useState<(Order & {isExpanded?: boolean, items?: OrderItem[]})[]>([]); 
  const [loadingItems, setLoadingItems] = useState<number[]>([]);
  // ĐÃ THÊM: State quản lý Modal
  const [isStatusModalVisible, setIsStatusModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    load();
  }, []);
  
  const load = async () => {
    const fetchedOrders = await getAllOrders();
    setOrders(fetchedOrders.map((order: any) => ({...order, isExpanded: false})));
  };

  const changeStatus = (id: number, currentStatus: string) => {
    const order = orders.find(o => o.id === id);
    if (order) {
        setSelectedOrder(order);
        setIsStatusModalVisible(true);
    }
  };
  
  const updateAndReload = async (id: number, status: OrderStatus) => {
      await updateOrderStatus(id, status); 
      Alert.alert('Thành công', `Đã cập nhật đơn hàng #${id} sang trạng thái ${STATUS_LABELS[status]}.`);

      // Cập nhật ngay trong state
      setOrders(prev => 
          prev.map(o => 
              o.id === id 
              ? {...o, status: status, isExpanded: false} 
              : o
          )
      );
  };
  
  const handleStatusSelect = (status: OrderStatus) => {
    if (selectedOrder) {
        updateAndReload(selectedOrder.id, status);
    }
    setIsStatusModalVisible(false);
    setSelectedOrder(null);
  };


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
            <Text style={styles.user}>User: {item.username}</Text>
            <Text style={styles.date}>Ngày đặt: {item.orderDate?.split(' ')[0]}</Text>
            <Text style={[styles.status, {color: statusColor, borderColor: statusColor}]}>
              TT: {STATUS_LABELS[item.status as OrderStatus].toUpperCase()} 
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

        {/* Nút CẬP NHẬT TRẠNG THÁI (Luôn hiển thị) */}
        <TouchableOpacity
            onPress={() => changeStatus(item.id, item.status)}
            style={[styles.statusBtn, {backgroundColor: PRIMARY_COLOR}]}
          >
            <Text style={styles.statusBtnText}>CẬP NHẬT TRẠNG THÁI</Text>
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
            
            {/* Nút cập nhật lại ở cuối chi tiết */}
            <TouchableOpacity
                onPress={() => changeStatus(item.id, item.status)}
                style={[styles.statusBtnSmall, {backgroundColor: PRIMARY_COLOR}]}
            >
                <Text style={styles.statusBtnTextSmall}>THAY ĐỔI TRẠNG THÁI</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };
  
  const renderStatusUpdateModal = () => {
    if (!selectedOrder) return null;
    
    const currentStatus = selectedOrder.status as OrderStatus;
    const statuses: OrderStatus[] = ['new', 'waiting_payment', 'confirmed', 'processing', 'shipping', 'completed', 'cancelled', 'returned'];

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={isStatusModalVisible}
            onRequestClose={() => setIsStatusModalVisible(false)}
        >
            <View style={modalStyles.centeredView}>
                <View style={modalStyles.modalView}>
                    <Text style={modalStyles.modalTitle}>
                        Cập nhật Đơn #{selectedOrder.id}
                    </Text>
                    <Text style={modalStyles.currentStatusText}>
                        (Hiện tại: {STATUS_LABELS[currentStatus]})
                    </Text>

                    <ScrollView style={{width: '100%', maxHeight: 350, paddingHorizontal: 15, marginTop: 10}}>
                        {statuses.map(status => (
                            status !== currentStatus && (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        modalStyles.statusOptionBtn,
                                        {backgroundColor: STATUS_COLORS[status]},
                                        status === 'cancelled' || status === 'returned' ? modalStyles.destructiveOption : null,
                                    ]}
                                    onPress={() => handleStatusSelect(status)}
                                >
                                    <Text style={modalStyles.statusIcon}>
                                        {status === 'completed' ? '✅' : status === 'cancelled' ? '❌' : '▶️'}
                                    </Text>
                                    <Text style={modalStyles.statusOptionText}>
                                        {STATUS_LABELS[status].toUpperCase()}
                                    </Text>
                                </TouchableOpacity>
                            )
                        ))}
                    </ScrollView>

                    <TouchableOpacity
                        style={modalStyles.closeButton}
                        onPress={() => setIsStatusModalVisible(false)}
                    >
                        <Text style={modalStyles.closeButtonText}>HỦY</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};


  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={BG_COLOR} />
      <View style={styles.container}>
        <Text style={styles.screenTitle}>🛠️ QUẢN LÝ ĐƠN HÀNG</Text>
        <FlatList
          data={orders}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={{paddingBottom: 20}}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Chưa có đơn hàng nào.</Text>
          }
        />
      </View>
      {renderStatusUpdateModal()}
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
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  user: {
      fontSize: 14,
      color: '#555',
      marginBottom: 2,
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
  statusBtn: {
      padding: 12,
      alignItems: 'center',
      borderBottomLeftRadius: 12,
      borderBottomRightRadius: 12,
      marginTop: 5,
  },
  statusBtnText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 15,
  },
  statusBtnSmall: {
      padding: 8,
      alignItems: 'center',
      borderRadius: 10,
      marginTop: 15,
  },
  statusBtnTextSmall: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 14,
  }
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

const modalStyles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
    },
    modalView: {
        width: '90%',
        backgroundColor: CARD_COLOR,
        borderRadius: 15,
        paddingVertical: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: PRIMARY_COLOR,
        marginBottom: 5,
    },
    currentStatusText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 15,
    },
    statusOptionBtn: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderRadius: 10,
        marginBottom: 8,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 1},
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    statusOptionText: {
        color: 'white',
        fontWeight: '700',
        fontSize: 15,
    },
    statusIcon: {
        fontSize: 18,
        color: 'white',
    },
    destructiveOption: {
        backgroundColor: '#dc3545',
    },
    closeButton: {
        backgroundColor: '#6c757d',
        borderRadius: 10,
        padding: 12,
        marginTop: 20,
        width: '80%',
        alignItems: 'center',
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    }
});

export default OrderManagement;