"""Seed dữ liệu mẫu: 1 user admin, vài bài học HSK1."""

from __future__ import annotations

import asyncio
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password
from app.db.models import (
    GrammarPoint,
    Lesson,
    Quiz,
    User,
    UserProfile,
    Vocabulary,
)
from app.db.session import AsyncSessionLocal


SAMPLE_LESSONS = [
    {
        "title": "Chào hỏi cơ bản",
        "slug": "hsk1-01-chao-hoi",
        "level": "hsk1",
        "topic": "greetings",
        "description": "Học cách chào hỏi, tự giới thiệu bằng tiếng Trung.",
        "content": "Bài học này dạy các câu chào hỏi cơ bản: 你好, 您好, 早上好, 晚上好...",
        "vocabs": [
            ("你好", "nǐ hǎo", "Xin chào"),
            ("您好", "nín hǎo", "Xin chào (lịch sự)"),
            ("我", "wǒ", "Tôi"),
            ("你", "nǐ", "Bạn"),
            ("是", "shì", "Là"),
            ("中国人", "Zhōngguó rén", "Người Trung Quốc"),
            ("越南人", "Yuènán rén", "Người Việt Nam"),
            ("老师", "lǎoshī", "Giáo viên"),
            ("学生", "xuésheng", "Học sinh"),
        ],
        "grammar": [
            {
                "title": "Câu chào 你好",
                "pattern": "你好 + (tên)",
                "explanation_vi": "Dùng để chào ai đó. Thêm tên sau 你好 để chào cụ thể.",
                "examples": [
                    {"cn": "你好。", "pinyin": "Nǐ hǎo.", "vi": "Xin chào."},
                    {"cn": "你好，小明。", "pinyin": "Nǐ hǎo, Xiǎo Míng.", "vi": "Chào bạn, Tiểu Minh."},
                ],
            },
            {
                "title": "Tự giới thiệu 我是...",
                "pattern": "我是 + (nghề / quốc tịch)",
                "explanation_vi": "Cấu trúc giới thiệu bản thân. 我 = tôi, 是 = là.",
                "examples": [
                    {"cn": "我是学生。", "pinyin": "Wǒ shì xuésheng.", "vi": "Tôi là học sinh."},
                    {"cn": "我是越南人。", "pinyin": "Wǒ shì Yuènán rén.", "vi": "Tôi là người Việt Nam."},
                ],
            },
        ],
        "quizzes": [
            {
                "type": "multiple_choice",
                "question": "'你好' có nghĩa là gì?",
                "options": ["Tạm biệt", "Xin chào", "Cảm ơn", "Xin lỗi"],
                "correct_answer": "Xin chào",
                "explanation": "你好 (nǐ hǎo) = Xin chào, dùng phổ biến nhất.",
                "difficulty": "easy",
            },
            {
                "type": "multiple_choice",
                "question": "'我是学生。' có nghĩa là gì?",
                "options": [
                    "Tôi là giáo viên.",
                    "Bạn là học sinh.",
                    "Tôi là học sinh.",
                    "Tôi tên là học sinh.",
                ],
                "correct_answer": "Tôi là học sinh.",
                "explanation": "我 (wǒ) = tôi, 是 (shì) = là, 学生 = học sinh.",
                "difficulty": "easy",
            },
        ],
    },
    {
        "title": "Số đếm 1-10",
        "slug": "hsk1-02-so-dem",
        "level": "hsk1",
        "topic": "numbers",
        "description": "Học số đếm tiếng Trung từ 1 đến 10.",
        "content": "Một = 一, Hai = 二, Ba = 三...",
        "vocabs": [
            ("一", "yī", "Một"),
            ("二", "èr", "Hai"),
            ("三", "sān", "Ba"),
            ("四", "sì", "Bốn"),
            ("五", "wǔ", "Năm"),
            ("六", "liù", "Sáu"),
            ("七", "qī", "Bảy"),
            ("八", "bā", "Tám"),
            ("九", "jiǔ", "Chín"),
            ("十", "shí", "Mười"),
        ],
        "grammar": [
            {
                "title": "Số đếm cơ bản",
                "pattern": "数字 + 量词 + 名词",
                "explanation_vi": "Trong tiếng Trung, giữa số và danh từ phải có lượng từ (ví dụ: 个, 本, 张).",
                "examples": [
                    {"cn": "一个人。", "pinyin": "Yī gè rén.", "vi": "Một người."},
                    {"cn": "三本书。", "pinyin": "Sān běn shū.", "vi": "Ba cuốn sách."},
                ],
            },
        ],
        "quizzes": [
            {
                "type": "multiple_choice",
                "question": "Số '三' đọc là gì?",
                "options": ["yī", "èr", "sān", "sì"],
                "correct_answer": "sān",
                "explanation": "三 = sān = ba.",
                "difficulty": "easy",
            },
        ],
    },
    {
        "title": "Gia đình cơ bản",
        "slug": "hsk1-03-gia-dinh",
        "level": "hsk1",
        "topic": "family",
        "description": "Từ vựng về các thành viên trong gia đình.",
        "content": "爸 (bà) = bố, 妈 (mā) = mẹ, 哥 (gē) = anh trai, 姐 (jiě) = chị gái...",
        "vocabs": [
            ("爸爸", "bàba", "Bố"),
            ("妈妈", "māma", "Mẹ"),
            ("哥哥", "gēge", "Anh trai"),
            ("姐姐", "jiějie", "Chị gái"),
            ("弟弟", "dìdi", "Em trai"),
            ("妹妹", "mèimei", "Em gái"),
            ("家", "jiā", "Nhà / gia đình"),
        ],
        "grammar": [
            {
                "title": "Câu có '有' (có)",
                "pattern": "我有两个哥哥。",
                "explanation_vi": "有 (yǒu) = có. Dùng để nói có bao nhiêu cái gì.",
                "examples": [
                    {"cn": "我有一个妹妹。", "pinyin": "Wǒ yǒu yī gè mèimei.", "vi": "Tôi có một em gái."},
                ],
            },
        ],
        "quizzes": [
            {
                "type": "multiple_choice",
                "question": "'妈妈' nghĩa là gì?",
                "options": ["Bà", "Mẹ", "Chị gái", "Em gái"],
                "correct_answer": "Mẹ",
                "explanation": "妈妈 (māma) = mẹ.",
                "difficulty": "easy",
            },
        ],
    },
]


async def seed_user(db: AsyncSession) -> User:
    stmt = select(User).where(User.email == "admin@dykora.local")
    existing = (await db.execute(stmt)).scalar_one_or_none()
    if existing:
        print(f"✓ Admin user đã tồn tại: {existing.email}")
        return existing

    user = User(
        id=str(uuid4()),
        email="admin@dykora.local",
        password_hash=hash_password("Admin@12345"),
        display_name="Dykora Admin",
        role="admin",
        is_active=True,
    )
    db.add(user)
    await db.flush()

    profile = UserProfile(
        id=str(uuid4()),
        user_id=user.id,
        chinese_level="hsk3",
        xp=0,
        streak_days=0,
        daily_goal_minutes=30,
        preferences={},
    )
    db.add(profile)

    # student mẫu
    student = User(
        id=str(uuid4()),
        email="student@dykora.local",
        password_hash=hash_password("Student@12345"),
        display_name="Học viên mẫu",
        role="student",
        is_active=True,
    )
    db.add(student)
    await db.flush()

    student_profile = UserProfile(
        id=str(uuid4()),
        user_id=student.id,
        chinese_level="hsk1",
        xp=120,
        streak_days=3,
        daily_goal_minutes=15,
        preferences={"theme": "light", "reminder_time": "20:00"},
    )
    db.add(student_profile)

    await db.commit()
    print(f"✓ Đã tạo admin: admin@dykora.local / Admin@12345")
    print(f"✓ Đã tạo student: student@dykora.local / Student@12345")
    return user


async def seed_lessons(db: AsyncSession) -> None:
    for data in SAMPLE_LESSONS:
        stmt = select(Lesson).where(Lesson.slug == data["slug"])
        existing = (await db.execute(stmt)).scalar_one_or_none()
        if existing:
            print(f"  • Bài '{data['title']}' đã có, bỏ qua")
            continue

        lesson = Lesson(
            id=str(uuid4()),
            title=data["title"],
            slug=data["slug"],
            level=data["level"],
            topic=data["topic"],
            description=data["description"],
            content=data["content"],
            order_index=int(data["slug"].split("-")[1]),
            is_published=True,
        )
        db.add(lesson)
        await db.flush()

        for idx, (hanzi, pinyin, meaning) in enumerate(data["vocabs"]):
            db.add(
                Vocabulary(
                    id=str(uuid4()),
                    lesson_id=lesson.id,
                    hanzi=hanzi,
                    pinyin=pinyin,
                    meaning_vi=meaning,
                    order_index=idx,
                )
            )

        for idx, g in enumerate(data["grammar"]):
            db.add(
                GrammarPoint(
                    id=str(uuid4()),
                    lesson_id=lesson.id,
                    title=g["title"],
                    pattern=g.get("pattern"),
                    explanation_vi=g["explanation_vi"],
                    examples=g.get("examples"),
                    order_index=idx,
                )
            )

        for q in data["quizzes"]:
            db.add(
                Quiz(
                    id=str(uuid4()),
                    lesson_id=lesson.id,
                    type=q["type"],
                    question=q["question"],
                    options=q.get("options"),
                    correct_answer=q["correct_answer"],
                    explanation=q.get("explanation"),
                    difficulty=q.get("difficulty", "easy"),
                )
            )

        print(f"  • Đã tạo bài: {lesson.title} ({len(data['vocabs'])} từ, "
              f"{len(data['grammar'])} ngữ pháp, {len(data['quizzes'])} quiz)")

    await db.commit()


async def main() -> None:
    print("🌱 Bắt đầu seed dữ liệu...")
    async with AsyncSessionLocal() as db:
        await seed_user(db)
        await seed_lessons(db)
    print("✅ Hoàn tất seed.")


if __name__ == "__main__":
    asyncio.run(main())