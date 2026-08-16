import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, Download, Lock, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const TABS = [
  { key: 'theory', label: 'Theory' },
  { key: 'practical', label: 'Practical' },
  { key: 'paper', label: 'Paper' }
];

// Shown when a video requires login but user is not authenticated/approved
function VideoLockedOverlay({ user, isApproved, isEmailVerified }) {
  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10">
      <div className="text-center text-white">
        <div className="w-14 h-14 mx-auto rounded-full bg-brand text-white flex items-center justify-center mb-4">
          <Lock className="w-6 h-6" />
        </div>
        {!user ? (
          <>
            <h3 className="font-black text-lg">Login Required</h3>
            <p className="text-sm opacity-80 mt-2 mb-4">This video is for enrolled students only.</p>
            <Link
              to="/login"
              className="inline-flex bg-brand hover:bg-brandDark text-white rounded-full px-6 py-2.5 font-bold text-sm transition"
            >
              Log In
            </Link>
          </>
        ) : !isEmailVerified ? (
          <>
            <h3 className="font-black text-lg">Email Verification Needed</h3>
            <p className="text-sm opacity-80 mt-2">Your email must be verified to watch class videos.</p>
          </>
        ) : (
          <>
            <h3 className="font-black text-lg">Awaiting Approval</h3>
            <p className="text-sm opacity-80 mt-2">Contact 077 236 2775 on WhatsApp if it's urgent.</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function VideoSection() {
  const { user, isApproved, isEmailVerified, loading, token } = useAuth();
  const [tab, setTab] = useState('theory');
  const [videos, setVideos] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [videosLoading, setVideosLoading] = useState(true);

  useEffect(() => {
    setVideosLoading(true);

    const fetchVideos = async () => {
      try {
        // Fetch all videos (free and restricted)
        const res = await fetch(`${API_BASE}/api/videos?category=${encodeURIComponent(tab)}`);
        if (!res.ok) throw new Error('Could not load videos');
        const data = await res.json();
        
        // Filter videos based on user's access level
        const allVideos = data.videos || [];
        const accessibleVideos = allVideos.filter((video) => {
          // Free videos are always accessible
          if (!video.requiresLogin) return true;
          // Restricted videos require login + approval + email verification
          return user && isApproved && isEmailVerified;
        });
        
        setVideos(allVideos); // Keep all videos for display, but handle access in rendering
        setActiveId((prevId) => accessibleVideos.find((v) => v.id === prevId)?.id ?? accessibleVideos[0]?.id ?? null);
      } catch {
        setVideos([]);
      } finally {
        setVideosLoading(false);
      }
    };

    fetchVideos();
  }, [user, isApproved, isEmailVerified, tab]);

  const canAccessVideo = (video) => {
    // Free videos are accessible to everyone
    if (!video.requiresLogin) return true;
    // Restricted videos need login + approval + email verification
    return user && isApproved && isEmailVerified;
  };

  const activeVideo = useMemo(() => {
    const accessible = videos.filter((v) => canAccessVideo(v));
    return accessible.find((v) => v.id === activeId) ?? accessible[0];
  }, [videos, activeId, user, isApproved, isEmailVerified]);

  const hasAnyVideo = videos.length > 0;
  const canViewContent = activeVideo && canAccessVideo(activeVideo);

  return (
    <section id="roadmap" className="bg-white border-y border-black/5">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-4 md:px-6 py-10 sm:py-12 md:py-16">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-5 md:gap-8 items-start">
          <div className="reveal">
            <div className="inline-flex items-center gap-2 bg-ink text-white rounded-full px-3 py-1 text-[10px] sm:text-[11px] font-bold tracking-widest">
              LMS + YOUTUBE • CLASS RECORDINGS
            </div>
            <h2 className="mt-3 text-[24px] sm:text-[28px] md:text-[36px] font-black tracking-tighter leading-none">
              Missed a class?
              <br />
              Watch anytime, <span className="text-brand">anywhere.</span>
            </h2>

            <div className="mt-5 bg-ink rounded-[22px] p-1.5 flex gap-1.5 w-full sm:w-fit overflow-x-auto">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`px-5 py-2.5 rounded-full font-bold text-sm transition ${
                    tab === t.key ? 'bg-white text-ink' : 'text-white/70'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {!loading && !hasAnyVideo && (
              <div className="mt-5 rounded-[22px] border border-black/10 p-8 text-center text-sm opacity-60">
                No videos uploaded yet — check back soon.
              </div>
            )}

            {hasAnyVideo && (
              <>
                {videosLoading ? (
                  <div className="mt-5 h-[280px] rounded-[22px] bg-[#F1F1EF] animate-pulse" />
                ) : activeVideo ? (
                  <div className="mt-5 relative rounded-[18px] sm:rounded-[22px] overflow-hidden bg-black border border-black/10">
                    {!canViewContent && <VideoLockedOverlay user={user} isApproved={isApproved} isEmailVerified={isEmailVerified} />}
                    <div className="relative w-full aspect-video bg-black">
                      <iframe
                        className={`block w-full h-full ${!canViewContent ? 'blur-sm' : ''}`}
                        src={activeVideo.embedUrl}
                        title={activeVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen={canViewContent}
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </div>
                    <div className="p-3 sm:p-4 bg-ink text-white">
                      <div className="text-[10px] sm:text-xs tracking-widest font-bold opacity-70">
                        {activeVideo.lessonLabel}
                        {activeVideo.requiresLogin && ` • ${!canViewContent ? '🔒 CLASS VIDEO' : 'CLASS VIDEO'}`}
                        {!activeVideo.requiresLogin && ' • 🎁 FREE VIDEO'}
                      </div>
                      <div className="font-bold text-[13px] sm:text-[15px] md:text-[17px]">{activeVideo.title}</div>
                      {activeVideo.duration && (
                        <div className="text-[11px] sm:text-xs opacity-70 flex items-center gap-1 mt-1">
                          <Clock3 className="w-3.5 h-3.5" /> {activeVideo.duration}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 rounded-[22px] border border-black/10 p-8 text-center text-sm opacity-60">
                    No accessible videos in this category.
                  </div>
                )}
              </>
            )}
          </div>

          <div className="reveal bg-[#F6F6F5] rounded-[20px] sm:rounded-[24px] p-3 sm:p-5 border border-black/5" style={{ transitionDelay: '.08s' }}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-black text-base sm:text-lg">Playlist</h3>
              <span className="text-[10px] sm:text-xs bg-white border border-black/10 rounded-full px-2.5 py-1 font-bold whitespace-nowrap">
                {videos.filter((v) => canAccessVideo(v)).length} videos
              </span>
            </div>

            <div className="mt-4 space-y-2 max-h-[260px] sm:max-h-[380px] overflow-auto pr-1">
              {videos.length > 0 ? (
                videos.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => canAccessVideo(v) && setActiveId(v.id)}
                    disabled={!canAccessVideo(v)}
                    className={`w-full flex items-center gap-3 rounded-xl p-2.5 text-left transition ${
                      !canAccessVideo(v) 
                        ? 'opacity-50 cursor-not-allowed' 
                        : activeVideo?.id === v.id 
                        ? 'bg-white shadow border border-black/5' 
                        : 'hover:bg-white/70'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-ink text-white flex items-center justify-center shrink-0">
                      {canAccessVideo(v) ? (
                        <Play className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] sm:text-xs font-bold truncate">{v.title}</div>
                      <div className="text-[10px] sm:text-[11px] opacity-60 flex items-center gap-1">
                        {v.lessonLabel}
                        {!canAccessVideo(v) && v.requiresLogin && ' • 🔒 Class'}
                        {v.requiresLogin === false && ' • 🎁 Free'}
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-xs opacity-60 py-6 text-center">
                  No videos available.
                </div>
              )}
            </div>

            <div className="mt-4 bg-white rounded-2xl p-3 sm:p-4 border border-black/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div className="leading-tight min-w-0">
                <div className="font-bold text-sm">Download LMS App</div>
                <div className="text-[11px] sm:text-xs opacity-60">Android • iOS • Offline videos</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
