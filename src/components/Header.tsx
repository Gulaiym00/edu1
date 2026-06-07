'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './Header.module.scss';
import { useQueryClient } from '@tanstack/react-query';
import { ADMIN_EMAIL, ADMIN_PASSWORD, loginUser, registerUser } from '@/lib/api';
import { isAdminUser, getAccountPath } from '@/lib/auth';
import { AUTH_MODAL_EVENT } from '@/lib/openAuthModal';
import { useSyncProfileQuery } from '@/hooks/useProfile';
import { queryKeys } from '@/lib/queryKeys';
import { useNavigationStore } from '@/store/useNavigationStore';
import { usePlatformStore } from '@/store/usePlatformStore';

type AuthMode = 'login' | 'register';

const NAV_ITEMS = [
  { label: 'Курсы', href: '/courses' },
  { label: 'О нас', href: '/about' },
  { label: 'Преподаватели', href: '/teachers' },
  { label: 'Блог', href: '/blog' },
  { label: 'Цены', href: '/pricing' },
];

const PATH_TO_NAV: Record<string, string> = {
  '/courses': 'Курсы',
  '/about': 'О нас',
  '/teachers': 'Преподаватели',
  '/blog': 'Блог',
  '/pricing': 'Цены',
  '/profile': 'Профиль',
  '/admin': 'Админка',
};

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { activeNav, setActiveNav } = useNavigationStore();
  const { isLoggedIn, isAdmin, currentUserEmail, login, logout } = usePlatformStore();
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const resetAuthForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setAuthError('');
  };

  const openAuthModal = (mode: AuthMode = 'login') => {
    setAuthMode(mode);
    resetAuthForm();
    setIsLoginModalOpen(true);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const matched = NAV_ITEMS.find((item) => item.href === pathname);
    if (matched) {
      setActiveNav(matched.label);
      return;
    }
    const mapped = pathname ? PATH_TO_NAV[pathname] : undefined;
    if (mapped) setActiveNav(mapped);
  }, [pathname, setActiveNav]);

  useEffect(() => {
    const onOpenAuth = () => openAuthModal('login');
    window.addEventListener(AUTH_MODAL_EVENT, onOpenAuth);
    return () => window.removeEventListener(AUTH_MODAL_EVENT, onOpenAuth);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen || isLoginModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, isLoginModalOpen]);

  useEffect(() => {
    if (!isLoginModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLoginModalOpen(false);
        resetAuthForm();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLoginModalOpen]);

  useSyncProfileQuery();

  const handleAuthSubmit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();

    if (!normalizedEmail || !normalizedPassword) {
      setAuthError('Заполните email и пароль.');
      return;
    }

    setIsSubmitting(true);
    setAuthError('');

    try {
      if (authMode === 'register') {
        if (normalizedPassword.length < 6) {
          setAuthError('Пароль должен быть не короче 6 символов.');
          return;
        }
        if (normalizedPassword !== confirmPassword.trim()) {
          setAuthError('Пароли не совпадают.');
          return;
        }
        await registerUser(normalizedEmail, normalizedPassword);
      }

      const session = await loginUser(normalizedEmail, normalizedPassword);
      login(
        session.email,
        session.role === 'admin',
        session.enrolledCourseIds,
        session.wishlistCourseIds,
        session.displayName,
        session.phone,
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.profile(session.email) });
      setIsLoginModalOpen(false);
      resetAuthForm();
      router.push(session.role === 'admin' ? '/admin' : '/profile');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Ошибка авторизации');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <Link href="/" className={styles.logo} onClick={() => setMobileMenuOpen(false)}>
          <div className={styles.logo__mark}>
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className={styles.logo__text}>
            VeraVla<span> edu+</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`${styles.nav__link} ${
                activeNav === item.label || pathname === item.href ? styles.nav__linkActive : ''
              }`}
              onClick={() => setActiveNav(item.label)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.headerActions}>
          {isLoggedIn ? (
            <Link
              href={getAccountPath(isAdmin, currentUserEmail)}
              className={`${styles.userIconBtn} ${
                pathname === '/profile' || pathname === '/admin' ? styles.userIconBtnActive : ''
              }`}
              aria-label={isAdminUser(isAdmin, currentUserEmail) ? 'Админка' : 'Профиль'}
              onClick={() =>
                setActiveNav(isAdminUser(isAdmin, currentUserEmail) ? 'Админка' : 'Профиль')
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
                <path d="M4 20a8 8 0 0116 0" />
              </svg>
            </Link>
          ) : (
            <button
              type="button"
              className={styles.userIconBtn}
              aria-label="Профиль — войти или зарегистрироваться"
              onClick={() => openAuthModal('login')}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 12a4 4 0 100-8 4 4 0 000 8z" />
                <path d="M4 20a8 8 0 0116 0" />
              </svg>
            </button>
          )}

          <button
            type="button"
            className={`${styles.menuBtn} ${mobileMenuOpen ? styles.menuBtnOpen : ''}`}
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {mobileMenuOpen ? (
        <div className={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)}>
          <nav
            className={styles.mobileNav}
            aria-label="Мобильная навигация"
            onClick={(event) => event.stopPropagation()}
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`${styles.mobileNavLink} ${
                  pathname === item.href ? styles.mobileNavLinkActive : ''
                }`}
                onClick={() => setActiveNav(item.label)}
              >
                {item.label}
              </Link>
            ))}
            <div className={styles.mobileNavActions}>
              {isLoggedIn ? (
                <>
                  <Link
                    href={getAccountPath(isAdmin, currentUserEmail)}
                    className={styles.mobileNavBtnPrimary}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {isAdminUser(isAdmin, currentUserEmail) ? 'Админка' : 'Профиль'}
                  </Link>
                  <button type="button" className={styles.mobileNavBtnGhost} onClick={handleLogout}>
                    Выйти
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className={styles.mobileNavBtnPrimary}
                  onClick={() => openAuthModal('login')}
                >
                  Профиль
                </button>
              )}
            </div>
          </nav>
        </div>
      ) : null}

      {isLoginModalOpen ? (
        <div
          className={styles.modalOverlay}
          onClick={() => {
            setIsLoginModalOpen(false);
            resetAuthForm();
          }}
          role="presentation"
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="auth-modal-title" className={styles.modalTitle}>
              {authMode === 'login' ? 'Вход в аккаунт' : 'Регистрация'}
            </h3>
            <p className={styles.modalText}>
              Войдите или зарегистрируйтесь — после этого откроется ваш профиль.
            </p>
            {authMode === 'login' ? (
              <p className={styles.modalHint}>
                Админ: <strong>{ADMIN_EMAIL}</strong> / <strong>{ADMIN_PASSWORD}</strong>
                <button
                  type="button"
                  className={styles.modalHintBtn}
                  onClick={() => {
                    setEmail(ADMIN_EMAIL);
                    setPassword(ADMIN_PASSWORD);
                    setAuthError('');
                  }}
                >
                  Подставить
                </button>
              </p>
            ) : null}
            <div className={styles.authTabs}>
              <button
                type="button"
                className={`${styles.authTab} ${authMode === 'login' ? styles.authTabActive : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
              >
                Вход
              </button>
              <button
                type="button"
                className={`${styles.authTab} ${authMode === 'register' ? styles.authTabActive : ''}`}
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
              >
                Регистрация
              </button>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="auth-email">
                Email
              </label>
              <input
                id="auth-email"
                className={styles.formInput}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="auth-password">
                Пароль
              </label>
              <input
                id="auth-password"
                className={styles.formInput}
                type="password"
                placeholder="Минимум 6 символов"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleAuthSubmit();
                }}
              />
            </div>
            {authMode === 'register' ? (
              <div className={styles.formGroup}>
                <label className={styles.formLabel} htmlFor="auth-password-confirm">
                  Повторите пароль
                </label>
                <input
                  id="auth-password-confirm"
                  className={styles.formInput}
                  type="password"
                  placeholder="Повторите пароль"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            ) : null}
            {authError ? <p className={styles.formError}>{authError}</p> : null}

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.modalButtonSecondary}
                onClick={() => {
                  setIsLoginModalOpen(false);
                  resetAuthForm();
                }}
                disabled={isSubmitting}
              >
                Отмена
              </button>
              <button
                type="button"
                className={styles.modalButtonPrimary}
                onClick={handleAuthSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Подождите...'
                  : authMode === 'login'
                    ? 'Войти'
                    : 'Зарегистрироваться'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
