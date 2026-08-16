import { useState } from 'react';
import Header from '../components/Header';
import Hero from '../components/Hero';
import StatsMarquee from '../components/StatsMarquee';
import About from '../components/About';
import Schedules from '../components/Schedules';
import VideoSection from '../components/VideoSection';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import EnrollModal from '../components/EnrollModal';
import useReveal from '../hooks/useReveal';

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);
  const [batch, setBatch] = useState('');

  useReveal([modalOpen]);

  function openEnroll(b) {
    setBatch(b || '');
    setModalOpen(true);
  }

  return (
    <>
      <Header onEnroll={() => openEnroll()} />
      <Hero onEnroll={openEnroll} />
      <StatsMarquee />
      <About />
      <Schedules onEnroll={openEnroll} />
      <VideoSection />
      <Contact />
      <Footer />
      <EnrollModal open={modalOpen} batch={batch} onClose={() => setModalOpen(false)} />
    </>
  );
}
