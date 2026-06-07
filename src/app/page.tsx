import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Courses from '@/components/Courses';
import Features from '@/components/Features';
import Testimonials from '@/components/Testimonials';
import { CTA, Footer } from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Header />
      <Hero />
      <Courses />
      <Features />
      <Testimonials />
      <CTA />
      <Footer />
    </>
  );
}