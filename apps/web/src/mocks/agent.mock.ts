/**
 * Mock AI agent — mô phỏng LangGraph.
 */

import type {
  AgentMemory,
  AgentMessage,
  AgentThread,
  AgentToolEvent,
  QuickPrompt,
} from "@/types";

export const mockAgentThreads: AgentThread[] = [
  {
    id: "thread_001",
    userId: "user_001",
    lessonId: "lesson_001",
    title: "Hỏi về 你好",
    status: "active",
    createdAt: "2026-06-30T08:00:00",
    updatedAt: "2026-06-30T09:00:00",
    preview: "你好 nghĩa là gì và dùng khi nào?",
  },
  {
    id: "thread_002",
    userId: "user_001",
    title: "Phân biệt 是 và 有",
    status: "active",
    createdAt: "2026-06-29T20:00:00",
    updatedAt: "2026-06-29T20:30:00",
    preview: "Mình hay nhầm 是 và 有, phân biệt giúp mình",
  },
  {
    id: "thread_003",
    userId: "user_001",
    title: "Tạo quiz HSK1",
    status: "active",
    createdAt: "2026-06-28T18:00:00",
    updatedAt: "2026-06-28T18:15:00",
    preview: "Cho mình 10 câu quiz về chào hỏi",
  },
];

export const mockAgentMessagesByThread: Record<string, AgentMessage[]> = {
  thread_001: [
    {
      id: "msg_001",
      threadId: "thread_001",
      role: "user",
      content: "你好 nghĩa là gì?",
      createdAt: "2026-06-30T08:00:00",
    },
    {
      id: "msg_002",
      threadId: "thread_001",
      role: "tool",
      content: "Đã tra bài học 'Chào hỏi cơ bản' — tìm thấy 你好, 谢谢, 再见",
      createdAt: "2026-06-30T08:00:02",
    },
    {
      id: "msg_003",
      threadId: "thread_001",
      role: "assistant",
      content:
        "你好 / nǐ hǎo / nghĩa là **xin chào**.\n\nĐây là cách chào phổ biến nhất trong tiếng Trung, dùng được cả với người lớn và bạn bè.\n\n**Ví dụ:**\n- 你好！我是明。\n- Nǐ hǎo! Wǒ shì Míng.\n- Xin chào! Tôi là Minh.\n\n**Mẹo nhớ:** 你 có nghĩa 'bạn', 好 có nghĩa 'tốt' → 'Bạn tốt' = chào nhau thân thiện 😊\n\nBạn muốn mình tạo câu luyện tập không?",
      createdAt: "2026-06-30T08:00:05",
      usedTools: ["search_lesson_context"],
    },
    {
      id: "msg_004",
      threadId: "thread_001",
      role: "user",
      content: "Có, tạo 3 câu luyện tập đi",
      createdAt: "2026-06-30T08:01:00",
    },
    {
      id: "msg_005",
      threadId: "thread_001",
      role: "tool",
      content: "Đã tạo 3 câu hỏi trắc nghiệm",
      createdAt: "2026-06-30T08:01:02",
    },
    {
      id: "msg_006",
      threadId: "thread_001",
      role: "assistant",
      content:
        "Được rồi, đây là 3 câu luyện tập:\n\n**Câu 1:** 你好 có nghĩa là gì?\nA. Xin chào\nB. Cảm ơn\nC. Tạm biệt\nĐáp án: A\n\n**Câu 2:** Hãy viết pinyin của 谢谢\nĐáp án: xièxie\n\n**Câu 3:** Điền vào chỗ trống: 我 ___ 学生\nA. 是\nB. 有\nC. 不\nĐáp án: A — 我是学生 (Tôi là học sinh)",
      createdAt: "2026-06-30T08:01:05",
      usedTools: ["generate_quiz", "search_lesson_context"],
    },
  ],
};

export const mockAgentToolEvents: AgentToolEvent[] = [
  {
    id: "tool_001",
    threadId: "thread_001",
    messageId: "msg_003",
    toolName: "search_lesson_context",
    status: "success",
    input: { lessonId: "lesson_001", query: "你好" },
    output: {
      matchedLesson: "Chào hỏi cơ bản",
      matchedItems: ["你好", "谢谢", "再见", "对不起"],
    },
    durationMs: 320,
    createdAt: "2026-06-30T08:00:02",
  },
  {
    id: "tool_002",
    threadId: "thread_001",
    messageId: "msg_006",
    toolName: "generate_quiz",
    status: "success",
    input: { lessonId: "lesson_001", numQuestions: 3 },
    output: {
      questions: [
        { id: "q1", type: "multiple_choice" },
        { id: "q2", type: "typing" },
        { id: "q3", type: "multiple_choice" },
      ],
    },
    durationMs: 1240,
    createdAt: "2026-06-30T08:01:02",
  },
];

export const mockUserMemories: AgentMemory[] = [
  {
    id: "mem_001",
    userId: "user_001",
    memoryType: "level",
    content: "User đang học HSK 1, nên giải thích ngắn gọn, có ví dụ cụ thể",
    importance: 5,
    createdAt: "2026-04-15T08:00:00",
  },
  {
    id: "mem_002",
    userId: "user_001",
    memoryType: "mistake",
    content: "User hay nhầm 是 và 有, cần giải thích kỹ sự khác biệt",
    importance: 4,
    createdAt: "2026-06-29T20:30:00",
  },
  {
    id: "mem_003",
    userId: "user_001",
    memoryType: "preference",
    content: "User thích học qua ví dụ thực tế hơn là lý thuyết",
    importance: 3,
    createdAt: "2026-05-10T10:00:00",
  },
  {
    id: "mem_004",
    userId: "user_001",
    memoryType: "goal",
    content: "Mục tiêu: giao tiếp cơ bản khi đi du lịch Trung Quốc trong 6 tháng tới",
    importance: 5,
    createdAt: "2026-04-15T08:00:00",
  },
  {
    id: "mem_005",
    userId: "user_001",
    memoryType: "mistake",
    content: "User hay quên thanh điệu của 谢谢 (xièxie), hay viết thiếu dấu",
    importance: 3,
    createdAt: "2026-06-25T15:00:00",
  },
];

export const mockQuickPrompts: QuickPrompt[] = [
  {
    id: "qp1",
    emoji: "📖",
    label: "Giải thích từ vựng",
    prompt: "Giải thích các từ vựng trong bài học hiện tại",
  },
  {
    id: "qp2",
    emoji: "📝",
    label: "Tạo 5 câu quiz",
    prompt: "Tạo cho mình 5 câu quiz về bài học này",
  },
  {
    id: "qp3",
    emoji: "🗣️",
    label: "Luyện hội thoại",
    prompt: "Cho mình một đoạn hội thoại mẫu để luyện tập",
  },
  {
    id: "qp4",
    emoji: "✍️",
    label: "Sửa câu của mình",
    prompt: "Sửa giúp mình câu sau: 我是越南人，我想喝茶",
  },
  {
    id: "qp5",
    emoji: "🎯",
    label: "Gợi ý bài tiếp theo",
    prompt: "Mình nên học bài nào tiếp theo?",
  },
  {
    id: "qp6",
    emoji: "🤔",
    label: "Phân biệt ngữ pháp",
    prompt: "Phân biệt giúp mình 是 và 有",
  },
];

/**
 * Mock agent reply — detect keyword và trả lời tương ứng.
 */
export function mockAgentReply(params: {
  message: string;
  lessonId?: string;
}): { content: string; toolEvents: { toolName: AgentToolEvent["toolName"]; input?: Record<string, unknown> }[] } {
  const message = params.message.toLowerCase();
  const toolEvents: { toolName: AgentToolEvent["toolName"]; input?: Record<string, unknown> }[] = [];

  // Always start with search_lesson_context
  toolEvents.push({
    toolName: "search_lesson_context",
    input: { lessonId: params.lessonId, query: params.message },
  });

  // Detect "你好"
  if (message.includes("你好") || message.includes("chào")) {
    return {
      content:
        "你好 / nǐ hǎo / nghĩa là **xin chào**.\n\nĐây là cách chào phổ biến nhất trong tiếng Trung, dùng được cả với người lớn và bạn bè.\n\n**Ví dụ:**\n- 你好！我是明。\n- Nǐ hǎo! Wǒ shì Míng.\n- Xin chào! Tôi là Minh.\n\n**Mẹo nhớ:** 你 có nghĩa 'bạn', 好 có nghĩa 'tốt' → 'Bạn tốt' = chào nhau thân thiện 😊",
      toolEvents,
    };
  }

  if (message.includes("quiz") || message.includes("câu hỏi") || message.includes("bài tập")) {
    toolEvents.push({ toolName: "generate_quiz", input: { numQuestions: 5 } });
    return {
      content:
        "Được rồi, mình tạo cho bạn 5 câu quiz:\n\n**Câu 1:** '谢谢' nghĩa là gì?\nA. Xin chào\nB. Cảm ơn ✅\nC. Tạm biệt\n\n**Câu 2:** Hãy viết pinyin của 你好\n→ Đáp án: nǐ hǎo\n\n**Câu 3:** 我是学生 = ?\nA. Tôi là giáo viên\nB. Tôi là học sinh ✅\nC. Tôi tên là học sinh\n\n**Câu 4:** Câu nào ĐÚNG?\nA. 我有学生。\nB. 我是学生 ✅\n\n**Câu 5:** 再见 nghĩa là gì?\nA. Xin chào\nB. Cảm ơn\nC. Tạm biệt ✅",
      toolEvents,
    };
  }

  if (message.includes("是") && (message.includes("有") || message.includes("phân biệt"))) {
    return {
      content:
        "Phân biệt **是 (shì)** và **有 (yǒu)**:\n\n**是** = là, dùng để giới thiệu:\n- 我**是**学生。 (Tôi **là** học sinh.)\n- 他**是**老师。 (Anh ấy **là** giáo viên.)\n\n**有** = có, dùng để nói sở hữu:\n- 我**有**一个妹妹。 (Tôi **có** một em gái.)\n- 他**有**两本书。 (Anh ấy **có** hai cuốn sách.)\n\n**Mẹo nhớ:** 是 = khai báo danh tính, 有 = khoe của/vật có trong tay 😄",
      toolEvents,
    };
  }

  if (message.includes("sửa") || message.includes("đúng không")) {
    toolEvents.push({ toolName: "check_answer" });
    return {
      content:
        "Mình đã xem câu của bạn. Nhìn chung **cấu trúc đúng** rồi!\n\nMột số gợi ý:\n- Vị trí từ đã chuẩn\n- Bạn có thể nói tự nhiên hơn bằng cách thêm vài từ tình huống\n\nVí dụ biến thể tự nhiên hơn: ...\n\nBạn muốn mình giải thích phần nào sâu hơn không?",
      toolEvents,
    };
  }

  if (message.includes("gợi ý") && message.includes("tiếp")) {
    return {
      content:
        "Dựa trên tiến độ của bạn, mình gợi ý:\n\n📚 **Tiếp theo nên học:** \"Số đếm từ 1 đến 10\" — vì bạn đã hoàn thành bài chào hỏi 100%.\n\n🎮 **Hoặc chơi game:** \"Pinyin Typing\" để củng cố thanh điệu.\n\nBạn muốn vào bài học hay chơi game?",
      toolEvents,
    };
  }

  // Default
  return {
    content:
      "Mình đã tra bài học hiện tại. Bạn có thể hỏi mình về:\n\n📖 Từ vựng — \"Giải thích 你好\"\n📝 Ngữ pháp — \"Phân biệt 是 và 有\"\n🎯 Tạo bài tập — \"Tạo 5 câu quiz\"\n✍️ Sửa câu — Dán câu tiếng Trung bạn viết\n📚 Gợi ý bài tiếp theo — \"Mình nên học gì tiếp?\"\n\nMình luôn nhớ context về bạn để cá nhân hoá câu trả lời 😊",
    toolEvents,
  };
}