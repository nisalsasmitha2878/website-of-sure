import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function Admin() {
  const { user, isAdmin, loading, token } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [videos, setVideos] = useState([]);
  const [classes, setClasses] = useState([]);
  const [activeTab, setActiveTab] = useState('videos');
  const [busyId, setBusyId] = useState(null);
  const [fetchingUsers, setFetchingUsers] = useState(true);
  const [fetchingVideos, setFetchingVideos] = useState(true);
  const [fetchingClasses, setFetchingClasses] = useState(true);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCategory, setVideoCategory] = useState('theory');
  const [videoLessonLabel, setVideoLessonLabel] = useState('');
  const [videoDuration, setVideoDuration] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoRequiresLogin, setVideoRequiresLogin] = useState(true);
  const [addingVideo, setAddingVideo] = useState(false);
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [savingUserId, setSavingUserId] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [showClassForm, setShowClassForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [className, setClassName] = useState('');
  const [classType, setClassType] = useState('theory');
  const [classBatchYear, setClassBatchYear] = useState('2027');
  const [classWhen, setClassWhen] = useState('');
  const [classTime, setClassTime] = useState('');
  const [classPlace, setClassPlace] = useState('');
  const [classDescription, setClassDescription] = useState('');
  const [addingClass, setAddingClass] = useState(false);

  async function authedFetch(path, options = {}) {
    return fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async function loadUsers() {
    setFetchingUsers(true);
    try {
      const res = await authedFetch('/api/admin/users');
      const data = await res.json();
      setUsers((data.users || []).map((user) => ({ ...user })));
    } catch {
      showToast('Could not load students.');
    } finally {
      setFetchingUsers(false);
    }
  }

  async function loadVideos() {
    setFetchingVideos(true);
    try {
      const res = await authedFetch('/api/videos/admin');
      const data = await res.json();
      setVideos(data.videos || []);
    } catch {
      showToast('Could not load videos.');
    } finally {
      setFetchingVideos(false);
    }
  }

  async function loadClasses() {
    setFetchingClasses(true);
    try {
      const res = await authedFetch('/api/class-schedules/admin/all');
      const data = await res.json();
      setClasses(data.schedules || []);
    } catch {
      showToast('Could not load classes.');
    } finally {
      setFetchingClasses(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
      loadVideos();
      loadClasses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const pendingUsers = users.filter((user) => !user.approved || !user.emailVerified);

  if (loading) return null;
  if (!user || !isAdmin) return <Navigate to="/" replace />;

  async function addVideo(e) {
    e.preventDefault();
    if (editingVideo) return; // Don't use this form for editing
    setAddingVideo(true);

    try {
      const res = await authedFetch('/api/videos', {
        method: 'POST',
        body: JSON.stringify({
          title: videoTitle,
          category: videoCategory,
          lessonLabel: videoLessonLabel,
          duration: videoDuration,
          url: videoUrl,
          requiresLogin: videoRequiresLogin
        })
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || 'Could not save video.');
      }

      setVideoTitle('');
      setVideoLessonLabel('');
      setVideoDuration('');
      setVideoUrl('');
      setVideoRequiresLogin(true);
      setShowVideoForm(false);
      showToast('Video uploaded successfully.');
      loadVideos();
    } catch (err) {
      showToast(err.message || 'Video save failed.');
    } finally {
      setAddingVideo(false);
    }
  }

  function resetVideoForm() {
    setVideoTitle('');
    setVideoCategory('theory');
    setVideoLessonLabel('');
    setVideoDuration('');
    setVideoUrl('');
    setVideoRequiresLogin(true);
  }

  function cancelVideoForm() {
    resetVideoForm();
    setShowVideoForm(false);
  }

  async function saveEditedVideo(e) {
    e.preventDefault();
    if (!editingVideo) return;
    setAddingVideo(true);

    try {
      const res = await authedFetch(`/api/videos/${editingVideo.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: videoTitle,
          category: videoCategory,
          lessonLabel: videoLessonLabel,
          duration: videoDuration,
          url: videoUrl,
          requiresLogin: videoRequiresLogin
        })
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || 'Could not save video.');
      }

      setVideoTitle('');
      setVideoLessonLabel('');
      setVideoDuration('');
      setVideoUrl('');
      setVideoRequiresLogin(true);
      setEditingVideo(null);
      showToast('Video updated successfully.');
      loadVideos();
    } catch (err) {
      showToast(err.message || 'Video save failed.');
    } finally {
      setAddingVideo(false);
    }
  }

  function editVideo(video) {
    setEditingVideo(video);
    setVideoTitle(video.title);
    setVideoCategory(video.category);
    setVideoLessonLabel(video.lessonLabel);
    setVideoDuration(video.duration);
    setVideoUrl(video.embedUrl);
    setVideoRequiresLogin(video.requiresLogin ?? true);
  }

  function cancelEdit() {
    setEditingVideo(null);
    setVideoTitle('');
    setVideoLessonLabel('');
    setVideoDuration('');
    setVideoUrl('');
    setVideoRequiresLogin(true);
  }

  async function deleteVideo(id) {
    setBusyId(id);
    try {
      const res = await authedFetch(`/api/videos/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete video.');
      showToast('Video deleted.');
      loadVideos();
    } catch {
      showToast('Video delete failed.');
    } finally {
      setBusyId(null);
    }
  }

  async function toggleApproval(uid, approved) {
    setBusyId(uid);
    try {
      const path = approved ? '/api/admin/revoke' : '/api/admin/approve';
      await authedFetch(path, { method: 'POST', body: JSON.stringify({ uid }) });
      loadUsers();
      showToast(approved ? 'Approval revoked.' : 'Student approved — they can now view videos.');
    } catch {
      showToast('Approval update failed.');
    } finally {
      setBusyId(null);
    }
  }

  async function verifyEmail(uid) {
    setBusyId(uid);
    try {
      await authedFetch('/api/admin/verify-email', { method: 'POST', body: JSON.stringify({ uid }) });
      loadUsers();
      showToast('Student email verified.');
    } catch {
      showToast('Email verification failed.');
    } finally {
      setBusyId(null);
    }
  }

  async function updateUser(uid, updates) {
    setSavingUserId(uid);
    try {
      const res = await authedFetch(`/api/admin/users/${uid}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || 'Could not update student.');
      }
      showToast('Student updated.');
      loadUsers();
    } catch {
      showToast('Student update failed.');
    } finally {
      setSavingUserId(null);
    }
  }

  async function deleteUser(uid) {
    setSavingUserId(uid);
    try {
      const res = await authedFetch(`/api/admin/users/${uid}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete student.');
      showToast('Student deleted.');
      loadUsers();
    } catch {
      showToast('Student delete failed.');
    } finally {
      setSavingUserId(null);
    }
  }

  async function editUser(user) {
    const name = window.prompt('Student name', user.name || '');
    if (name === null) return;
    const email = window.prompt('Student email', user.email || '');
    if (email === null) return;

    await updateUser(user.uid, { name: name.trim(), email: email.trim() });
  }

  async function addClass(e) {
    e.preventDefault();
    if (editingClass) return;
    setAddingClass(true);

    try {
      const res = await authedFetch('/api/class-schedules', {
        method: 'POST',
        body: JSON.stringify({
          batchYear: classBatchYear,
          title: className,
          type: classType,
          when: classWhen,
          time: classTime,
          place: classPlace,
          description: classDescription
        })
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || 'Could not save class.');
      }

      setClassName('');
      setClassType('theory');
      setClassBatchYear('2027');
      setClassWhen('');
      setClassTime('');
      setClassPlace('');
      setClassDescription('');
      setShowClassForm(false);
      showToast('Class added successfully.');
      loadClasses();
    } catch (err) {
      showToast(err.message || 'Class save failed.');
    } finally {
      setAddingClass(false);
    }
  }

  async function saveEditedClass(e) {
    e.preventDefault();
    if (!editingClass) return;
    setAddingClass(true);

    try {
      const res = await authedFetch(`/api/class-schedules/${editingClass._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          batchYear: classBatchYear,
          title: className,
          type: classType,
          when: classWhen,
          time: classTime,
          place: classPlace,
          description: classDescription
        })
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || 'Could not update class.');
      }

      setClassName('');
      setClassType('theory');
      setClassBatchYear('2027');
      setClassWhen('');
      setClassTime('');
      setClassPlace('');
      setClassDescription('');
      setEditingClass(null);
      showToast('Class updated successfully.');
      loadClasses();
    } catch (err) {
      showToast(err.message || 'Class update failed.');
    } finally {
      setAddingClass(false);
    }
  }

  function editClass(cls) {
    setEditingClass(cls);
    setClassName(cls.title);
    setClassType(cls.type);
    setClassBatchYear(cls.batchYear);
    setClassWhen(cls.when);
    setClassTime(cls.time);
    setClassPlace(cls.place);
    setClassDescription(cls.description || '');
  }

  function cancelClassForm() {
    setClassName('');
    setClassType('theory');
    setClassBatchYear('2027');
    setClassWhen('');
    setClassTime('');
    setClassPlace('');
    setClassDescription('');
    setEditingClass(null);
    setShowClassForm(false);
  }

  async function deleteClass(id) {
    setBusyId(id);
    try {
      const res = await authedFetch(`/api/class-schedules/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete class.');
      showToast('Class deleted.');
      loadClasses();
    } catch {
      showToast('Class delete failed.');
    } finally {
      setBusyId(null);
    }
  }

  const classesByBatchYear = {
    '2027': classes.filter((c) => c.batchYear === '2027'),
    '2028': classes.filter((c) => c.batchYear === '2028'),
    'special': classes.filter((c) => c.batchYear === 'special')
  };

  return (
    <div className="min-h-screen bg-[#FCFCFA] px-4 py-10">
      <div className="max-w-[720px] mx-auto">
        <Link to="/" className="text-xs font-bold opacity-60 hover:opacity-100">← Back to site</Link>
        <h1 className="mt-3 text-[28px] font-black tracking-tighter">Admin Dashboard</h1>
        <p className="text-sm opacity-60 mt-1">Manage videos, student approvals, and student accounts.</p>

        {/* Tab Navigation */}
        <div className="mt-6 bg-white rounded-2xl border border-black/5 p-1.5 flex gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveTab('videos')}
            className={`px-5 py-2.5 rounded-full font-bold text-sm transition whitespace-nowrap ${
              activeTab === 'videos'
                ? 'bg-ink text-white'
                : 'text-ink/70 hover:text-ink'
            }`}
          >
            📹 Videos
          </button>
          <button
            onClick={() => setActiveTab('classes')}
            className={`px-5 py-2.5 rounded-full font-bold text-sm transition whitespace-nowrap ${
              activeTab === 'classes'
                ? 'bg-ink text-white'
                : 'text-ink/70 hover:text-ink'
            }`}
          >
            📅 Classes
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`px-5 py-2.5 rounded-full font-bold text-sm transition whitespace-nowrap ${
              activeTab === 'students'
                ? 'bg-ink text-white'
                : 'text-ink/70 hover:text-ink'
            }`}
          >
            👥 Students
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Videos Tab */}
          {activeTab === 'videos' && (
            <>
              <button
                onClick={() => {
                  if (showVideoForm) {
                    cancelVideoForm();
                  } else {
                    setShowVideoForm(true);
                  }
                }}
                className="bg-brand hover:bg-brandDark text-white rounded-full px-6 py-3 font-bold transition"
              >
                {showVideoForm ? '✕ Cancel' : '+ Add Video'}
              </button>

              {showVideoForm && (
                <div className="bg-white rounded-2xl border border-black/5 p-5">
                  <h2 className="font-bold text-sm uppercase tracking-[0.18em] opacity-70">
                    Upload YouTube video
                  </h2>
                  <form onSubmit={addVideo} className="mt-4 space-y-4">
              <div>
                <label className="text-[11px] tracking-widest font-bold opacity-60">CATEGORY</label>
                <select
                  value={videoCategory}
                  onChange={(e) => setVideoCategory(e.target.value)}
                  className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                >
                  <option value="theory">Theory</option>
                  <option value="practical">Practical</option>
                  <option value="paper">Paper</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] tracking-widest font-bold opacity-60">LESSON LABEL</label>
                <input
                  value={videoLessonLabel}
                  onChange={(e) => setVideoLessonLabel(e.target.value)}
                  placeholder="LESSON 12 • PYTHON"
                  className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] tracking-widest font-bold opacity-60">TITLE</label>
                <input
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="Video title"
                  className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] tracking-widest font-bold opacity-60">DURATION</label>
                <input
                  value={videoDuration}
                  onChange={(e) => setVideoDuration(e.target.value)}
                  placeholder="22:10"
                  className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] tracking-widest font-bold opacity-60">YOUTUBE URL</label>
                <input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={videoRequiresLogin}
                    onChange={(e) => setVideoRequiresLogin(e.target.checked)}
                    className="w-4 h-4 cursor-pointer"
                  />
                  <span className="text-[11px] tracking-widest font-bold opacity-60">
                    {videoRequiresLogin ? '🔒 CLASS VIDEO - Login Required' : '🎁 FREE VIDEO - Anyone Can Watch'}
                  </span>
                </label>
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={addingVideo}
                  className="inline-flex items-center justify-center bg-brand hover:bg-brandDark text-white rounded-full px-5 py-3 font-bold text-sm transition disabled:opacity-60"
                >
                  {addingVideo ? 'Uploading…' : 'Upload video'}
                </button>
                <button
                  type="button"
                  onClick={cancelVideoForm}
                  className="inline-flex items-center justify-center bg-black/10 hover:bg-black/20 text-ink rounded-full px-5 py-3 font-bold text-sm transition"
                >
                  Cancel
                </button>
              </div>
            </form>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-black/5 p-5">
                <h2 className="font-bold text-sm uppercase tracking-[0.18em] opacity-70">Video Management</h2>
                {fetchingVideos ? (
                  <p className="text-sm opacity-60 mt-4">Loading videos…</p>
                ) : videos.length === 0 ? (
                  <p className="text-sm opacity-60 mt-4">No videos added yet.</p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {videos.map((video) => (
                      <div key={video.id} className="rounded-2xl border border-black/5 p-4">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                          <div>
                            <div className="font-bold text-sm">{video.title}</div>
                            <div className="text-xs opacity-60">{video.lessonLabel} • {video.category}</div>
                            <div className="text-xs opacity-60">{video.duration}</div>
                            <div className={`inline-flex text-[11px] tracking-[0.18em] font-bold rounded-full px-3 py-1 mt-2 ${video.requiresLogin ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                              {video.requiresLogin ? '🔒 CLASS VIDEO' : '🎁 FREE VIDEO'}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => editVideo(video)}
                              className="bg-brand hover:bg-brandDark text-white rounded-full px-4 py-2 text-sm font-bold transition"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setBusyId(video.id);
                                authedFetch(`/api/videos/${video.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ requiresLogin: !video.requiresLogin })
                                }).then((res) => {
                                  if (res.ok) {
                                    showToast(video.requiresLogin ? 'Video is now FREE.' : 'Video now requires LOGIN.');
                                    loadVideos();
                                  } else {
                                    showToast('Could not update video.');
                                  }
                                  setBusyId(null);
                                }).catch(() => {
                                  showToast('Update failed.');
                                  setBusyId(null);
                                });
                              }}
                              disabled={busyId === video.id}
                              className={`text-white rounded-full px-4 py-2 text-sm font-bold transition ${video.requiresLogin ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'} disabled:opacity-60`}
                            >
                              {busyId === video.id ? 'Updating…' : (video.requiresLogin ? 'Make FREE' : 'Make CLASS')}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteVideo(video.id)}
                              disabled={busyId === video.id}
                              className="bg-red-600 hover:bg-red-700 text-white rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-60"
                            >
                              {busyId === video.id ? 'Deleting…' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Classes Tab */}
          {activeTab === 'classes' && (
            <>
              <button
                onClick={() => {
                  if (showClassForm) {
                    cancelClassForm();
                  } else {
                    setShowClassForm(true);
                  }
                }}
                className="bg-brand hover:bg-brandDark text-white rounded-full px-6 py-3 font-bold transition"
              >
                {showClassForm ? '✕ Cancel' : '+ Add Class'}
              </button>

              {showClassForm && (
                <div className="bg-white rounded-2xl border border-black/5 p-5">
                  <h2 className="font-bold text-sm uppercase tracking-[0.18em] opacity-70">
                    {editingClass ? 'Edit Class' : 'Add New Class'}
                  </h2>
                  <form onSubmit={editingClass ? saveEditedClass : addClass} className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] tracking-widest font-bold opacity-60">BATCH YEAR</label>
                        <select
                          value={classBatchYear}
                          onChange={(e) => setClassBatchYear(e.target.value)}
                          className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                        >
                          <option value="2027">2027 A/L</option>
                          <option value="2028">2028 A/L</option>
                          <option value="special">Special Event</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] tracking-widest font-bold opacity-60">CLASS TYPE</label>
                        <select
                          value={classType}
                          onChange={(e) => setClassType(e.target.value)}
                          className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                        >
                          <option value="theory">Theory</option>
                          <option value="revision">Revision</option>
                          <option value="paper">Paper Class</option>
                          <option value="online">Online Batch</option>
                          <option value="special">Special Event</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] tracking-widest font-bold opacity-60">CLASS TITLE</label>
                      <input
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        placeholder="e.g., Standard & Coding"
                        className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] tracking-widest font-bold opacity-60">WHEN (DAY)</label>
                        <input
                          value={classWhen}
                          onChange={(e) => setClassWhen(e.target.value)}
                          placeholder="e.g., Sunday, Monday"
                          className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] tracking-widest font-bold opacity-60">TIME</label>
                        <input
                          value={classTime}
                          onChange={(e) => setClassTime(e.target.value)}
                          placeholder="e.g., 11:00 AM - 1:00 PM"
                          className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] tracking-widest font-bold opacity-60">PLACE</label>
                      <input
                        value={classPlace}
                        onChange={(e) => setClassPlace(e.target.value)}
                        placeholder="e.g., IQ Welimada, Online via Zoom"
                        className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[11px] tracking-widest font-bold opacity-60">DESCRIPTION (OPTIONAL)</label>
                      <textarea
                        value={classDescription}
                        onChange={(e) => setClassDescription(e.target.value)}
                        placeholder="Additional details about the class..."
                        className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                        rows="3"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={addingClass}
                        className="inline-flex items-center justify-center bg-brand hover:bg-brandDark text-white rounded-full px-5 py-3 font-bold text-sm transition disabled:opacity-60"
                      >
                        {addingClass ? 'Saving…' : (editingClass ? 'Update Class' : 'Add Class')}
                      </button>
                      <button
                        type="button"
                        onClick={cancelClassForm}
                        className="inline-flex items-center justify-center bg-black/10 hover:bg-black/20 text-ink rounded-full px-5 py-3 font-bold text-sm transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Classes by Batch Year */}
              {fetchingClasses ? (
                <div className="bg-white rounded-2xl border border-black/5 p-5">
                  <p className="text-sm opacity-60">Loading classes…</p>
                </div>
              ) : (
                <>
                  {['2027', '2028', 'special'].map((year) => {
                    const label = year === 'special' ? 'Special Events' : `${year} A/L ICT — Complete Schedule`;
                    const isSpecial = year === 'special';

                    return (
                      <div key={year} className={`rounded-2xl border p-5 ${year === '2027' ? 'bg-black text-white border-black' : isSpecial ? 'bg-[#FFF4EC] border-brand/20' : 'bg-[#F6F6F5] border-black/5'}`}>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-black text-lg">{label}</h3>
                          <span className="text-xs bg-brand text-white rounded-full px-3 py-1 font-bold">{classesByBatchYear[year].length} classes</span>
                        </div>

                        {classesByBatchYear[year].length === 0 ? (
                          <p className={`text-sm ${isSpecial ? 'opacity-70' : 'opacity-60'}`}>No classes added yet for this batch.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {classesByBatchYear[year].map((cls) => (
                              <div key={cls._id} className={`rounded-2xl p-4 border ${year === '2027' ? 'bg-white/10 border-white/20' : isSpecial ? 'bg-white border-brand/20' : 'bg-white border-black/10'}`}>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1">
                                    <div className="text-[11px] uppercase tracking-widest font-bold opacity-70 mb-1">
                                      {cls.type === 'theory' && '📚 THEORY'}
                                      {cls.type === 'revision' && '🔄 REVISION'}
                                      {cls.type === 'paper' && '📄 PAPER CLASS'}
                                      {cls.type === 'online' && '🌐 ONLINE BATCH'}
                                      {cls.type === 'special' && '⭐ SPECIAL EVENT'}
                                    </div>
                                    <div className={`font-bold text-sm mb-2 ${year === '2027' ? 'text-white' : 'text-ink'}`}>{cls.title}</div>
                                    <div className={`text-xs space-y-1 ${year === '2027' ? 'opacity-70' : 'opacity-60'}`}>
                                      <div>📅 {cls.when}</div>
                                      <div>⏰ {cls.time}</div>
                                      <div>📍 {cls.place}</div>
                                    </div>
                                  </div>
                                  <div className="flex gap-1 flex-col">
                                    <button
                                      type="button"
                                      onClick={() => editClass(cls)}
                                      className="bg-brand hover:bg-brandDark text-white rounded-full px-3 py-2 text-xs font-bold transition"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteClass(cls._id)}
                                      disabled={busyId === cls._id}
                                      className="bg-red-600 hover:bg-red-700 text-white rounded-full px-3 py-2 text-xs font-bold transition disabled:opacity-60"
                                    >
                                      {busyId === cls._id ? 'Deleting…' : 'Delete'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </>
          )}

          {/* Students Tab */}
          {activeTab === 'students' && (
            <>
          <div className="bg-white rounded-2xl border border-black/5 p-5">
            <h2 className="font-bold text-sm uppercase tracking-[0.18em] opacity-70">Student Management</h2>
            {fetchingUsers ? (
              <p className="text-sm opacity-60 mt-4">Loading students…</p>
            ) : (
              <div className="mt-4 space-y-4">
                {pendingUsers.length > 0 && (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                    <div className="font-bold text-sm">Pending student approvals</div>
                    <p className="text-sm opacity-60 mt-1">These students need approval or email verification.</p>
                  </div>
                )}
                {users.length === 0 ? (
                  <p className="text-sm opacity-60">No student accounts found.</p>
                ) : (
                  <div className="space-y-4">
                    {users.map((u) => (
                      <div key={u.uid} className="rounded-2xl border border-black/5 p-4">
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-2">
                            <div className="font-bold text-sm">{u.name || 'Unnamed'}</div>
                            <div className="text-xs opacity-60">{u.email}</div>
                            <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.18em]">
                              <span className={`rounded-full px-3 py-1 ${u.approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {u.approved ? 'Approved' : 'Approval pending'}
                              </span>
                              <span className={`rounded-full px-3 py-1 ${u.emailVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {u.emailVerified ? 'Email verified' : 'Email not verified'}
                              </span>
                            </div>
                            <div className="text-[11px] uppercase tracking-[0.18em] opacity-60">Created: {new Date(u.createdAt).toLocaleString()}</div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setViewingUser(u)}
                              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-4 py-2 text-sm font-bold transition"
                            >
                              View Details
                            </button>
                            {!u.emailVerified && (
                              <button
                                type="button"
                                onClick={() => verifyEmail(u.uid)}
                                disabled={busyId === u.uid || savingUserId === u.uid}
                                className="bg-brand hover:bg-brandDark text-white rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-60"
                              >
                                {busyId === u.uid ? 'Verifying…' : 'Verify Email'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleApproval(u.uid, u.approved)}
                              disabled={busyId === u.uid || savingUserId === u.uid}
                              className="bg-ink hover:bg-black text-white rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-60"
                            >
                              {u.approved ? (busyId === u.uid ? 'Updating…' : 'Revoke Approval') : (busyId === u.uid ? 'Approving…' : 'Approve')}
                            </button>
                            <button
                              type="button"
                              onClick={() => editUser(u)}
                              disabled={savingUserId === u.uid}
                              className="bg-slate-600 hover:bg-slate-700 text-white rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-60"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteUser(u.uid)}
                              disabled={savingUserId === u.uid}
                              className="bg-red-600 hover:bg-red-700 text-white rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-60"
                            >
                              {savingUserId === u.uid ? 'Deleting…' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
            </>
          )}
        </div>

        {/* Edit Video Modal */}
        {editingVideo && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl border border-black/5 p-6 max-w-[600px] w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">Edit Video</h2>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-2xl opacity-60 hover:opacity-100"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={saveEditedVideo} className="space-y-4">
                <div>
                  <label className="text-[11px] tracking-widest font-bold opacity-60">CATEGORY</label>
                  <select
                    value={videoCategory}
                    onChange={(e) => setVideoCategory(e.target.value)}
                    className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                  >
                    <option value="theory">Theory</option>
                    <option value="practical">Practical</option>
                    <option value="paper">Paper</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] tracking-widest font-bold opacity-60">LESSON LABEL</label>
                  <input
                    value={videoLessonLabel}
                    onChange={(e) => setVideoLessonLabel(e.target.value)}
                    placeholder="LESSON 12 • PYTHON"
                    className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] tracking-widest font-bold opacity-60">TITLE</label>
                  <input
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="Video title"
                    className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] tracking-widest font-bold opacity-60">DURATION</label>
                  <input
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(e.target.value)}
                    placeholder="22:10"
                    className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] tracking-widest font-bold opacity-60">YOUTUBE URL</label>
                  <input
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="mt-2 w-full border border-black/10 rounded-xl px-4 py-3 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={videoRequiresLogin}
                      onChange={(e) => setVideoRequiresLogin(e.target.checked)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] tracking-widest font-bold opacity-60">
                      {videoRequiresLogin ? '🔒 CLASS VIDEO - Login Required' : '🎁 FREE VIDEO - Anyone Can Watch'}
                    </span>
                  </label>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={addingVideo}
                    className="flex-1 inline-flex items-center justify-center bg-brand hover:bg-brandDark text-white rounded-full px-5 py-3 font-bold text-sm transition disabled:opacity-60"
                  >
                    {addingVideo ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="flex-1 inline-flex items-center justify-center bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-full px-5 py-3 font-bold text-sm transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Student Details Modal */}
        {viewingUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl border border-black/5 p-6 max-w-[600px] w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-lg">Student Details</h2>
                <button
                  type="button"
                  onClick={() => setViewingUser(null)}
                  className="text-2xl opacity-60 hover:opacity-100"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {viewingUser.studentImage && (
                  <div className="flex justify-center mb-4">
                    <img 
                      src={viewingUser.studentImage} 
                      alt={viewingUser.name}
                      className="w-32 h-32 rounded-xl object-cover border border-black/10"
                    />
                  </div>
                )}
                
                <div className="space-y-3 border-t border-black/10 pt-4">
                  <div>
                    <label className="text-[11px] tracking-widest font-bold opacity-60">FULL NAME</label>
                    <p className="text-sm mt-1">{viewingUser.name || 'N/A'}</p>
                  </div>

                  <div>
                    <label className="text-[11px] tracking-widest font-bold opacity-60">EMAIL</label>
                    <p className="text-sm mt-1">{viewingUser.email || 'N/A'}</p>
                  </div>

                  <div>
                    <label className="text-[11px] tracking-widest font-bold opacity-60">PHONE NUMBER</label>
                    <p className="text-sm mt-1">{viewingUser.phoneNumber || 'Not provided'}</p>
                  </div>

                  <div>
                    <label className="text-[11px] tracking-widest font-bold opacity-60">SCHOOL</label>
                    <p className="text-sm mt-1">{viewingUser.school || 'Not provided'}</p>
                  </div>

                  <div>
                    <label className="text-[11px] tracking-widest font-bold opacity-60">ADDRESS</label>
                    <p className="text-sm mt-1">{viewingUser.address || 'Not provided'}</p>
                  </div>

                  <div>
                    <label className="text-[11px] tracking-widest font-bold opacity-60">A/L BATCH YEAR</label>
                    <p className="text-sm mt-1">{viewingUser.alBatchYear || 'Not provided'}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.18em] border-t border-black/10 pt-4">
                    <span className={`rounded-full px-3 py-1 ${viewingUser.approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {viewingUser.approved ? '✓ Approved' : 'Approval pending'}
                    </span>
                    <span className={`rounded-full px-3 py-1 ${viewingUser.emailVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {viewingUser.emailVerified ? '✓ Email verified' : 'Email not verified'}
                    </span>
                  </div>

                  <div className="text-[11px] opacity-60">
                    Joined: {new Date(viewingUser.createdAt).toLocaleString()}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setViewingUser(null)}
                  className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-full px-5 py-3 font-bold text-sm transition mt-6"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
