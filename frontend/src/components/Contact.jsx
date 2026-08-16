import { Phone, Share2, Youtube, Facebook, Instagram } from 'lucide-react';

export default function Contact() {

  return (
    <section id="contact" className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 md:py-20">
      <div className="grid lg:grid-cols-1 gap-8 lg:gap-12 items-center">
        <div className="reveal">
          <div className="inline-flex items-center gap-2 bg-brand/10 text-brand border border-brand/20 rounded-full px-3 py-1 text-[11px] font-bold tracking-widest">
            CONTACT & ENROLLMENT
          </div>
          <h2 className="mt-3 text-[32px] md:text-[42px] font-black tracking-tighter leading-none">Get Registered Today</h2>
          <p className="mt-4 text-sm opacity-70 leading-relaxed">
            Classes are conducted in Welimada and Keppetipola. Contact us for physical class enrollment or to obtain
            links for the online batch.
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-black/5 card-hover">
              <div className="w-12 h-12 rounded-xl bg-brand text-white flex items-center justify-center shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs opacity-60 font-bold">HOTLINE</div>
                <a href="tel:+94772362775" className="text-xl font-black hover:text-brand">
                  077 236 2775
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-black/5 card-hover">
              <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center shrink-0">
                <Share2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs opacity-60 font-bold">SOCIAL MEDIA</div>
                <div className="flex gap-3 mt-2">
                  <a href="https://www.youtube.com/@ictsuraweera" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-10 h-10 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                    <Youtube className="w-5 h-5" />
                  </a>
                  <a href="https://web.facebook.com/ictsuraweera" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                    <Facebook className="w-5 h-5" />
                  </a>
                  <a href="https://www.instagram.com/ictsuraweera/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-10 h-10 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition">
                    <Instagram className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
