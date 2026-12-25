import { GiftItem, MemoryEntry, QuizQuestion } from '../types/christmas';

/**
 * ============================================================================
 * FILE CẤU HÌNH TRUNG TÂM — CHỈNH SỬA DỄ DÀNG Ở ĐÂY
 * Chị/bạn chỉ cần sửa chữ, câu hỏi trắc nghiệm, ảnh kỷ niệm hoặc tên quà
 * ở trong file này là toàn bộ giao diện React tự động cập nhật theo!
 * ============================================================================
 */

export const COUPLE_META = {
  brandTitle: 'NOEL',
  weatherBadge: '0°C · ĐÊM GIÁNG SINH',
  sealInitials: 'E ♥ A',
};

export const FIXED_GIFT_ID = 'uniqlo';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    badge: 'CÂU 01 / 04 · NHẬN DIỆN',
    question: 'Anh là ai?',
    options: ['Sanji', 'Spiderman', 'Wibu', 'Fan Ronaldo'],
    correctIndex: 'all',
  },
  {
    id: 'q2',
    badge: 'CÂU 02 / 04 · KỶ NIỆM',
    question: 'Món quà Giáng sinh đầu tiên em tặng anh, em mặc đồ gì?',
    options: [
      'Áo thun màu kem và chân váy kaki',
      'Đồng phục với cà vạt và chân váy caro',
      'Áo khoác da đen và quần đen',
      'Áo cổ cao màu be và túi xanh mint',
    ],
    optionImages: [
      '/assets/outfit-1.png',
      '/assets/outfit-2.png',
      '/assets/outfit-3.png',
      '/assets/outfit-4.png',
    ],
    correctIndex: 1,
  },
  {
    id: 'q3',
    badge: 'CÂU 03 / 04 · GIÁNG SINH',
    question: 'Tụi mình đã đón Giáng sinh chính thức với nhau mấy năm rồi?',
    options: ['2 năm', '3 năm', '4 năm', '5 năm'],
    correctIndex: 1,
  },
  {
    id: 'q4',
    badge: 'CÂU 04 / 04 · MÓN QUÀ ĐẦU TIÊN',
    question: 'Món quà Giáng sinh đầu tiên em tặng anh là gì?',
    options: ['Áo sweater cặp', 'Đôi giày', 'Cây thông', 'Đồng hồ'],
    correctIndex: 2,
  },
];

export const LOVE_LETTER = {
  eyebrow: 'THƯ ĐÊM GIÁNG SINH',
  salutation: 'Gửi Ronaldo Fan (Enzo and Messi hater)',
  paragraphs: [
    "Hmmm...Nãy giờ giỡn vậy thôi chứ thật cảm thấy có lỗi và tệ khi mà quà sinh nhật kéo cho đến tận bây giờ vẫn chưa có. I'm really sorry. Và giờ gộp chung quà sinh nhật và quà giáng sinh lại một. Oh my god không hiểu chuyện gì đang xảy ra, quá tệ. Thành thật xin lỗi. I'll make it up to you with a cute gift from Uniqlo, okay?",
    'Hehehehehe',
  ],
  signature: 'Siuuuuuuuuu',
};

export const DEFAULT_MEMORIES: MemoryEntry[] = [
  {
    id: 'mem-2023',
    year: 2023,
    title: 'Mùa Noel Khởi Đầu',
    dateLabel: '24 · 12 · 2023',
    location: 'Buổi hẹn đầu đông',
    note: 'Mùa Giáng Sinh đầu tiên hai đứa đi dạo giữa dòng người đông đúc, còn ngại ngùng mà cười suốt cả buổi tối.',
    imageSrc: '/assets/memory-2023-1.webp',
    extraImages: ['/assets/memory-2023-2.webp'],
  },
  {
    id: 'mem-2024',
    year: 2024,
    title: 'Giữ Chuỗi Mùa Hai',
    dateLabel: '24 · 12 · 2024',
    location: 'Con phố quen thuộc',
    note: 'Năm thứ hai tay nắm chặt hơn, gió có lạnh cỡ nào cũng không thấm vào đâu khi có anh đi bên cạnh.',
    imageSrc: '/assets/memory-2024-1.webp',
    extraImages: ['/assets/memory-2024-2.webp', '/assets/memory-2024-3.webp'],
  },
  {
    id: 'mem-2025',
    year: 2025,
    title: 'Kỷ Niệm Năm Thứ Ba',
    dateLabel: '24 · 12 · 2025',
    location: 'Góc chụp chung của tụi mình',
    note: 'Tấm hình chụp chung hồi đó nhìn cưng xỉu. Em thì vẫn vest sơ mi cà vạt đúng style, còn anh lúc nào cũng nhường em góc đẹp nhất.',
    imageSrc: '/assets/memory-2025-1.webp',
  },
  {
    id: 'mem-2026',
    year: 2026,
    title: 'Noel 2026',
    dateLabel: '',
    location: '',
    note: '',
    imageSrc: '',
  },
];

export const GIFTS: GiftItem[] = [
  {
    id: 'wig',
    name: 'Wig',
    subtitle: 'Tóc giả',
    tag: 'Gợi ý #01',
    note: 'Thử kiểu tóc mới nào!',
    iconType: 'wig',
  },
  {
    id: 'figure',
    name: 'Alime figure',
    subtitle: 'Mô hình nhân vật',
    tag: 'Gợi ý #02',
    note: 'Thêm một em vào bộ sưu tập của anh.',
    iconType: 'figure',
  },
  {
    id: 'ticket',
    name: 'Vé xem phim 4D',
    subtitle: 'Hẹn hò ở rạp',
    tag: 'Gợi ý #03',
    note: 'Anh chọn phim nhé!',
    iconType: 'ticket',
  },
  {
    id: 'uniqlo',
    name: 'Uniqlo',
    subtitle: 'Uniqlo',
    tag: 'Quà tặng đặc biệt',
    note: 'Món quà này đã "chốt đơn" cho anh từ lâu rồi, random chỉ cho hồi hộp tí thôi 😏',
    iconType: 'uniqlo',
  },
  {
    id: 'perfume',
    name: 'Nước hoa',
    subtitle: 'Eau de Parfum',
    tag: 'Gợi ý #05',
    note: 'Mùi hương nam tính mỗi lần đứng cạnh anh.',
    iconType: 'perfume',
  },
];

export const REAL_WORLD_BRIDGE = {
  headline: 'Bây giờ... ngẩng đầu lên và nhìn em đi.',
  subtext: 'Món quà thật đang nằm ngay trên tay em rồi nè.',
  ctaBadge: 'Món quà ngoài đời đang chờ anh',
};

export function resolveFixedGift(): GiftItem {
  return GIFTS.find((gift) => gift.id === FIXED_GIFT_ID)!;
}
