# VeraVla edu+

Образовательная платформа на **Next.js**.  
Frontend: React, Zustand, TanStack Query. Данные: [Elcho CRUD API](https://api-crud.elcho.dev/api/v1/b02b8-77269-bfe7d/veravla-edu) через **axios**.

## Стек

| Часть      | Технологии                          |
|------------|-------------------------------------|
| Frontend   | Next.js 16, React 19, TypeScript, Sass, Zustand, TanStack Query |
| API        | Elcho CRUD (axios)                  |

## Быстрый старт

```bash
cd ~/Desktop/veravla-edu/veravla-edu
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend: [http://localhost:3000](http://localhost:3000)

## Админ

| Email               | Пароль    |
|---------------------|-----------|
| `admin@veravla.edu` | `admin123` |

После входа доступна `/admin`:
- список пользователей
- добавление курса с загрузкой изображения
- удаление курсов
- счётчик студентов на курсе

## API

Внешний CRUD endpoint (по умолчанию):

`https://api-crud.elcho.dev/api/v1/b02b8-77269-bfe7d/veravla-edu`

Переопределить можно через `.env.local`:

```env
NEXT_PUBLIC_ELCHO_API_URL=https://api-crud.elcho.dev/api/v1/b02b8-77269-bfe7d/veravla-edu
```

При первом запуске, если коллекция пустая, приложение автоматически создаёт стартовые курсы и преподавателей.

## Деплой на Vercel

1. Импортируйте репозиторий на [vercel.com](https://vercel.com)
2. **Root Directory** → `veravla-edu`
3. **Deploy**

Отдельный backend не нужен — все данные идут в Elcho API.

## Структура

```
veravla-edu/
├── src/
│   ├── app/          # страницы Next.js
│   ├── components/
│   ├── hooks/        # React Query
│   ├── lib/
│   │   ├── api.ts         # бизнес-логика API
│   │   ├── axiosClient.ts # axios + базовый URL
│   │   └── seedData.ts    # стартовые данные
│   └── store/        # Zustand
└── .env.local
```

## Важно

- Пароли хранятся в открытом виде в Elcho API — только для учебного проекта
- Изображения сохраняются как base64 в API
