import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { Footer } from '@/components/Footer';

const ROUTES: Record<string, { title: string; description: string; actionHref?: string; actionLabel?: string }> = {
  about: {
    title: 'О платформе VeraVla edu+',
    description: 'Мы создаем курсы, которые помогают быстро выйти на новый профессиональный уровень.',
    actionHref: '/courses',
    actionLabel: 'Перейти к курсам',
  },
  teachers: {
    title: 'Преподаватели',
    description: 'Каталог преподавателей готовится. Сейчас можно выбрать курс и начать обучение.',
    actionHref: '/courses',
    actionLabel: 'Смотреть курсы',
  },
  blog: {
    title: 'Блог',
    description: 'Раздел блога в разработке. Мы уже готовим полезные материалы для студентов.',
    actionHref: '/courses',
    actionLabel: 'Перейти в каталог',
  },
  pricing: {
    title: 'Тарифы и цены',
    description: 'Доступны разовые покупки курсов и подписка. Подробная витрина тарифов скоро появится.',
    actionHref: '/courses',
    actionLabel: 'Выбрать курс',
  },
  login: {
    title: 'Вход в аккаунт',
    description: 'Демо-вход выполняется кнопкой "Войти" в шапке. В этом прототипе авторизация локальная.',
    actionHref: '/profile',
    actionLabel: 'Открыть профиль',
  },
  start: {
    title: 'Старт обучения',
    description: 'Выберите курс и нажмите "Записаться на курс", чтобы начать обучение.',
    actionHref: '/courses',
    actionLabel: 'Начать сейчас',
  },
  demo: {
    title: 'Демо платформы',
    description: 'Демо-режим открывается прямо на главной странице. Посмотрите каталог и профиль.',
    actionHref: '/',
    actionLabel: 'Открыть главную',
  },
  certificates: {
    title: 'Сертификаты',
    description: 'После завершения курса вы получаете цифровой сертификат.',
  },
  careers: {
    title: 'Вакансии',
    description: 'Мы растем и регулярно открываем новые позиции. Следите за обновлениями.',
  },
  faq: {
    title: 'FAQ',
    description: 'Скоро здесь появятся ответы на частые вопросы студентов.',
  },
  contacts: {
    title: 'Контакты',
    description: 'По всем вопросам: support@veravla.edu',
  },
  community: {
    title: 'Сообщество',
    description: 'Сообщество студентов и экспертов скоро будет доступно в отдельном разделе.',
  },
  partners: {
    title: 'Партнерство',
    description: 'Мы открыты к коллаборациям с образовательными и технологическими компаниями.',
  },
  team: {
    title: 'Команда',
    description: 'Над платформой работает сильная команда преподавателей и продуктовых специалистов.',
  },
  press: {
    title: 'Для прессы',
    description: 'Медиа-кит и контакты пресс-службы скоро появятся на этой странице.',
  },
  investors: {
    title: 'Инвесторам',
    description: 'Ведем стратегическое развитие платформы и открыты к партнерскому диалогу.',
  },
  privacy: {
    title: 'Политика конфиденциальности',
    description: 'В прототипе данные хранятся локально в браузере через localStorage.',
  },
  terms: {
    title: 'Условия использования',
    description: 'Пользовательские условия для демо-версии платформы скоро будут опубликованы.',
  },
};

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function SlugPage({ params }: Props) {
  const { slug } = await params;
  const route = ROUTES[slug];

  if (!route) {
    notFound();
  }

  return (
    <>
      <Header />
      <main style={{ padding: '140px 0 80px' }}>
        <section>
          <div className="container">
            <h1 style={{ marginBottom: '12px' }}>{route.title}</h1>
            <p style={{ marginBottom: '20px' }}>{route.description}</p>
            {route.actionHref && route.actionLabel ? (
              <Link href={route.actionHref}>{route.actionLabel}</Link>
            ) : null}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
