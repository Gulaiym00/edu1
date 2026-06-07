import Link from "next/link";
import Header from "@/components/Header";
import { Footer } from "@/components/Footer";
import styles from "./NotFound.module.scss";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.card}>
            <div className={styles.code}>404</div>
            <h1 className={styles.title}>Страница не найдена</h1>
            <p className={styles.text}>
              Возможно, ссылка устарела или страница ещё в разработке. Вернитесь
              на главную или откройте каталог курсов.
            </p>
            <div className={styles.actions}>
              <Link href="/" className={styles.btnPrimary}>
                На главную
              </Link>
              <Link href="/courses" className={styles.btnGhost}>
                Курсы
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
