/**
 * Mock lessons + vocab + grammar + quizzes.
 */

import type { Lesson, LessonSummary } from "@/types";

export const THUMBNAIL_BY_TOPIC: Record<string, { hanzi: string; color: string }> = {
  greetings: { hanzi: "你好", color: "from-red-400 to-rose-500" },
  numbers: { hanzi: "一二三", color: "from-amber-400 to-orange-500" },
  family: { hanzi: "家人", color: "from-pink-400 to-fuchsia-500" },
  food: { hanzi: "米饭", color: "from-yellow-400 to-amber-500" },
  shopping: { hanzi: "买", color: "from-emerald-400 to-teal-500" },
  travel: { hanzi: "旅行", color: "from-sky-400 to-blue-500" },
  work: { hanzi: "工作", color: "from-violet-400 to-purple-500" },
  time: { hanzi: "时间", color: "from-indigo-400 to-blue-600" },
  weather: { hanzi: "天气", color: "from-cyan-400 to-sky-500" },
};

export const mockLessonsRaw: Lesson[] = [
  // ============================================================
  // 1. CHÀO HỎI CƠ BẢN
  // ============================================================
  {
    id: "lesson_001",
    slug: "chao-hoi-co-ban",
    title: "Chào hỏi cơ bản",
    level: "beginner",
    topic: "greetings",
    description:
      "Học cách chào hỏi, cảm ơn và tạm biệt bằng tiếng Trung — bài học đầu tiên của bạn!",
    content:
      "Trong bài này, bạn sẽ học các mẫu câu chào hỏi cơ bản thường dùng trong giao tiếp hằng ngày.\n\nTiếng Trung là một ngôn ngữ rất thú vị. Hãy bắt đầu từ những câu đơn giản nhất!",
    estimatedMinutes: 10,
    rewardXp: 50,
    orderIndex: 1,
    status: "in_progress",
    isPublished: true,
    vocabularies: [
      {
        id: "vocab_001",
        lessonId: "lesson_001",
        hanzi: "你好",
        pinyin: "nǐ hǎo",
        meaningVi: "xin chào",
        exampleCn: "你好！我是明。",
        examplePinyin: "Nǐ hǎo! Wǒ shì Míng.",
        exampleVi: "Xin chào! Tôi là Minh.",
        audioText: "你好",
      },
      {
        id: "vocab_002",
        lessonId: "lesson_001",
        hanzi: "谢谢",
        pinyin: "xièxie",
        meaningVi: "cảm ơn",
        exampleCn: "谢谢你。",
        examplePinyin: "Xièxie nǐ.",
        exampleVi: "Cảm ơn bạn.",
        audioText: "谢谢",
      },
      {
        id: "vocab_003",
        lessonId: "lesson_001",
        hanzi: "再见",
        pinyin: "zàijiàn",
        meaningVi: "tạm biệt",
        exampleCn: "老师，再见！",
        examplePinyin: "Lǎoshī, zàijiàn!",
        exampleVi: "Tạm biệt thầy/cô!",
        audioText: "再见",
      },
      {
        id: "vocab_004",
        lessonId: "lesson_001",
        hanzi: "对不起",
        pinyin: "duìbùqǐ",
        meaningVi: "xin lỗi",
        exampleCn: "对不起，我迟到了。",
        examplePinyin: "Duìbùqǐ, wǒ chídào le.",
        exampleVi: "Xin lỗi, tôi đã đến muộn.",
        audioText: "对不起",
      },
    ],
    grammarPoints: [
      {
        id: "grammar_001",
        lessonId: "lesson_001",
        title: "Câu chào đơn giản",
        pattern: "你好 + (tên)",
        explanationVi:
          "Dùng để chào ai đó. Thêm tên sau 你好 để chào cụ thể. Đây là câu chào phổ biến nhất.",
        examples: [
          { cn: "你好。", pinyin: "Nǐ hǎo.", vi: "Xin chào." },
          { cn: "你好，小明。", pinyin: "Nǐ hǎo, Xiǎo Míng.", vi: "Chào bạn, Tiểu Minh." },
        ],
      },
      {
        id: "grammar_002",
        lessonId: "lesson_001",
        title: "Giới thiệu bản thân với 是",
        pattern: "Chủ ngữ + 是 + danh từ",
        explanationVi:
          "是 / shì / nghĩa là 'là'. Cấu trúc này dùng để giới thiệu tên, nghề nghiệp, quốc tịch.",
        examples: [
          { cn: "我是学生。", pinyin: "Wǒ shì xuésheng.", vi: "Tôi là học sinh." },
          { cn: "他是老师。", pinyin: "Tā shì lǎoshī.", vi: "Anh ấy là giáo viên." },
          { cn: "我是越南人。", pinyin: "Wǒ shì Yuènán rén.", vi: "Tôi là người Việt Nam." },
        ],
      },
    ],
    quizzes: [
      {
        id: "quiz_001",
        lessonId: "lesson_001",
        type: "multiple_choice",
        question: "'你好' có nghĩa là gì?",
        options: [
          { id: "a", text: "Cảm ơn" },
          { id: "b", text: "Xin chào" },
          { id: "c", text: "Tạm biệt" },
          { id: "d", text: "Xin lỗi" },
        ],
        correctAnswer: "b",
        explanation: "你好 / nǐ hǎo / nghĩa là xin chào — câu chào phổ biến nhất.",
        difficulty: "easy",
      },
      {
        id: "quiz_002",
        lessonId: "lesson_001",
        type: "multiple_choice",
        question: "'我是学生。' có nghĩa là gì?",
        options: [
          { id: "a", text: "Tôi là giáo viên." },
          { id: "b", text: "Bạn là học sinh." },
          { id: "c", text: "Tôi là học sinh." },
          { id: "d", text: "Tôi tên là học sinh." },
        ],
        correctAnswer: "c",
        explanation: "我 (wǒ) = tôi, 是 (shì) = là, 学生 = học sinh.",
        difficulty: "easy",
      },
      {
        id: "quiz_003",
        lessonId: "lesson_001",
        type: "typing",
        question: "Viết pinyin của 谢谢",
        correctAnswer: "xièxie",
        explanation: "谢谢 / xièxie / cảm ơn.",
        difficulty: "easy",
      },
      {
        id: "quiz_004",
        lessonId: "lesson_001",
        type: "listening",
        question: "Bạn nghe thấy câu nào?",
        options: [
          { id: "a", text: "Xin chào" },
          { id: "b", text: "Cảm ơn" },
          { id: "c", text: "Tạm biệt" },
        ],
        correctAnswer: "a",
        explanation: "Đáp án đúng là xin chào.",
        difficulty: "easy",
      },
    ],
    createdAt: "2026-04-15T08:00:00",
  },

  // ============================================================
  // 2. SỐ ĐẾM 1-10
  // ============================================================
  {
    id: "lesson_002",
    slug: "so-dem-1-10",
    title: "Số đếm từ 1 đến 10",
    level: "beginner",
    topic: "numbers",
    description: "Học số đếm tiếng Trung từ 1 đến 10 với pinyin chuẩn.",
    content:
      "Số đếm trong tiếng Trung rất thú vị. Từ 一 (yī) đến 十 (shí), bạn sẽ học được cách đọc và viết các con số cơ bản.",
    estimatedMinutes: 12,
    rewardXp: 60,
    orderIndex: 2,
    status: "completed",
    isPublished: true,
    prerequisites: ["lesson_001"],
    vocabularies: [
      { id: "vocab_005", lessonId: "lesson_002", hanzi: "一", pinyin: "yī", meaningVi: "một", audioText: "一" },
      { id: "vocab_006", lessonId: "lesson_002", hanzi: "二", pinyin: "èr", meaningVi: "hai", audioText: "二" },
      { id: "vocab_007", lessonId: "lesson_002", hanzi: "三", pinyin: "sān", meaningVi: "ba", audioText: "三" },
      { id: "vocab_008", lessonId: "lesson_002", hanzi: "四", pinyin: "sì", meaningVi: "bốn", audioText: "四" },
      { id: "vocab_009", lessonId: "lesson_002", hanzi: "五", pinyin: "wǔ", meaningVi: "năm", audioText: "五" },
      { id: "vocab_010", lessonId: "lesson_002", hanzi: "六", pinyin: "liù", meaningVi: "sáu", audioText: "六" },
      { id: "vocab_011", lessonId: "lesson_002", hanzi: "七", pinyin: "qī", meaningVi: "bảy", audioText: "七" },
      { id: "vocab_012", lessonId: "lesson_002", hanzi: "八", pinyin: "bā", meaningVi: "tám", audioText: "八" },
      { id: "vocab_013", lessonId: "lesson_002", hanzi: "九", pinyin: "jiǔ", meaningVi: "chín", audioText: "九" },
      { id: "vocab_014", lessonId: "lesson_002", hanzi: "十", pinyin: "shí", meaningVi: "mười", audioText: "十" },
    ],
    grammarPoints: [
      {
        id: "grammar_003",
        lessonId: "lesson_002",
        title: "Số đếm + lượng từ",
        pattern: "数字 + 量词 + 名词",
        explanationVi:
          "Trong tiếng Trung, giữa số và danh từ PHẢI có lượng từ (ví dụ: 个, 本, 张). Lượng từ phổ biến nhất là 个 (gè).",
        examples: [
          { cn: "一个人。", pinyin: "Yī gè rén.", vi: "Một người." },
          { cn: "三本书。", pinyin: "Sān běn shū.", vi: "Ba cuốn sách." },
          { cn: "五张纸。", pinyin: "Wǔ zhāng zhǐ.", vi: "Năm tờ giấy." },
        ],
      },
    ],
    quizzes: [
      {
        id: "quiz_005",
        lessonId: "lesson_002",
        type: "multiple_choice",
        question: "Số '三' đọc là gì?",
        options: [
          { id: "a", text: "yī" },
          { id: "b", text: "èr" },
          { id: "c", text: "sān" },
          { id: "d", text: "sì" },
        ],
        correctAnswer: "c",
        explanation: "三 = sān = ba.",
        difficulty: "easy",
      },
      {
        id: "quiz_006",
        lessonId: "lesson_002",
        type: "typing",
        question: "Viết pinyin của 八",
        correctAnswer: "bā",
        explanation: "八 / bā / tám.",
        difficulty: "easy",
      },
    ],
    createdAt: "2026-04-15T08:00:00",
  },

  // ============================================================
  // 3. GIA ĐÌNH
  // ============================================================
  {
    id: "lesson_003",
    slug: "gia-dinh-co-ban",
    title: "Gia đình cơ bản",
    level: "hsk1",
    topic: "family",
    description: "Từ vựng về các thành viên trong gia đình.",
    content:
      "Gia đình là chủ đề rất quan trọng. Trong bài này, bạn sẽ học cách gọi tên các thành viên trong gia đình bằng tiếng Trung.",
    estimatedMinutes: 15,
    rewardXp: 70,
    orderIndex: 3,
    status: "not_started",
    isPublished: true,
    prerequisites: ["lesson_002"],
    vocabularies: [
      { id: "vocab_015", lessonId: "lesson_003", hanzi: "爸爸", pinyin: "bàba", meaningVi: "bố", audioText: "爸爸" },
      { id: "vocab_016", lessonId: "lesson_003", hanzi: "妈妈", pinyin: "māma", meaningVi: "mẹ", audioText: "妈妈" },
      { id: "vocab_017", lessonId: "lesson_003", hanzi: "哥哥", pinyin: "gēge", meaningVi: "anh trai", audioText: "哥哥" },
      { id: "vocab_018", lessonId: "lesson_003", hanzi: "姐姐", pinyin: "jiějie", meaningVi: "chị gái", audioText: "姐姐" },
      { id: "vocab_019", lessonId: "lesson_003", hanzi: "弟弟", pinyin: "dìdi", meaningVi: "em trai", audioText: "弟弟" },
      { id: "vocab_020", lessonId: "lesson_003", hanzi: "妹妹", pinyin: "mèimei", meaningVi: "em gái", audioText: "妹妹" },
      { id: "vocab_021", lessonId: "lesson_003", hanzi: "家", pinyin: "jiā", meaningVi: "nhà / gia đình", audioText: "家" },
    ],
    grammarPoints: [
      {
        id: "grammar_004",
        lessonId: "lesson_003",
        title: "Câu có '有' (có)",
        pattern: "我有 + số + lượng từ + danh từ",
        explanationVi:
          "有 (yǒu) = có. Dùng để nói có bao nhiêu cái gì đó. Khác với 是 (là), 有 nói về sở hữu.",
        examples: [
          { cn: "我有一个妹妹。", pinyin: "Wǒ yǒu yī gè mèimei.", vi: "Tôi có một em gái." },
          { cn: "我有两个哥哥。", pinyin: "Wǒ yǒu liǎng gè gēge.", vi: "Tôi có hai anh trai." },
        ],
      },
    ],
    quizzes: [
      {
        id: "quiz_007",
        lessonId: "lesson_003",
        type: "multiple_choice",
        question: "'妈妈' nghĩa là gì?",
        options: [
          { id: "a", text: "Bà" },
          { id: "b", text: "Mẹ" },
          { id: "c", text: "Chị gái" },
          { id: "d", text: "Em gái" },
        ],
        correctAnswer: "b",
        explanation: "妈妈 (māma) = mẹ.",
        difficulty: "easy",
      },
    ],
    createdAt: "2026-04-15T08:00:00",
  },

  // ============================================================
  // 4. ĂN UỐNG
  // ============================================================
  {
    id: "lesson_004",
    slug: "an-uong-co-ban",
    title: "Đồ ăn & thức uống",
    level: "hsk1",
    topic: "food",
    description: "Từ vựng về đồ ăn, thức uống và cách gọi món ở nhà hàng.",
    content: "Bạn thích ăn gì? Hãy học cách nói về các món ăn yêu thích bằng tiếng Trung.",
    estimatedMinutes: 15,
    rewardXp: 70,
    orderIndex: 4,
    status: "not_started",
    isPublished: true,
    prerequisites: ["lesson_003"],
    vocabularies: [
      { id: "vocab_022", lessonId: "lesson_004", hanzi: "米饭", pinyin: "mǐfàn", meaningVi: "cơm", audioText: "米饭" },
      { id: "vocab_023", lessonId: "lesson_004", hanzi: "面条", pinyin: "miàntiáo", meaningVi: "mì", audioText: "面条" },
      { id: "vocab_024", lessonId: "lesson_004", hanzi: "水", pinyin: "shuǐ", meaningVi: "nước", audioText: "水" },
      { id: "vocab_025", lessonId: "lesson_004", hanzi: "茶", pinyin: "chá", meaningVi: "trà", audioText: "茶" },
      { id: "vocab_026", lessonId: "lesson_004", hanzi: "苹果", pinyin: "píngguǒ", meaningVi: "táo", audioText: "苹果" },
    ],
    grammarPoints: [
      {
        id: "grammar_005",
        lessonId: "lesson_004",
        title: "Câu khẳng định 不",
        pattern: "Chủ ngữ + 不 + động từ",
        explanationVi: "不 (bù) đặt trước động từ để phủ định. Dùng trong câu hiện tại/tương lai.",
        examples: [
          { cn: "我不喝茶。", pinyin: "Wǒ bù hē chá.", vi: "Tôi không uống trà." },
          { cn: "他不吃肉。", pinyin: "Tā bù chī ròu.", vi: "Anh ấy không ăn thịt." },
        ],
      },
    ],
    quizzes: [
      {
        id: "quiz_008",
        lessonId: "lesson_004",
        type: "multiple_choice",
        question: "'米饭' nghĩa là gì?",
        options: [
          { id: "a", text: "Mì" },
          { id: "b", text: "Cơm" },
          { id: "c", text: "Bánh mì" },
        ],
        correctAnswer: "b",
        explanation: "米饭 (mǐfàn) = cơm.",
        difficulty: "easy",
      },
    ],
    createdAt: "2026-04-15T08:00:00",
  },

  // ============================================================
  // 5. MUA SẮM
  // ============================================================
  {
    id: "lesson_005",
    slug: "mua-sam-co-ban",
    title: "Mua sắm cơ bản",
    level: "hsk2",
    topic: "shopping",
    description: "Cách hỏi giá, nói số lượng và mua đồ.",
    content: "Bạn sẽ học các mẫu câu đi chợ, siêu thị, mua quà.",
    estimatedMinutes: 18,
    rewardXp: 80,
    orderIndex: 5,
    status: "locked",
    isPublished: true,
    prerequisites: ["lesson_004"],
    vocabularies: [
      { id: "vocab_027", lessonId: "lesson_005", hanzi: "买", pinyin: "mǎi", meaningVi: "mua" },
      { id: "vocab_028", lessonId: "lesson_005", hanzi: "卖", pinyin: "mài", meaningVi: "bán" },
      { id: "vocab_029", lessonId: "lesson_005", hanzi: "多少钱", pinyin: "duōshǎo qián", meaningVi: "bao nhiêu tiền" },
      { id: "vocab_030", lessonId: "lesson_005", hanzi: "便宜", pinyin: "piányi", meaningVi: "rẻ" },
      { id: "vocab_031", lessonId: "lesson_005", hanzi: "贵", pinyin: "guì", meaningVi: "đắt" },
    ],
    grammarPoints: [
      {
        id: "grammar_006",
        lessonId: "lesson_005",
        title: "Câu hỏi 多少",
        pattern: "多少 + tiền/danh từ?",
        explanationVi: "多少 (duōshǎo) = bao nhiêu. Dùng để hỏi số lượng hoặc giá.",
        examples: [
          { cn: "这个多少钱？", pinyin: "Zhège duōshǎo qián?", vi: "Cái này bao nhiêu tiền?" },
          { cn: "你要多少？", pinyin: "Nǐ yào duōshǎo?", vi: "Bạn muốn bao nhiêu?" },
        ],
      },
    ],
    quizzes: [
      {
        id: "quiz_009",
        lessonId: "lesson_005",
        type: "multiple_choice",
        question: "'多少钱?' nghĩa là gì?",
        options: [
          { id: "a", text: "Bao nhiêu?" },
          { id: "b", text: "Bao nhiêu tiền?" },
          { id: "c", text: "Đắt quá?" },
          { id: "d", text: "Mua ở đâu?" },
        ],
        correctAnswer: "b",
        explanation: "多少钱 = bao nhiêu tiền.",
        difficulty: "easy",
      },
    ],
    createdAt: "2026-04-15T08:00:00",
  },

  // ============================================================
  // 6. DU LỊCH
  // ============================================================
  {
    id: "lesson_006",
    slug: "du-lich-co-ban",
    title: "Du lịch Trung Quốc",
    level: "hsk2",
    topic: "travel",
    description: "Các câu cần thiết khi đi du lịch: hỏi đường, gọi taxi, mặc cả.",
    content: "Du lịch Trung Quốc sẽ thú vị hơn nhiều nếu bạn biết một số câu cơ bản.",
    estimatedMinutes: 20,
    rewardXp: 90,
    orderIndex: 6,
    status: "locked",
    isPublished: true,
    prerequisites: ["lesson_005"],
    vocabularies: [
      { id: "vocab_032", lessonId: "lesson_006", hanzi: "机场", pinyin: "jīchǎng", meaningVi: "sân bay" },
      { id: "vocab_033", lessonId: "lesson_006", hanzi: "酒店", pinyin: "jiǔdiàn", meaningVi: "khách sạn" },
      { id: "vocab_034", lessonId: "lesson_006", hanzi: "出租车", pinyin: "chūzū chē", meaningVi: "taxi" },
      { id: "vocab_035", lessonId: "lesson_006", hanzi: "哪里", pinyin: "nǎlǐ", meaningVi: "ở đâu" },
    ],
    grammarPoints: [
      {
        id: "grammar_007",
        lessonId: "lesson_006",
        title: "Câu hỏi 哪儿/哪里",
        pattern: "在 + 哪里?",
        explanationVi: "哪里/哪儿 = ở đâu. Dùng để hỏi địa điểm.",
        examples: [
          { cn: "机场在哪里？", pinyin: "Jīchǎng zài nǎlǐ?", vi: "Sân bay ở đâu?" },
        ],
      },
    ],
    quizzes: [
      {
        id: "quiz_010",
        lessonId: "lesson_006",
        type: "multiple_choice",
        question: "'机场' nghĩa là gì?",
        options: [
          { id: "a", text: "Khách sạn" },
          { id: "b", text: "Taxi" },
          { id: "c", text: "Sân bay" },
        ],
        correctAnswer: "c",
        explanation: "机场 (jīchǎng) = sân bay.",
        difficulty: "easy",
      },
    ],
    createdAt: "2026-04-15T08:00:00",
  },
];

export function toLessonSummary(lesson: Lesson): LessonSummary {
  const thumb = THUMBNAIL_BY_TOPIC[lesson.topic] ?? { hanzi: lesson.title.charAt(0), color: "from-slate-400 to-slate-500" };
  return {
    id: lesson.id,
    slug: lesson.slug,
    title: lesson.title,
    level: lesson.level,
    topic: lesson.topic,
    description: lesson.description,
    estimatedMinutes: lesson.estimatedMinutes,
    rewardXp: lesson.rewardXp,
    orderIndex: lesson.orderIndex,
    status: lesson.status,
    vocabularyCount: lesson.vocabularies.length,
    quizCount: lesson.quizzes.length,
    isPublished: lesson.isPublished,
    thumbnailHanzi: thumb.hanzi,
    thumbnailColor: thumb.color,
  };
}

export const mockLessons: Lesson[] = mockLessonsRaw;
export const mockLessonSummaries: LessonSummary[] = mockLessonsRaw.map(toLessonSummary);