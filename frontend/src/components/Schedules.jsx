import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock } from 'lucide-react';
import { batches2027, batches2028 } from '../data/schedules';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const getTypeLabel = (type = '') => {
  switch (type.toLowerCase()) {
    case 'theory':
      return 'THEORY';
    case 'revision':
      return 'REVISION';
    case 'paper':
      return 'PAPER CLASS';
    case 'online':
      return 'ONLINE BATCH';
    case 'special':
      return 'SPECIAL EVENT';
    default:
      return 'CLASS';
  }
};

export default function Schedules({ onEnroll }) {
  const [classes2027, setClasses2027] = useState(batches2027);
  const [classes2028, setClasses2028] = useState(batches2028);
  const [classesSpecial, setClassesSpecial] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        console.log('Fetching classes from:', `${API_BASE}/api/class-schedules`);
        const res = await fetch(`${API_BASE}/api/class-schedules`);
        if (!res.ok) throw new Error('Failed to fetch classes');
        const data = await res.json();
        const schedules = data.schedules || [];

        console.log('Fetched schedules:', schedules);

        const batch2027 = schedules.filter((s) => String(s.batchYear || '').trim().toLowerCase() === '2027');
        const batch2028 = schedules.filter((s) => String(s.batchYear || '').trim().toLowerCase() === '2028');
        const batchSpecial = schedules.filter((s) => String(s.batchYear || '').trim().toLowerCase() === 'special');

        console.log('Batch 2027:', batch2027);
        console.log('Batch 2028:', batch2028);
        console.log('Batch Special:', batchSpecial);

        if (batch2027.length > 0) {
          const transformed2027 = batch2027.map((cls) => ({
            label: getTypeLabel(String(cls.type || '')),
            title: cls.title,
            lines: [`${cls.when}: ${cls.time}`, cls.place]
          }));
          console.log('Transformed 2027:', transformed2027);
          setClasses2027(transformed2027);
        }

        if (batch2028.length > 0) {
          const transformed2028 = batch2028.map((cls) => ({
            location: String(cls.place || '').toUpperCase(),
            title: cls.title,
            date: cls.when,
            time: cls.time
          }));
          console.log('Transformed 2028:', transformed2028);
          setClasses2028(transformed2028);
        }

        if (batchSpecial.length > 0) {
          const transformedSpecial = batchSpecial.map((cls) => ({
            location: String(cls.place || '').toUpperCase(),
            title: cls.title,
            date: cls.when,
            time: cls.time,
            label: getTypeLabel(String(cls.type || ''))
          }));
          console.log('Transformed Special:', transformedSpecial);
          setClassesSpecial(transformedSpecial);
        } else {
          setClassesSpecial([]);
        }
      } catch (err) {
        console.error('Could not fetch classes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, []);
  return (
    <section id="schedules" className="bg-white border-y border-black/5 py-14 md:py-20">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto reveal">
          <div className="inline-flex items-center gap-2 bg-brand/10 text-brand rounded-full px-3 py-1 text-[11px] font-bold tracking-widest">
            CLASSES & TIMETABLE
          </div>
          <h2 className="mt-3 text-[30px] md:text-[44px] font-black tracking-tighter">Choose Your Batch</h2>
        </div>

        {/* 2027 A/L */}
        <div className="mt-12 bg-ink text-white rounded-[28px] p-6 md:p-8 reveal">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="bg-white text-ink text-xs font-black tracking-widest rounded-full px-3 py-1">
                REVISION & THEORY
              </span>
              <h3 className="text-[28px] font-black mt-2 text-white">2027 A/L ICT — Complete Schedule</h3>
              <p className="text-sm opacity-70">Theory, Revision, Paper Class, and Online streams available.</p>
            </div>
            <Link
              to="/login"
              className="bg-brand hover:bg-brandDark text-white px-6 py-3 rounded-full font-bold text-sm transition inline-flex items-center justify-center"
            >
              Enroll 2027 A/L
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {classes2027.map((b) => (
              <div key={b.label} className="bg-white/10 rounded-2xl p-5 border border-white/10 card-hover">
                <div className="text-brand font-bold text-xs tracking-widest">{b.label}</div>
                <div className="font-black text-base mt-1">{b.title}</div>
                <div className="mt-3 text-xs opacity-80 space-y-1">
                  {b.lines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2028 A/L */}
        <div className="mt-8 bg-[#FFF7EC] rounded-[28px] border border-black/5 p-6 md:p-8 reveal">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/10 pb-6">
            <div>
              <span className="bg-brand text-white text-xs font-black tracking-widest rounded-full px-3 py-1">
                NEW BATCH
              </span>
              <h3 className="text-[28px] font-black mt-2">2028 A/L ICT — Starting Dates</h3>
              <p className="text-sm opacity-70">New classes commencing at IQ Welimada & UNIQUE Keppetipola.</p>
            </div>
            <button
              onClick={() => window.location.href = '/login'}
              className="bg-brand hover:bg-brandDark text-white px-6 py-3 rounded-full font-bold text-sm transition"
            >
              Enroll 2028 A/L
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mt-6">
            {classes2028.map((b) => (
              <div key={b.location + b.title} className="bg-white rounded-2xl p-5 border border-black/5 card-hover">
                <div className="text-brand font-black text-xs tracking-widest">{b.location}</div>
                <div className="font-bold text-lg mt-1">{b.title}</div>
                <div className="mt-4 text-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-brand" /> <b>{b.date}</b>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-brand" /> {b.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Special Event */}
        <div className="mt-8 bg-[#FBE8DD] border-2 border-[#F28B45] rounded-[28px] p-6 md:p-8 reveal shadow-[0_8px_18px_rgba(242,139,69,0.18)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E7A779]/70 pb-6">
            <div>
              <span className="bg-[#F28B45] text-white text-xs font-black tracking-widest rounded-full px-3 py-1">
                SPECIAL
              </span>
              <h3 className="text-[30px] md:text-[36px] font-black mt-2 text-[#1B1B1B]">Special Events</h3>
              <p className="text-sm text-[#3A2A22] opacity-80">Extra workshops and special ICT sessions.</p>
            </div>
            <button
              onClick={() => window.location.href = '/login'}
              className="bg-[#F28B45] hover:bg-[#df7d35] text-white px-6 py-3 rounded-full font-bold text-sm transition shadow-md"
            >
              Join Special Event
            </button>
          </div>

          {classesSpecial.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-5 mt-6">
              {classesSpecial.map((b) => (
                <div key={b.location + b.title} className="bg-white rounded-2xl p-5 border-2 border-[#F5C8A8] shadow-sm card-hover">
                  <div className="text-[#F28B45] font-black text-xs tracking-widest">{b.label}</div>
                  <div className="font-black text-xl mt-1 text-[#1B1B1B]">{b.title}</div>
                  <div className="mt-4 text-sm space-y-2 text-[#2C2C2C]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-black" /> <b>{b.date}</b>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-black" /> {b.time}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-black font-bold">📍</span> {b.location}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border-2 border-dashed border-[#E7A779] bg-white/60 p-6 text-center text-[#3A2A22]">
              <div className="text-lg font-black">No special events scheduled yet</div>
              <div className="text-sm opacity-75 mt-1">Check back soon for workshop and special ICT sessions.</div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
