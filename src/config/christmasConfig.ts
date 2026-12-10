import { GiftItem, MemoryEntry, QuizQuestion } from '../types/christmas';

/**
 * ============================================================================
 * FILE CẤU HÌNH TRUNG TÂM — CHỈNH SỬA DỄ DÀNG Ở ĐÂY
 * Chị/bạn chỉ cần sửa chữ, câu hỏi trắc nghiệm, ảnh kỷ niệm hoặc tên quà
 * ở trong file này là toàn bộ giao diện React tự động cập nhật theo!
 * ============================================================================
 */

export const COUPLE_META = {
  brandTitle: 'NOËL 2026',
  subtitle: 'Dành riêng cho anh người yêu',
  dateBadge: '24 · 12 · 2026',
  weatherBadge: '0°C · ĐÊM GIÁNG SINH',
  ambientTrack: 'Silent Night · Lo-fi',
  sealInitials: 'E ♥ A',
};

/**
 * ============================================================================
 * CÀI ĐẶT MÓN QUÀ SET CỨNG (RIGGED RANDOM)
 * Đổi FIXED_GIFT_ID sang id của món quà bạn chuẩn bị ngoài đời (hoặc thêm
 * ?gift=midnight-chrono trên URL). Vòng quay vẫn lướt ngẫu nhiên hồi hộp
 * rồi luôn dừng đúng món này!
 * ============================================================================
 */
export const FIXED_GIFT_ID = 'midnight-chrono';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    badge: 'CÂU 01 / 04 · THÁI ĐỘ',
    question:
      'Đứng ngoài trời lạnh thế này, điều đầu tiên em muốn anh làm ngay khi mở cửa vào nhà là gì?',
    options: [
      'Ôm một cái thật chặt đã',
      'Đòi mở hộp quà liền tay',
      'Cười trừ rồi đi pha trà',
      'Đứng bấm điện thoại tiếp',
    ],
    correctIndex: 0,
    wrongSass:
      'Ủa alo?! Sai rồi nha anh trai, đứng ngoài chịu lạnh thêm 5 phút giờ 😤',
    rightPraise: 'Chuẩn bài! Tạm duyệt cho qua ải đầu tiên đó nha 😏',
  },
  {
    id: 'q2',
    badge: 'CÂU 02 / 04 · ĐỘ TINH Ý',
    question:
      'Nhìn kỹ giao diện cô giữ cửa xem: Món "đặc trưng nhận diện" của em trong bức ảnh Noel năm ngoái là gì?',
    options: [
      'Váy công chúa bánh bèo',
      'Kính gọng đen tròn + khuyên tai bạc',
      'Giày cao gót 10 phân',
      'Túi xách hồng phấn',
    ],
    correctIndex: 1,
    wrongSass:
      'Ủa alo?! Sai rồi nha anh trai, đứng ngoài chịu lạnh thêm 5 phút giờ 😤',
    rightPraise: 'Quá tinh mắt! Nhớ kỹ từng chi tiết của em thế là tốt 😌',
  },
  {
    id: 'q3',
    badge: 'CÂU 03 / 04 · NÓC NHÀ',
    question:
      'Giữa hai đứa mình, ai là người hay giả vờ "cool ngầu" nhưng thật ra thương đối phương muốn xỉu?',
    options: [
      'Em chứ còn ai nữa 😏',
      'Anh đẹp trai bên phải ảnh',
      'Cả hai cùng lầy như nhau',
      'Ông già Noel ngoài phố',
    ],
    correctIndex: 0,
    wrongSass:
      'Này này, trả lời nịnh đúng trọng tâm đi chứ! Chọn lại lẹ lên 😤',
    rightPraise: 'Biết điều đấy! Còn 1 câu cuối cùng thôi nè ✨',
  },
  {
    id: 'q4',
    badge: 'CÂU 04 / 04 · MẬT MÃ CHUỖI',
    question:
      'Mật mã cuối để rút dây xích cửa: Đêm Giáng Sinh năm nay là mùa Noel thứ mấy trong chuỗi 2023 → 2026 của mình?',
    options: [
      'Mùa đầu tiên mới quen',
      'Mùa thứ hai năm trước',
      'Mùa thứ tư liên tiếp 🔥',
      'Không nhớ nổi luôn',
    ],
    correctIndex: 2,
    wrongSass:
      'Quên chuỗi Noel 2023 → 2026 luôn hả?! May cho anh là có nút chọn lại đó 😤',
    rightPraise: 'Đạt chuẩn rồi! Mở toang cửa mời anh vào nhà ❤️',
  },
];

export const LOVE_LETTER = {
  eyebrow: 'THƯ ĐÊM GIÁNG SINH',
  date: '24 · 12 · 2026',
  salutation: 'Gửi anh người yêu của em...',
  paragraphs: [
    'Bình thường em hay tỏ ra ngầu với cà khịa anh suốt ngày vậy thôi, chứ thật ra lúc ngồi làm cái web nhỏ xíu này cho anh, em cũng nôn nao lắm.',
    'Cảm ơn anh vì một năm qua đã luôn kiên nhẫn chiều theo tính khí ngang bướng của em, lúc nào cũng đứng bên cạnh giữ cho mùa đông của hai đứa ấm áp nhất.',
    'Đọc xong rồi thì gấp lá thư thành máy bay giấy bay sang cây thông Noel để thắp sáng mùa Giáng Sinh 2026 nha!',
  ],
  signature: 'Cô bạn gái tomboy của anh ❤️',
};

export const DEFAULT_MEMORIES: MemoryEntry[] = [
  {
    id: 'mem-2023',
    year: 2023,
    title: 'Mùa Noel Khởi Đầu',
    dateLabel: '24 · 12 · 2023',
    location: 'Buổi hẹn đầu đông',
    note: 'Mùa Giáng Sinh đầu tiên hai đứa đi dạo giữa dòng người đông đúc, còn ngại ngùng mà cười suốt cả buổi tối.',
    imageSrc: '/assets/couple-memory.jpg',
  },
  {
    id: 'mem-2024',
    year: 2024,
    title: 'Giữ Chuỗi Mùa Hai',
    dateLabel: '24 · 12 · 2024',
    location: 'Con phố quen thuộc',
    note: 'Năm thứ hai tay nắm chặt hơn, gió có lạnh cỡ nào cũng không thấm vào đâu khi có anh đi bên cạnh.',
    imageSrc: '/assets/couple-memory.jpg',
  },
  {
    id: 'mem-2025',
    year: 2025,
    title: 'Kỷ Niệm Năm Thứ Ba',
    dateLabel: '24 · 12 · 2025',
    location: 'Góc chụp chung của tụi mình',
    note: 'Tấm hình chụp chung hồi đó nhìn cưng xỉu. Em thì vẫn vest sơ mi cà vạt đúng style, còn anh lúc nào cũng nhường em góc đẹp nhất.',
    imageSrc: '/assets/couple-memory.jpg',
  },
  {
    id: 'mem-2026',
    year: 2026,
    title: 'Đêm Nay · Thắp Sáng 2026',
    dateLabel: '24 · 12 · 2026',
    location: 'Ngay khoảnh khắc này',
    note: 'Chuỗi Giáng Sinh năm thứ 4 đã sáng rực! Chút nữa chụp thêm một tấm hình thật đẹp để lưu vào quả cầu pha lê 2026 nha anh.',
    imageSrc: '/assets/couple-memory.jpg',
  },
];

export const GIFTS: GiftItem[] = [
  {
    id: 'sneaker',
    name: 'Giày Sneaker Limited',
    subtitle: 'Phiên bản phối màu Noel',
    tag: 'Gợi ý #01',
    note: 'Đi cùng nhau qua thật nhiều con phố mùa đông nữa.',
    iconType: 'sneaker',
  },
  {
    id: 'keyboard',
    name: 'Bàn phím cơ Custom',
    subtitle: 'Switch êm ái cực đã',
    tag: 'Gợi ý #02',
    note: 'Cho những buổi tối làm việc hay chiến game hết sảy.',
    iconType: 'keyboard',
  },
  {
    id: 'midnight-chrono',
    name: 'Đồng Hồ Midnight Chronograph',
    subtitle: 'Mặt kính Sapphire · Dây da Ý',
    tag: 'Quà tặng đặc biệt',
    note: 'Món quà này đã "chốt đơn" cho anh từ lâu rồi, random chỉ cho hồi hộp tí thôi 😏',
    iconType: 'watch',
  },
  {
    id: 'perfume',
    name: 'Nước hoa Bleu de Chanel',
    subtitle: 'Eau de Parfum 100ml',
    tag: 'Gợi ý #04',
    note: 'Mùi hương nam tính mỗi lần đứng cạnh anh.',
    iconType: 'perfume',
  },
  {
    id: 'headphone',
    name: 'Tai nghe Sony XM5',
    subtitle: 'Chống ồn đỉnh cao',
    tag: 'Gợi ý #05',
    note: 'Nghe nhạc chill chill mỗi khi anh di chuyển.',
    iconType: 'headphone',
  },
];

export const REAL_WORLD_BRIDGE = {
  headline: 'Bây giờ... ngẩng đầu lên và nhìn em đi.',
  subtext: 'Món quà thật đang nằm ngay trên tay em rồi nè.',
  ctaBadge: 'Món quà ngoài đời đang chờ anh',
};

export function resolveFixedGift(): GiftItem {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const overrideId = params.get('gift');
    if (overrideId) {
      const matched = GIFTS.find((g) => g.id === overrideId);
      if (matched) return matched;
    }
  }
  return GIFTS.find((g) => g.id === FIXED_GIFT_ID) ?? GIFTS[2];
}
