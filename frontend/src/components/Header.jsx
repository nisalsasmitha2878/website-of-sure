import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function BrandLogo() {
  return (
    <img 
      src="/logo.jpg" 
      alt="ICT Suraweera Logo" 
      className="w-9 h-9 md:w-10 md:h-10 rounded-[10px] object-cover border border-black/10" 
    />
  );
}

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#schedules', label: 'Batches' },
  { href: '#roadmap', label: 'Videos' },
  { href: '#contact', label: 'Contact' }
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAdmin, isApproved, logout } = useAuth();
  const navigate = useNavigate();

  const avatarUrl = user?.studentImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Student')}&background=FFD43B&color=171717&size=128`;

  return (
    <header className="sticky top-0 z-50 bg-[#FCFCFA]/80 backdrop-blur-xl border-b border-black/[0.06] transition-all duration-300">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-[64px] md:h-[72px] flex items-center justify-between gap-6">
        <a href="#home" className="flex items-center gap-3">
          <BrandLogo />
          <div className="leading-none">
            <div className="font-black tracking-tighter text-[17px] md:text-[19px]">ICT SURAWEERA</div>
            <div className="text-[10px] tracking-[0.16em] font-semibold opacity-60 -mt-0.5">KEERTHI SURAWEERA</div>
          </div>
          <span className="hidden lg:inline-flex ml-2 text-[10px] tracking-widest font-bold border border-black/10 rounded-full px-2.5 py-1">
            15+ YEARS EXP
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-brand transition">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <a href="tel:+94772362775" className="hidden md:inline-flex items-center gap-2 text-sm font-semibold">
            <span className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center">
              <Phone className="w-4 h-4" />
            </span>
            <span className="hidden xl:inline">077 236 2775</span>
          </a>

          {user && isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-2 text-[12px] md:text-[13px] font-bold border border-black/10 rounded-full px-4 py-3 hover:border-black/20 transition"
            >
              Admin
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-2 sm:gap-3 border border-black/10 rounded-full bg-white/80 px-2 py-1.5 shadow-sm max-w-[180px] sm:max-w-none">
              <img
                src={avatarUrl}
                alt={user.name || 'Student profile'}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-black/10"
              />
              <div className="flex items-center gap-1.5 sm:gap-2 pr-1 min-w-0">
                <span className="text-[11px] sm:text-[12px] md:text-[13px] font-bold text-ink truncate max-w-[80px] sm:max-w-[110px]">
                  {user.name || 'Student'}
                </span>
                <button
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="text-[10px] sm:text-[11px] font-semibold text-slate-600 hover:text-ink transition"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center bg-gradient-to-r from-brand to-[#ff8a3d] text-white font-extrabold text-[11px] sm:text-[12px] md:text-[13px] tracking-wide px-3 sm:px-5 py-2.5 sm:py-3 rounded-full shadow-[0_10px_24px_rgba(255,94,15,0.32)] transition hover:translate-y-[-1px]"
            >
              Student Login
            </Link>
          )}

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden w-10 h-10 rounded-full border border-black/10 flex items-center justify-center"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-black/5 bg-white">
          <div className="px-4 py-4 flex flex-col gap-3 text-[14px] font-medium">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="py-2" onClick={() => setMenuOpen(false)}>
                {l.label}
              </a>
            ))}
            {user && isAdmin && (
              <Link to="/admin" className="py-2" onClick={() => setMenuOpen(false)}>
                Admin Panel
              </Link>
            )}
            {user ? (
              <>
                <div className="flex items-center gap-3 py-2 border-b border-black/5">
                  <img
                    src={avatarUrl}
                    alt={user.name || 'Student profile'}
                    className="w-10 h-10 rounded-full object-cover border border-black/10"
                  />
                  <span className="font-bold text-sm">{user.name || 'Student'}</span>
                </div>
                <button
                  onClick={async () => {
                    await logout();
                    setMenuOpen(false);
                    navigate('/login');
                  }}
                  className="py-2 text-left"
                >
                  Log Out
                </button>
              </>
            ) : (
              <Link to="/login" className="py-2" onClick={() => setMenuOpen(false)}>
                Student Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
