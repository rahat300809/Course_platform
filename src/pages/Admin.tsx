import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, doc, updateDoc, deleteDoc, addDoc, Timestamp, getDocs, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, BookOpen, Video, CreditCard, Settings, Users, MessageSquare, 
  Plus, Trash2, Edit2, CheckCircle, XCircle, Save, Search, Filter, Mail, ShieldCheck,
  ChevronRight, ArrowLeft, Upload, Image as ImageIcon, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatPrice } from '../lib/utils';
import { toast } from 'sonner';
import { NeonButton } from '../components/ui/neon-button';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [courses, setCourses] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [allowedGmails, setAllowedGmails] = useState<any[]>([]);
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubCourses = onSnapshot(collection(db, 'courses'), (snap) => {
      setCourses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'courses'); } catch (e) {} });
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'orders'); } catch (e) {} });
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'users'); } catch (e) {} });
    const unsubComments = onSnapshot(collection(db, 'comments'), (snap) => {
      setComments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'comments'); } catch (e) {} });
    const unsubAllowed = onSnapshot(collection(db, 'allowedGmails'), (snap) => {
      setAllowedGmails(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'allowedGmails'); } catch (e) {} });
    const unsubSettings = onSnapshot(doc(db, 'siteSettings', 'main'), (snap) => {
      if (snap.exists()) setSiteSettings(snap.data());
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'siteSettings/main'); } catch (e) {} });

    setLoading(false);
    return () => {
      unsubCourses(); unsubOrders(); unsubUsers(); unsubComments(); unsubAllowed(); unsubSettings();
    };
  }, []);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'orders', label: 'Orders', icon: CreditCard },
    { id: 'users', label: 'Students', icon: Users },
    { id: 'comments', label: 'Comments', icon: MessageSquare },
    { id: 'allowed', label: 'Allowed Emails', icon: Mail },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardStats courses={courses} orders={orders} users={users} />;
      case 'courses': return <CoursesManager courses={courses} />;
      case 'orders': return <OrdersManager orders={orders} courses={courses} users={users} />;
      case 'users': return <StudentsManager users={users} courses={courses} />;
      case 'comments': return <CommentsManager comments={comments} />;
      case 'allowed': return <AllowedEmailsManager allowedGmails={allowedGmails} courses={courses} />;
      case 'settings': return <SettingsManager settings={siteSettings} />;
      default: return null;
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-background flex">
      {/* Admin Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-surface/20 hidden md:block">
        <div className="p-6">
          <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8">Admin Panel</h2>
          <nav className="space-y-2">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm",
                  activeTab === item.id ? "bg-primary/10 text-primary border border-primary/30" : "text-slate-400 hover:bg-white/5"
                )}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-8 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        )}
      </main>
    </div>
  );
};

// --- Sub-components ---

const DashboardStats = ({ courses, orders, users }: any) => {
  const stats = [
    { label: 'Total Revenue', value: formatPrice(orders.filter((o: any) => o.status === 'approved').length * 4999), icon: CreditCard, color: 'text-green-400' },
    { label: 'Active Courses', value: courses.length, icon: BookOpen, color: 'text-primary' },
    { label: 'Enrolled Students', value: users.length, icon: Users, color: 'text-secondary' },
    { label: 'Pending Orders', value: orders.filter((o: any) => o.status === 'pending').length, icon: ShieldCheck, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-black tracking-tighter uppercase">Dashboard <span className="neon-text">Overview</span></h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="glass p-6 rounded-3xl border-white/5">
            <div className={cn("w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4", stat.color)}>
              <stat.icon size={20} />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-2xl font-black">{stat.value}</h3>
          </div>
        ))}
      </div>
    </div>
  );
};

const CoursesManager = ({ courses }: any) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await deleteDoc(doc(db, 'courses', id));
        toast.success('Course deleted');
      } catch (error) {
        try { handleFirestoreError(error, OperationType.DELETE, `courses/${id}`); } catch (e) {}
        toast.error('Failed to delete course');
      }
    }
  };

  if (editingCourse) {
    return <CourseEditor course={editingCourse} onBack={() => setEditingCourse(null)} />;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Manage <span className="neon-text">Courses</span></h2>
        <NeonButton 
          onClick={() => setShowAddModal(true)}
          variant="primary"
          size="lg"
        >
          <Plus size={20} className="mr-2" /> ADD NEW COURSE
        </NeonButton>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {courses.map((course: any) => (
          <div key={course.id} className="glass p-6 rounded-2xl flex items-center justify-between group hover:border-primary/30 transition-all">
            <div className="flex items-center gap-6">
              <img src={course.thumbnail} className="w-20 h-12 object-cover rounded-lg border border-white/10" />
              <div>
                <h4 className="font-bold text-lg">{course.title}</h4>
                <div className="flex items-center gap-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                  <span>{course.category}</span>
                  <span>•</span>
                  <span>{formatPrice(course.price)}</span>
                  <span>•</span>
                  <span className={course.published ? "text-green-400" : "text-amber-400"}>
                    {course.published ? "Published" : "Draft"}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={async () => {
                  try {
                    await updateDoc(doc(db, 'courses', course.id), { published: !course.published });
                    toast.success(`Course ${!course.published ? 'published' : 'unpublished'}`);
                  } catch (e) { toast.error('Failed to update status'); }
                }}
                className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                  course.published ? "bg-green-400/10 text-green-400 border-green-400/30" : "bg-amber-400/10 text-amber-400 border-amber-400/30"
                )}
              >
                {course.published ? "Published" : "Draft"}
              </button>
              <button 
                onClick={() => setEditingCourse(course)}
                className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-primary transition-all"
              >
                <Edit2 size={18} />
              </button>
              <button 
                onClick={() => handleDelete(course.id)}
                className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-red-400 transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <AddCourseModal onClose={() => setShowAddModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

const AddCourseModal = ({ onClose }: any) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: 4999,
    category: 'AI',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800',
    published: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.thumbnail) {
      toast.error('Please fill all required fields');
      return;
    }
    try {
      const slug = form.title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
      await addDoc(collection(db, 'courses'), {
        ...form,
        slug,
        createdAt: Timestamp.now()
      });
      toast.success('Course added successfully');
      onClose();
    } catch (error) {
      try { handleFirestoreError(error, OperationType.CREATE, 'courses'); } catch (e) {}
      toast.error('Failed to add course');
    }
  };

  const handleImageUpload = () => {
    // Simulate image upload
    const url = window.prompt('Enter Image URL (or upload simulation):');
    if (url) setForm({ ...form, thumbnail: url });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/90 backdrop-blur-md"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-2xl glass p-8 rounded-[2.5rem] border-white/10 overflow-hidden shadow-[0_0_50px_rgba(0,242,255,0.1)]"
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black uppercase tracking-tighter">Add New <span className="neon-text">Course</span></h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-slate-400 border border-white/10">
            <XCircle size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Course Title</label>
              <input 
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all" 
                placeholder="e.g. Master Generative AI"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Category</label>
              <select 
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 text-slate-400 appearance-none"
              >
                <option value="AI">Artificial Intelligence</option>
                <option value="ML">Machine Learning</option>
                <option value="DS">Data Science</option>
                <option value="DEV">Development</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Description</label>
            <textarea 
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 min-h-[100px] resize-none" 
              placeholder="What will students learn?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Price (BDT)</label>
              <input 
                type="number"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Thumbnail</label>
              <div className="flex gap-2">
                <input 
                  required
                  value={form.thumbnail}
                  onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                  className="flex-grow bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
                  placeholder="Image URL"
                />
                <button 
                  type="button"
                  onClick={handleImageUpload}
                  className="p-3 bg-white/5 border border-white/10 rounded-xl text-primary hover:bg-primary/10 transition-all"
                >
                  <Upload size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
            <input 
              type="checkbox"
              id="published"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="w-5 h-5 rounded border-white/10 bg-surface text-primary focus:ring-primary/50"
            />
            <label htmlFor="published" className="text-sm font-bold text-slate-300">Publish immediately</label>
          </div>

          <NeonButton 
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
          >
            CREATE COURSE
          </NeonButton>
        </form>
      </motion.div>
    </div>
  );
};

const CourseEditor = ({ course, onBack }: any) => {
  const [chapters, setChapters] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingChapter, setAddingChapter] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [addingLessonTo, setAddingLessonTo] = useState<string | null>(null);
  const [newLesson, setNewLesson] = useState({ title: '', videoUrl: '' });
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editingLessonData, setEditingLessonData] = useState({ title: '', videoUrl: '' });
  const [courseForm, setCourseForm] = useState({
    title: course.title,
    slug: course.slug || '',
    description: course.description,
    price: course.price,
    category: course.category,
    thumbnail: course.thumbnail,
    published: course.published
  });

  useEffect(() => {
    const unsubChapters = onSnapshot(query(collection(db, 'chapters'), where('courseId', '==', course.id)), (snap) => {
      setChapters(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.order - b.order));
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'chapters'); } catch (e) {} });
    const unsubLessons = onSnapshot(query(collection(db, 'lessons'), where('courseId', '==', course.id)), (snap) => {
      setLessons(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.order - b.order));
    }, (error) => { try { handleFirestoreError(error, OperationType.GET, 'lessons'); } catch (e) {} });
    setLoading(false);
    return () => { unsubChapters(); unsubLessons(); };
  }, [course.id]);

  const handleUpdateCourse = async () => {
    try {
      await updateDoc(doc(db, 'courses', course.id), courseForm);
      toast.success('Course details updated');
    } catch (error) {
      toast.error('Failed to update course details');
    }
  };

  const handleAddChapter = async () => {
    if (!newChapterTitle.trim()) return;
    console.log('Attempting to add chapter:', newChapterTitle, 'to course:', course.id);
    try {
      if (!course.id) throw new Error('Course ID is missing');
      await addDoc(collection(db, 'chapters'), {
        courseId: course.id,
        title: newChapterTitle.trim(),
        order: chapters.length + 1
      });
      setNewChapterTitle('');
      setAddingChapter(false);
      toast.success('Chapter added');
    } catch (error) {
      console.error('Add chapter error:', error);
      try {
        handleFirestoreError(error, OperationType.CREATE, 'chapters');
      } catch (e) {}
      toast.error('Failed to add chapter');
    }
  };

  const handleAddLesson = async (chapterId: string) => {
    if (!newLesson.title.trim()) return;
    console.log('Attempting to add lesson:', newLesson.title, 'to chapter:', chapterId);
    try {
      if (!course.id) throw new Error('Course ID is missing');
      await addDoc(collection(db, 'lessons'), {
        courseId: course.id,
        chapterId,
        title: newLesson.title.trim(),
        videoUrl: newLesson.videoUrl.trim(),
        order: lessons.filter(l => l.chapterId === chapterId).length + 1,
        isFree: false,
        published: true
      });
      setNewLesson({ title: '', videoUrl: '' });
      setAddingLessonTo(null);
      toast.success('Lesson added');
    } catch (error) {
      console.error('Add lesson error:', error);
      try {
        handleFirestoreError(error, OperationType.CREATE, 'lessons');
      } catch (e) {}
      toast.error('Failed to add lesson');
    }
  };

  const handleEditLesson = async (lessonId: string) => {
    if (!editingLessonData.title.trim()) return;
    try {
      await updateDoc(doc(db, 'lessons', lessonId), {
        title: editingLessonData.title.trim(),
        videoUrl: editingLessonData.videoUrl.trim()
      });
      setEditingLessonId(null);
      toast.success('Lesson updated');
    } catch (error) {
      try { handleFirestoreError(error, OperationType.UPDATE, `lessons/${lessonId}`); } catch (e) {}
      toast.error('Failed to update lesson');
    }
  };

  return (
    <div className="space-y-8">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-all">
        <ArrowLeft size={20} /> BACK TO COURSES
      </button>
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Edit <span className="neon-text">Course</span>: {course.title}</h2>
        <div className="flex gap-4">
          <NeonButton onClick={handleUpdateCourse} variant="secondary" size="sm">
            <Save size={18} className="mr-2" /> SAVE DETAILS
          </NeonButton>
          <NeonButton onClick={() => setAddingChapter(true)} variant="primary" size="sm">
            <Plus size={18} className="mr-2" /> ADD CHAPTER
          </NeonButton>
        </div>
      </div>

      <div className="glass p-8 rounded-[2.5rem] border-white/5 space-y-6">
        <h3 className="text-sm font-black uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
          <ImageIcon size={16} /> Course Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Course Title</label>
            <input 
              value={courseForm.title}
              onChange={(e) => {
                const newTitle = e.target.value;
                const newSlug = newTitle.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
                setCourseForm({ ...courseForm, title: newTitle, slug: newSlug });
              }}
              className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">URL Slug (Auto-generated)</label>
            <input 
              value={courseForm.slug}
              onChange={(e) => setCourseForm({ ...courseForm, slug: e.target.value })}
              className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 font-mono" 
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Category</label>
            <select 
              value={courseForm.category}
              onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
              className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 text-slate-400 appearance-none"
            >
              <option value="AI">Artificial Intelligence</option>
              <option value="ML">Machine Learning</option>
              <option value="DS">Data Science</option>
              <option value="DEV">Development</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Thumbnail URL</label>
          <div className="flex gap-4">
            <input 
              value={courseForm.thumbnail}
              onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })}
              className="flex-grow bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
            />
            {courseForm.thumbnail && (
              <img src={courseForm.thumbnail} className="h-12 w-20 object-cover rounded-lg border border-white/10" />
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Price (BDT)</label>
            <input 
              type="number"
              value={courseForm.price}
              onChange={(e) => setCourseForm({ ...courseForm, price: Number(e.target.value) })}
              className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
            />
          </div>
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
            <input 
              type="checkbox"
              id="coursePublished"
              checked={courseForm.published}
              onChange={(e) => setCourseForm({ ...courseForm, published: e.target.checked })}
              className="w-5 h-5 rounded border-white/10 bg-surface text-primary focus:ring-primary/50"
            />
            <label htmlFor="coursePublished" className="text-sm font-bold text-slate-300">Published</label>
          </div>
        </div>
        <div>
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Description</label>
          <textarea 
            value={courseForm.description}
            onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
            className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 min-h-[100px]" 
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Edit <span className="neon-text">Curriculum</span></h2>
      </div>

      {addingChapter && (
        <div className="glass p-6 rounded-3xl border-primary/30 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="text-sm font-black uppercase tracking-widest text-primary mb-4">New Chapter</h3>
          <div className="flex gap-4">
            <input 
              autoFocus
              value={newChapterTitle}
              onChange={(e) => setNewChapterTitle(e.target.value)}
              placeholder="Chapter Title..."
              className="flex-grow bg-surface border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary/50"
            />
            <div className="flex gap-2">
              <NeonButton onClick={handleAddChapter} variant="primary" size="sm">SAVE</NeonButton>
              <button onClick={() => setAddingChapter(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-white transition-colors">CANCEL</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {chapters.map((chapter) => (
          <div key={chapter.id} className="glass p-6 rounded-3xl border-white/5">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-primary">{chapter.title}</h3>
              <div className="flex items-center gap-2">
                <NeonButton 
                  onClick={() => setAddingLessonTo(chapter.id)} 
                  variant="secondary" 
                  size="sm"
                  className="text-[10px]"
                >
                  <Plus size={14} className="mr-1" /> ADD LESSON
                </NeonButton>
                <button onClick={() => deleteDoc(doc(db, 'chapters', chapter.id))} className="p-2 text-slate-600 hover:text-red-400 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {addingLessonTo === chapter.id && (
              <div className="mb-6 p-4 bg-white/5 rounded-2xl border border-primary/20 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    autoFocus
                    value={newLesson.title}
                    onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
                    placeholder="Lesson Title..."
                    className="bg-surface border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary/50"
                  />
                  <input 
                    value={newLesson.videoUrl}
                    onChange={(e) => setNewLesson({ ...newLesson, videoUrl: e.target.value })}
                    placeholder="Video URL..."
                    className="bg-surface border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary/50"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setAddingLessonTo(null)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-white transition-colors">CANCEL</button>
                  <NeonButton onClick={() => handleAddLesson(chapter.id)} variant="secondary" size="sm">ADD LESSON</NeonButton>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {lessons.filter(l => l.chapterId === chapter.id).map((lesson) => (
                <div key={lesson.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 group">
                  {editingLessonId === lesson.id ? (
                    <div className="flex-grow flex flex-col md:flex-row gap-4 items-center mr-4">
                      <input 
                        autoFocus
                        value={editingLessonData.title}
                        onChange={(e) => setEditingLessonData({ ...editingLessonData, title: e.target.value })}
                        placeholder="Lesson Title..."
                        className="w-full md:w-1/2 bg-surface border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary/50"
                      />
                      <input 
                        value={editingLessonData.videoUrl}
                        onChange={(e) => setEditingLessonData({ ...editingLessonData, videoUrl: e.target.value })}
                        placeholder="Video URL..."
                        className="w-full md:w-1/2 bg-surface border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary/50"
                      />
                      <div className="flex gap-2">
                        <button onClick={() => setEditingLessonId(null)} className="p-2 text-slate-500 hover:text-white transition-colors">
                          <X size={16} />
                        </button>
                        <button onClick={() => handleEditLesson(lesson.id)} className="p-2 text-green-400 hover:text-green-300 transition-colors">
                          <CheckCircle size={16} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500">
                          <Video size={14} />
                        </div>
                        <div>
                          <p className="text-sm font-bold">{lesson.title}</p>
                          <p className="text-[10px] text-slate-500 truncate max-w-xs">{lesson.videoUrl}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingLessonId(lesson.id);
                            setEditingLessonData({ title: lesson.title, videoUrl: lesson.videoUrl || '' });
                          }}
                          className="p-2 text-slate-600 hover:text-primary transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={async () => {
                            try {
                              await updateDoc(doc(db, 'lessons', lesson.id), { published: !lesson.published });
                              toast.success(`Lesson ${!lesson.published ? 'published' : 'unpublished'}`);
                            } catch (e) { toast.error('Failed to update lesson'); }
                          }}
                          className={cn(
                            "px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest border transition-all",
                            lesson.published ? "bg-green-400/10 text-green-400 border-green-400/30" : "bg-amber-400/10 text-amber-400 border-amber-400/30"
                          )}
                        >
                          {lesson.published ? "Published" : "Draft"}
                        </button>
                        <button onClick={() => deleteDoc(doc(db, 'lessons', lesson.id))} className="p-2 text-slate-600 hover:text-red-400">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const OrdersManager = ({ orders, courses, users }: any) => {
  const handleStatus = async (order: any, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), { status });
      
      if (status === 'approved' && order.userEmail) {
        await addDoc(collection(db, 'allowedGmails'), {
          email: order.userEmail,
          courseId: order.courseId || null,
          addedAt: Timestamp.now()
        });
      }
      
      toast.success(`Order ${status}`);
    } catch (error) {
      try { handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`); } catch (e) {}
      toast.error('Failed to update order');
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-black tracking-tighter uppercase">Enrollment <span className="neon-text">Orders</span></h2>
      <div className="glass rounded-[2rem] overflow-hidden border-white/5">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/5">
            <tr>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Student</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Course</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Payment</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {orders.map((order: any) => {
              const course = courses.find((c: any) => c.id === order.courseId);
              const user = users.find((u: any) => u.uid === order.userId);
              return (
                <tr key={order.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={user?.photoURL || `https://ui-avatars.com/api/?name=${order.userName}`} className="w-8 h-8 rounded-full" />
                      <div>
                        <p className="text-sm font-bold">{order.userName || user?.displayName}</p>
                        <p className="text-[10px] text-slate-500">{order.userEmail}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{order.phoneNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-400">{course?.title || order.courseTitle}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-primary">{order.paymentMethod}</span>
                      <span className="text-[10px] text-slate-500">{order.transactionId}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                      order.status === 'approved' ? "bg-green-400/10 text-green-400 border border-green-400/30" :
                      order.status === 'pending' ? "bg-amber-400/10 text-amber-400 border border-amber-400/30" :
                      "bg-red-400/10 text-red-400 border border-red-400/30"
                    )}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {order.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <NeonButton 
                          onClick={() => handleStatus(order, 'approved')}
                          variant="ghost"
                          size="sm"
                          className="text-green-400 hover:text-green-400 border-green-400/20"
                        >
                          <CheckCircle size={18} />
                        </NeonButton>
                        <NeonButton 
                          onClick={() => handleStatus(order, 'rejected')}
                          variant="ghost"
                          size="sm"
                          className="text-red-400 hover:text-red-400 border-red-400/20"
                        >
                          <XCircle size={18} />
                        </NeonButton>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentsManager = ({ users, courses }: any) => {
  const [saving, setSaving] = useState<string | null>(null);
  const [localStates, setLocalStates] = useState<Record<string, { verified: boolean; allowedCourses: string[] }>>({});

  // Initialize local state from user data
  React.useEffect(() => {
    const init: Record<string, { verified: boolean; allowedCourses: string[] }> = {};
    users.forEach((u: any) => {
      init[u.uid] = {
        verified: u.verified || false,
        allowedCourses: u.allowedCourses || [],
      };
    });
    setLocalStates(init);
  }, [users]);

  const getState = (uid: string) => localStates[uid] || { verified: false, allowedCourses: [] };

  const toggleVerified = (uid: string) => {
    const cur = getState(uid);
    setLocalStates(prev => ({ ...prev, [uid]: { ...cur, verified: !cur.verified } }));
  };

  const toggleCourse = (uid: string, courseId: string) => {
    const cur = getState(uid);
    const has = cur.allowedCourses.includes(courseId);
    setLocalStates(prev => ({
      ...prev,
      [uid]: {
        ...cur,
        allowedCourses: has ? cur.allowedCourses.filter((id: string) => id !== courseId) : [...cur.allowedCourses, courseId],
      },
    }));
  };

  const handleSave = async (uid: string) => {
    setSaving(uid);
    try {
      const state = getState(uid);
      await updateDoc(doc(db, 'users', uid), {
        verified: state.verified,
        allowedCourses: state.allowedCourses,
      });
      toast.success('Student access updated!');
    } catch (error) {
      try { handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`); } catch (e) {}
      toast.error('Failed to update student');
    } finally {
      setSaving(null);
    }
  };

  const students = users.filter((u: any) => u.role !== 'admin');

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-black tracking-tighter uppercase">
        Manage <span className="neon-text">Students</span>
      </h2>
      <p className="text-slate-500 text-sm -mt-4">
        Verify students and assign which courses they can access.
      </p>

      {students.length === 0 && (
        <div className="glass p-12 rounded-3xl text-center">
          <Users size={40} className="mx-auto mb-4 text-slate-600" />
          <p className="text-slate-500 font-bold">No students registered yet.</p>
        </div>
      )}

      <div className="space-y-4">
        {students.map((user: any) => {
          const state = getState(user.uid);
          return (
            <div key={user.uid} className="glass p-6 rounded-3xl border-white/5 space-y-5">
              {/* Student Info Row */}
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.email)}&background=0a1628&color=00f2ff&size=40`}
                    className="w-12 h-12 rounded-full border border-white/10"
                  />
                  <div>
                    <h4 className="font-bold text-white">{user.displayName || '(No name)'}</h4>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Verified Toggle */}
                  <button
                    onClick={() => toggleVerified(user.uid)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border transition-all",
                      state.verified
                        ? "bg-green-400/10 text-green-400 border-green-400/30 hover:bg-green-400/20"
                        : "bg-red-400/10 text-red-400 border-red-400/30 hover:bg-red-400/20"
                    )}
                  >
                    {state.verified ? <CheckCircle size={14} /> : <XCircle size={14} />}
                    {state.verified ? 'Verified' : 'Unverified'}
                  </button>

                  {/* Save Button */}
                  <NeonButton
                    onClick={() => handleSave(user.uid)}
                    variant="primary"
                    size="sm"
                    disabled={saving === user.uid}
                  >
                    {saving === user.uid ? (
                      <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                      <><Save size={14} className="mr-1" /> Save</>
                    )}
                  </NeonButton>
                </div>
              </div>

              {/* Course Access */}
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <BookOpen size={12} /> Course Access
                  <span className="text-primary normal-case font-medium">({state.allowedCourses.length} selected)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {courses.map((course: any) => {
                    const isSelected = state.allowedCourses.includes(course.id);
                    return (
                      <button
                        key={course.id}
                        onClick={() => toggleCourse(user.uid, course.id)}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all",
                          isSelected
                            ? "bg-primary/20 text-primary border-primary/40"
                            : "bg-white/5 text-slate-500 border-white/10 hover:border-white/20 hover:text-slate-300"
                        )}
                      >
                        {isSelected ? '✓ ' : ''}{course.title}
                      </button>
                    );
                  })}
                  {courses.length === 0 && (
                    <span className="text-xs text-slate-600 italic">No courses available yet</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CommentsManager = ({ comments }: any) => {
  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await deleteDoc(doc(db, 'comments', id));
        toast.success('Comment deleted');
      } catch (error) {
        try { handleFirestoreError(error, OperationType.DELETE, `comments/${id}`); } catch (e) {}
        toast.error('Failed to delete comment');
      }
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-black tracking-tighter uppercase">Manage <span className="neon-text">Comments</span></h2>
      <div className="space-y-4">
        {comments.map((comment: any) => (
          <div key={comment.id} className="glass p-6 rounded-2xl flex items-start justify-between group">
            <div className="flex gap-4">
              <img src={`https://ui-avatars.com/api/?name=${comment.userName}`} className="w-10 h-10 rounded-full" />
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h5 className="font-bold text-slate-300">{comment.userName}</h5>
                  <span className="text-[10px] text-slate-600 font-bold uppercase">{comment.createdAt.toDate().toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-slate-400">{comment.text}</p>
              </div>
            </div>
            <button onClick={() => handleDelete(comment.id)} className="p-2 text-slate-600 hover:text-red-400 transition-colors">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const AllowedEmailsManager = ({ allowedGmails, courses }: any) => {
  const [newEmail, setNewEmail] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');

  const handleAdd = async () => {
    if (!newEmail.trim()) return;
    try {
      await addDoc(collection(db, 'allowedGmails'), { 
        email: newEmail.trim(),
        courseId: selectedCourseId || null
      });
      setNewEmail('');
      setSelectedCourseId('');
      toast.success('Email added to whitelist');
    } catch (error) {
      try { handleFirestoreError(error, OperationType.CREATE, 'allowedGmails'); } catch (e) {}
      toast.error('Failed to add email');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'allowedGmails', id));
      toast.success('Email removed');
    } catch (error) {
      try { handleFirestoreError(error, OperationType.DELETE, `allowedGmails/${id}`); } catch (e) {}
      toast.error('Failed to remove email');
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-black tracking-tighter uppercase">Whitelisted <span className="neon-text">Emails</span></h2>
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <input 
          type="email" 
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="Enter email to allow..." 
          className="flex-grow bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
        />
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 text-slate-400"
        >
          <option value="">All Courses (VIP)</option>
          {courses.map((c: any) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
        <NeonButton onClick={handleAdd} variant="primary" size="lg">ADD EMAIL</NeonButton>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allowedGmails.map((item: any) => {
          const course = courses.find((c: any) => c.id === item.courseId);
          return (
            <div key={item.id} className="glass p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-slate-300 block">{item.email}</span>
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                  {course ? `Course: ${course.title}` : 'All Courses'}
                </span>
              </div>
              <button onClick={() => handleDelete(item.id)} className="text-slate-600 hover:text-red-400">
                <Trash2 size={18} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SettingsManager = ({ settings }: any) => {
  const [form, setForm] = useState({
    siteName: 'LEARN AI',
    logoUrl: '',
    heroTagline: 'Master Artificial Intelligence from Zero to Pro',
    primaryColor: '#00f2ff',
    announcementBanner: 'New Course: Generative AI with LLMs is now live!',
    facebook: '',
    twitter: '',
    linkedin: '',
    github: '',
    instagram: '',
    bkashNumber: '',
    nagadNumber: '',
    rocketNumber: '',
    adminEmail: 'rahat3008096081@gmail.com'
  });

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName || 'LEARN AI',
        logoUrl: settings.logoUrl || '',
        heroTagline: settings.heroTagline || 'Master Artificial Intelligence from Zero to Pro',
        primaryColor: settings.primaryColor || '#00f2ff',
        announcementBanner: settings.announcementBanner || '',
        facebook: settings.facebook || '',
        twitter: settings.twitter || '',
        linkedin: settings.linkedin || '',
        github: settings.github || '',
        instagram: settings.instagram || '',
        bkashNumber: settings.bkashNumber || '',
        nagadNumber: settings.nagadNumber || '',
        rocketNumber: settings.rocketNumber || '',
        adminEmail: settings.adminEmail || 'rahat3008096081@gmail.com'
      });
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), form);
      toast.success('Settings saved');
    } catch (error) {
      try { handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main'); } catch (e) {}
      toast.error('Failed to save settings');
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black tracking-tighter uppercase">Site <span className="neon-text">Settings</span></h2>
        <NeonButton onClick={handleSave} variant="primary" size="lg">
          <Save size={20} className="mr-2" /> SAVE CHANGES
        </NeonButton>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass p-8 rounded-[2.5rem] space-y-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
            <Settings size={16} /> General Config
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Site Name</label>
              <input 
                value={form.siteName}
                onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Primary Color</label>
              <input 
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="w-full h-12 bg-surface border border-white/10 rounded-xl px-2 py-1 cursor-pointer" 
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Logo URL</label>
            <div className="flex gap-2">
              <input 
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="e.g. https://example.com/logo.png"
                className="flex-grow bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
              {form.logoUrl && (
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 p-2 flex items-center justify-center">
                  <img src={form.logoUrl} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Super Admin Email</label>
            <input 
              type="email"
              value={form.adminEmail}
              onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
              className="w-full bg-red-400/10 border border-red-400/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-400/50 text-red-200" 
            />
            <p className="text-[10px] text-red-400/70 mt-1 uppercase font-bold tracking-widest">
              WARNING: Changing this will transfer admin rights to the new email upon their next login.
            </p>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Hero Tagline</label>
            <input 
              value={form.heroTagline}
              onChange={(e) => setForm({ ...form, heroTagline: e.target.value })}
              className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Announcement Banner</label>
            <textarea 
              value={form.announcementBanner}
              onChange={(e) => setForm({ ...form, announcementBanner: e.target.value })}
              className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 min-h-[100px]" 
            />
          </div>
        </div>

        <div className="glass p-8 rounded-[2.5rem] space-y-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-secondary mb-4 flex items-center gap-2">
            <Users size={16} /> Social Media Links
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Facebook</label>
              <input 
                value={form.facebook}
                onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                placeholder="https://facebook.com/..."
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Twitter / X</label>
              <input 
                value={form.twitter}
                onChange={(e) => setForm({ ...form, twitter: e.target.value })}
                placeholder="https://twitter.com/..."
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">LinkedIn</label>
              <input 
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                placeholder="https://linkedin.com/in/..."
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">GitHub</label>
              <input 
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Instagram</label>
              <input 
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                placeholder="https://instagram.com/..."
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
              />
            </div>
          </div>
        </div>

        <div className="glass p-8 rounded-[2.5rem] space-y-6 lg:col-span-2">
          <h3 className="text-sm font-black uppercase tracking-widest text-amber-400 mb-4 flex items-center gap-2">
            <CreditCard size={16} /> Payment Methods
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">bKash Number</label>
              <input 
                value={form.bkashNumber}
                onChange={(e) => setForm({ ...form, bkashNumber: e.target.value })}
                placeholder="01XXXXXXXXX"
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-400/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Nagad Number</label>
              <input 
                value={form.nagadNumber}
                onChange={(e) => setForm({ ...form, nagadNumber: e.target.value })}
                placeholder="01XXXXXXXXX"
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-400/50" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Rocket Number</label>
              <input 
                value={form.rocketNumber}
                onChange={(e) => setForm({ ...form, rocketNumber: e.target.value })}
                placeholder="01XXXXXXXXX"
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-400/50" 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
