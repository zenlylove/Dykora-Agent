# Dykora Agent Web

Frontend Next.js 15 (App Router) + TypeScript + Tailwind 4 + shadcn/ui.

## Cài đặt

```bash
pnpm install      # hoặc npm install / yarn install
cp .env.local.example .env.local
pnpm dev
```

Mặc định chạy ở `http://localhost:3000`.

## Cấu trúc

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                       # Landing
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── dashboard/page.tsx
│   ├── lessons/page.tsx
│   ├── lessons/[lessonId]/page.tsx
│   ├── games/page.tsx
│   └── ai-tutor/page.tsx
├── components/
│   ├── ui/                            # shadcn components
│   ├── layout/                        # Header, Sidebar, Footer
│   ├── chat/                          # ChatWindow, MessageBubble
│   ├── lesson/                        # LessonCard, VocabularyList
│   └── games/                         # GameCard
├── lib/
│   ├── api-client.ts                  # axios instance + interceptors
│   ├── utils.ts                       # cn() helper
│   └── format.ts
├── stores/
│   ├── auth-store.ts                  # Zustand store cho auth
│   └── chat-store.ts                  # Zustand store cho chat
└── hooks/
    ├── use-auth.ts
    └── use-chat-stream.ts
```