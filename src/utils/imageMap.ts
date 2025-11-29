// src/utils/imageMap.ts

// Import tất cả ảnh ở đây
const images: {[key: string]: any} = {
  // 1.váy công chúa
  'congchua1.jpg': require('../assets/image/congchua1.jpg'),
  'congchua2.jpg': require('../assets/image/congchua2.jpg'),
  'congchua3.jpg': require('../assets/image/congchua3.jpg'),
  'congchua4.jpg': require('../assets/image/congchua4.jpg'),
  'congchua5.jpg': require('../assets/image/congchua5.jpg'),
  'congchua6.jpg': require('../assets/image/congchua6.jpg'),
  'congchua7.jpg': require('../assets/image/congchua7.jpg'),
  'congchua8.jpg': require('../assets/image/congchua8.jpg'),
  'congchua9.jpg': require('../assets/image/congchua9.jpg'),
  'congchua10.jpg': require('../assets/image/congchua10.jpg'),

  // 2. Trang phục truyền thống – 6 ảnh (truyenthong1 → truyenthong6)
  'truyenthong1.jpg': require('../assets/image/truyenthong1.jpg'),
  'truyenthong2.jpg': require('../assets/image/truyenthong2.jpg'),
  'truyenthong3.jpg': require('../assets/image/truyenthong3.jpg'),
  'truyenthong4.jpg': require('../assets/image/truyenthong4.jpg'),
  'truyenthong5.jpg': require('../assets/image/truyenthong5.jpg'),
  'truyenthong6.jpg': require('../assets/image/truyenthong6.jpg'),


  //3. Hanbok – 5 ảnh (hanbok1 → hanbok5)
  'hanbok1.jpg': require('../assets/image/hanbok1.jpg'),
  'hanbok2.jpg': require('../assets/image/hanbok2.jpg'),
  'hanbok3.jpg': require('../assets/image/hanbok3.jpg'),
  'hanbok4.jpg': require('../assets/image/hanbok4.jpg'),
  'hanbok5.jpg': require('../assets/image/hanbok5.jpg'),

  //Hán phục – 5 ảnh (hanphuc1 → hanphuc5)
  'hanphuc1.jpg': require('../assets/image/hanphuc1.jpg'),
  'hanphuc2.jpg': require('../assets/image/hanphuc2.jpg'),
  'hanphuc3.jpg': require('../assets/image/hanphuc3.jpg'),
  'hanphuc4.jpg': require('../assets/image/hanphuc4.jpg'),
  'hanphuc5.jpg': require('../assets/image/hanphuc5.jpg'),
  //Lolita – 7 ảnh (lolita1 → lolita7)
  'lolita1.jpg': require('../assets/image/lolita1.jpg'),
  'lolita2.jpg': require('../assets/image/lolita2.jpg'),
  'lolita3.jpg': require('../assets/image/lolita3.jpg'),
  'lolita4.jpg': require('../assets/image/lolita4.jpg'),
  'lolita5.jpg': require('../assets/image/lolita5.jpg'),
  'lolita6.jpg': require('../assets/image/lolita6.jpg'),
  'lolita7.jpg': require('../assets/image/lolita7.jpg'),


  // 4. Ảnh mặc định/test (AVATAR VÀ THIẾT BỊ)
  // Giữ lại các ảnh mặc định/test để chức năng chung không bị lỗi khi cần
  'anh1.jpg': require('../assets/img/anh1.jpg'),
  'anh2.jpg': require('../assets/img/anh2.jpg'),
  'anh3.jpg': require('../assets/img/anh3.jpg'),
  'anh10.png': require('../assets/img/anh10.png'),
  'anh4.jpg': require('../assets/img/anh4.jpg'),
  'anh6.jpg': require('../assets/img/anh6.jpg'),
  'anh7.jpg': require('../assets/img/anh7.jpg'),
  'anh8.png': require('../assets/img/anh8.png'),
  'anh9.jpg': require('../assets/img/anh9.jpg'),
  
  // AVATAR CHUYÊN DỤNG TỪ THƯ MỤC AVATAR
  'avatar/anh1.jpg': require('../assets/avatar/anh1.jpg'), 
  'avatar/anh2.jpg': require('../assets/avatar/anh2.jpg'), 
  'avatar/anh3.jpg': require('../assets/avatar/anh3.jpg'), 
  'avatar/anh4.jpg': require('../assets/avatar/anh4.jpg'), 
};

// Hàm lấy ảnh an toàn (trả về ảnh mặc định nếu không tìm thấy tên)
export const getProductImage = (imageName: string) => {
  if (images[imageName]) {
    return images[imageName];
  }
  // Trả về ảnh mặc định nếu tên ảnh trong DB không khớp với file nào
  return require('../assets/img/anh3.jpg');
};

export const imageList = Object.keys(images);

// ĐÃ THÊM: Danh sách ảnh chỉ từ thư mục avatar để dùng trong EditProfileScreen
export const avatarSelectionList = [
    'avatar/anh1.jpg',
    'avatar/anh2.jpg',
    'avatar/anh3.jpg',
    'avatar/anh4.jpg',
];