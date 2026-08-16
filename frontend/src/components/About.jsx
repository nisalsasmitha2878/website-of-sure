import { Award, Building, FileCheck, GraduationCap } from 'lucide-react';

const credentials = [
  { icon: Award, bg: 'bg-brand', iconClass: 'text-white', title: 'BSc (Special) Computer Science', desc: 'Degree in Computer Science & Technology' },
  { icon: GraduationCap, bg: 'bg-black', iconClass: 'text-white', title: 'Bachelor of Education', desc: 'Qualified Education Professional' },
  { icon: Building, bg: 'bg-white border border-black/10', iconClass: 'text-ink', title: 'Government School Teacher', desc: 'Experienced Public Educator' },
  { icon: FileCheck, bg: 'bg-white border border-black/10', iconClass: 'text-ink', title: 'A/L Answer Script Examiner', desc: 'Direct Insights into A/L Marking Schemes' }
];

export default function About() {
  return (
    <section id="about" className="max-w-[1280px] mx-auto px-4 md:px-6 py-14 md:py-20">
      <div className="grid lg:grid-cols-[1.05fr_1.15fr] gap-8 lg:gap-14 items-center">
        <div className="relative reveal">
          <div className="relative rounded-[28px] overflow-hidden bg-white border border-black/5 shadow-[0_24px_64px_rgba(0,0,0,0.08)] p-3">
            <div className="rounded-[20px] overflow-hidden bg-[#FFF3E6] relative h-[420px] md:h-[500px]">
              <img src="/KEERTHI.jpg" className="w-full h-full object-cover object-top scale-[1.03]" alt="Keerthi Suraweera" />
            </div>
          </div>
        </div>

        <div className="reveal" style={{ transitionDelay: '.12s' }}>
          <div className="inline-flex items-center gap-2 border border-brand/20 bg-brand/10 text-brand rounded-full px-3 py-1 text-[11px] font-bold tracking-widest">
            MEET YOUR TEACHER
          </div>
          <h2 className="mt-4 text-[30px] md:text-[42px] font-black tracking-tighter leading-[0.95]">Keerthi Suraweera</h2>
          <p className="mt-4 text-[14.5px] leading-6 opacity-70">
            Over <b>15 years of experience</b> teaching ICT for A/L students in Welimada and surrounding areas.
            Guiding thousands of students to university entrance with top district ranks and maximum 'A' passes.
          </p>

          <div className="mt-6 grid sm:grid-cols-2 gap-3">
            {credentials.map((c) => (
              <div key={c.title} className="bg-white rounded-2xl border border-black/5 p-4 flex gap-3 card-hover">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.bg}`}>
                  <c.icon className={`w-5 h-5 ${c.iconClass}`} />
                </div>
                <div>
                  <div className="font-bold text-sm">{c.title}</div>
                  <div className="text-xs opacity-60 leading-snug">{c.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
