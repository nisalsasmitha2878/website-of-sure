import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Hero({ onEnroll }) {
  const heroImgRef = useRef(null);
  const heroCardRef = useRef(null);
  const orangeBarRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    function onScroll() {
      const scrolled = window.scrollY;
      if (scrolled < 800) {
        if (heroImgRef.current) heroImgRef.current.style.transform = `scale(${1 + scrolled * 0.0004})`;
        if (heroCardRef.current) heroCardRef.current.style.transform = `translateY(${scrolled * 0.08}px)`;
        if (orangeBarRef.current)
          orangeBarRef.current.style.transform = `translate(-50%, -50%) scaleX(${1 + scrolled * 0.0003})`;
      }
    }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="home" className="relative overflow-hidden bg-[#FCFCFA] pt-6 md:pt-10">
      <div className="absolute inset-0 grid-bg" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#FCFCFA]" />

      <div className="relative max-w-[1320px] mx-auto px-4 md:px-6">
        <div className="flex justify-between items-center font-space font-medium tracking-[0.02em] text-[11px] sm:text-[13px] md:text-[18px] lg:text-[22px] px-1 md:px-6">
          <span className="reveal">ADVANCED LEVEL</span>
          <span className="reveal" style={{ transitionDelay: '.1s' }}>2027 & 2028 BATCHES</span>
        </div>

        <div className="relative mt-3 md:mt-5 perspective">
          <div
            ref={orangeBarRef}
            className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-[112%] md:w-[108%] lg:w-[110%] h-[50px] sm:h-[74px] md:h-[124px] lg:h-[176px] bg-brand transition-transform duration-100 ease-out"
          />

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-10">
            <h1 className="hero-orange text-white font-black text-[38px] sm:text-[54px] md:text-[96px] lg:text-[146px] xl:text-[168px] whitespace-nowrap translate-y-[-2px] tracking-[0.08em] md:tracking-[0.12em] lg:tracking-[0.16em]">
              ICTSURAWEERA
            </h1>
          </div>

          <div className="relative z-20 flex justify-center">
            <div
              ref={heroCardRef}
              className="relative w-[260px] sm:w-[300px] md:w-[480px] lg:w-[600px] h-[300px] sm:h-[360px] md:h-[520px] lg:h-[610px] overflow-hidden preserve transition-transform duration-100 ease-out"
            >
              <img
                ref={heroImgRef}
                src="/bg.png"
                alt="Keerthi Suraweera"
                className="w-full h-full object-cover object-top transition-transform duration-100 ease-out"
                style={{ objectPosition: 'center 18%' }}
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FCFCFA] to-transparent" />
            </div>
          </div>

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-30">
            <h1 className="hero-orange outline-text font-black text-[38px] sm:text-[54px] md:text-[96px] lg:text-[146px] xl:text-[168px] whitespace-nowrap translate-y-[-2px] tracking-[0.08em] md:tracking-[0.12em] lg:tracking-[0.16em]">
              ICTSURAWEERA
            </h1>
          </div>

          <div
            className="hidden lg:flex absolute left-[8%] bottom-[14%] z-40 glass rounded-2xl px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.10)] items-center gap-3 float"
            style={{ animationDelay: '1s' }}
          >
            <div className="w-10 h-10 rounded-full bg-brand text-white font-black flex items-center justify-center text-sm">
              15+
            </div>
            <div className="leading-tight">
              <div className="text-xs font-bold">Years Experience</div>
              <div className="text-[11px] opacity-60 flex items-center gap-1">
                <span className="text-brand">★★★★★</span> Top Results
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center font-space font-medium tracking-[0.02em] text-[11px] sm:text-[13px] md:text-[18px] lg:text-[22px] px-1 md:px-6 -mt-1 md:mt-2 relative z-20 gap-2">
          <span>THE RIGHT STUFF</span>
          <span>SIMPLY & DEEPLY</span>
        </div>

        <div className="relative z-30 mt-6 md:mt-8 flex flex-col lg:flex-row items-center justify-between gap-4 bg-white rounded-[22px] border border-black/5 shadow-[0_20px_60px_rgba(0,0,0,0.06)] p-3 md:p-4 reveal">
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="leading-tight">
              <div className="font-extrabold text-[13px] sm:text-[14px]">Keerthi Suraweera — A/L ICT Specialist</div>
              <div className="text-[11px] sm:text-xs opacity-60">BSc Special (Computer Science) • B.Ed • Govt School Teacher • A/L Examiner</div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <a
              href="tel:+94772362775"
              className="w-full sm:w-auto flex-1 lg:flex-none inline-flex items-center justify-center gap-2 bg-white border border-black/10 hover:border-black/20 rounded-full px-5 py-3.5 font-bold text-sm transition"
            >
              <Phone className="w-4 h-4" /> Call 077 236 2775
            </a>
            <button
              onClick={() => {
                if (!user) {
                  navigate('/login');
                  return;
                }
                onEnroll();
              }}
              className="w-full sm:w-auto flex-1 lg:flex-none bg-brand hover:bg-brandDark text-white rounded-full px-7 py-3.5 font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(255,94,15,0.35)] transition"
            >
              ENROLL FOR 2027 / 2028 A/L
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
