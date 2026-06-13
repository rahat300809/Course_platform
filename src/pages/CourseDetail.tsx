import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, query, where, onSnapshot, doc, getDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Play, Lock, ChevronRight, ChevronDown, CheckCircle, MessageSquare, Send, Trash2, X, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatPrice } from '../lib/utils';
import { toast } from 'sonner';
import { LoadingOverlay } from '../components/LoadingOverlay';

const CourseDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, profile, login } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [hasPendingOrder, setHasPendingOrder] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'rocket' | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [siteSettings, setSiteSettings] = useState<any>(null);

  useEffect(() => {
    const unsubSettings = onSnapshot(doc(db, 'siteSettings', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        setSiteSettings(docSnap.data());
      }
    });
    return () => unsubSettings();
  }, []);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (!slug) return;

    setLoading(true);
    
    // 1. Fetch Course Data (Listener)
    const q = query(collection(db, 'courses'), where('slug', '==', slug));
    const unsubCourse = onSnapshot(q, async (snapshot) => {
      let courseData = null;
      if (!snapshot.empty) {
        courseData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
      } else {
        // Fallback: Try fetching by ID directly if slug didn't match
        try {
          const docRef = doc(db, 'courses', slug as string);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            courseData = { id: docSnap.id, ...docSnap.data() };
          }
        } catch (e) {
          console.error("Error fetching by ID:", e);
        }
      }

      if (courseData) {
        if (!courseData.published && profile?.role !== 'admin') {
          setCourse(null);
        } else {
          setCourse(courseData);
        }
      } else {
        setCourse(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Course fetch error:", error);
      setLoading(false);
    });

    return () => unsubCourse();
  }, [slug, profile?.role]);

  // 2. Fetch Related Data when course is loaded
  useEffect(() => {
    if (!course?.id) return;

    // Chapters
    const chaptersQ = query(collection(db, 'chapters'), where('courseId', '==', course.id));
    const unsubChapters = onSnapshot(chaptersQ, (chapSnap) => {
      setChapters(chapSnap.docs.map(d => ({ id: d.id, ...d.data() } as any)).sort((a, b) => a.order - b.order));
    });

    // Lessons
    const lessonsQ = profile?.role === 'admin' 
      ? query(collection(db, 'lessons'), where('courseId', '==', course.id))
      : query(collection(db, 'lessons'), where('courseId', '==', course.id), where('published', '==', true));
    
    const unsubLessons = onSnapshot(lessonsQ, (lessSnap) => {
      const lessonsData = lessSnap.docs.map(d => ({ id: d.id, ...d.data() } as any)).sort((a, b) => a.order - b.order);
      setLessons(lessonsData);
      
      // If no active lesson, or active lesson is no longer in the list (e.g., unpublished), set to first available
      if (lessonsData.length > 0) {
        setActiveLesson((prev: any) => {
          if (!prev || !lessonsData.find(l => l.id === prev.id)) {
            return lessonsData[0];
          }
          return prev;
        });
      } else {
        setActiveLesson(null);
      }
    });

    // Comments
    const commentsQ = query(collection(db, 'comments'), where('courseId', '==', course.id));
    const unsubComments = onSnapshot(commentsQ, (commSnap) => {
      setComments(commSnap.docs.map(d => ({ id: d.id, ...d.data() } as any)).sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis()));
    });

    return () => {
      unsubChapters();
      unsubLessons();
      unsubComments();
    };
  }, [course?.id, profile?.role]);

  // 3. Check Enrollment
  useEffect(() => {
    if (!course?.id || !user) {
      if (profile?.role === 'admin') setIsEnrolled(true);
      else setIsEnrolled(false);
      return;
    }

    if (profile?.role === 'admin') {
      setIsEnrolled(true);
      return;
    }

    // Check allowedGmails as the single source of truth for enrollment
    const allowedQ = query(collection(db, 'allowedGmails'), where('email', '==', user.email));
    const unsubAllowed = onSnapshot(allowedQ, (allowedSnap) => {
      if (!allowedSnap.empty) {
        const isAllowed = allowedSnap.docs.some(doc => {
          const data = doc.data();
          return !data.courseId || data.courseId === course.id;
        });
        setIsEnrolled(isAllowed);
      } else {
        setIsEnrolled(false);
      }
    });

    // Check for pending orders
    const ordersQ = query(collection(db, 'orders'), where('userId', '==', user.uid), where('courseId', '==', course.id), where('status', '==', 'pending'));
    const unsubOrders = onSnapshot(ordersQ, (orderSnap) => {
      setHasPendingOrder(!orderSnap.empty);
    });

    return () => {
      unsubAllowed();
      unsubOrders();
    };
  }, [course?.id, user, profile?.role]);

  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('drive.google.com')) {
      const fileId = url.split('/d/')[1]?.split('/')[0];
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return url;
  };

  const handleEnroll = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowPaymentModal(true);
  };

  const submitPayment = async () => {
    if (!paymentMethod) return toast.error('Please select a payment method');
    if (!phoneNumber.trim()) return toast.error('Please enter your phone number');
    if (!transactionId.trim()) return toast.error('Please enter the transaction ID');
    
    setIsSubmittingPayment(true);
    try {
      await addDoc(collection(db, 'orders'), {
        courseId: course.id,
        courseTitle: course.title,
        userId: user?.uid,
        userEmail: user?.email,
        userName: user?.displayName || user?.email,
        paymentMethod,
        phoneNumber,
        transactionId,
        amount: course.salePrice || course.price,
        status: 'pending',
        createdAt: Timestamp.now(),
      });
      toast.success('Enrollment request submitted! Waiting for admin approval.');
      setShowPaymentModal(false);
      setPaymentMethod(null);
      setPhoneNumber('');
      setTransactionId('');
    } catch (error) {
      console.error('Payment submission error:', error);
      toast.error('Failed to submit enrollment request');
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const submitComment = async () => {
    if (!newComment.trim() || !user) return;
    try {
      await addDoc(collection(db, 'comments'), {
        courseId: course.id,
        userId: user.uid,
        userName: user.displayName,
        text: newComment,
        createdAt: Timestamp.now(),
      });
      setNewComment('');
      toast.success('Comment added!');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  if (loading) return <LoadingOverlay text="Loading Course" fullScreen />;
  if (!course) return <div className="min-h-screen pt-32 text-center text-slate-500 font-bold text-xl">Course not found.</div>;

  return (
    <div className="pt-20 min-h-screen bg-background">
      <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row h-full">
        
        {/* Sidebar Curriculum */}
        <aside className="w-full lg:w-[400px] border-r border-white/5 bg-surface/20 h-full lg:h-[calc(100vh-80px)] overflow-y-auto order-2 lg:order-1">
          <div className="p-6 border-b border-white/5">
            <h2 className="text-xl font-black tracking-tighter uppercase mb-2">Course <span className="neon-text">Curriculum</span></h2>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
              <span>{lessons.length} Lessons</span>
              <span>•</span>
              <span>24h Total</span>
            </div>
          </div>
          
          <div className="p-4 space-y-4">
            {chapters.map((chapter) => (
              <div key={chapter.id} className="space-y-2">
                <div className="flex items-center justify-between px-4 py-3 glass rounded-xl border-white/5">
                  <span className="text-sm font-bold text-slate-300">{chapter.title}</span>
                  <ChevronDown size={16} className="text-slate-500" />
                </div>
                <div className="space-y-1 pl-2">
                  {lessons.filter(l => l.chapterId === chapter.id).map((lesson) => (
                    <button
                      key={lesson.id}
                      disabled={!isEnrolled && !lesson.isFree}
                      onClick={() => setActiveLesson(lesson)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left group",
                        activeLesson?.id === lesson.id ? "bg-primary/10 border border-primary/30" : "hover:bg-white/5",
                        (!isEnrolled && !lesson.isFree) ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                        activeLesson?.id === lesson.id ? "bg-primary text-background" : "bg-white/5 text-slate-500 group-hover:text-primary"
                      )}>
                        {(!isEnrolled && !lesson.isFree) ? <Lock size={14} /> : <Play size={14} fill="currentColor" />}
                      </div>
                      <div className="flex-grow">
                        <p className={cn(
                          "text-xs font-bold transition-colors",
                          activeLesson?.id === lesson.id ? "text-primary" : "text-slate-400"
                        )}>
                          {lesson.title}
                        </p>
                        {lesson.isFree && !isEnrolled && (
                          <span className="text-[10px] font-black text-accent uppercase tracking-widest">Free Preview</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-grow p-6 lg:p-10 order-1 lg:order-2">
          {/* Video Player */}
          <div className="aspect-video glass rounded-[2rem] overflow-hidden mb-8 relative group">
            {isEnrolled || activeLesson?.isFree ? (
              activeLesson?.videoUrl?.includes('drive.google.com') ? (
                <iframe
                  src={getEmbedUrl(activeLesson.videoUrl)}
                  className="w-full h-full border-none"
                  allow="autoplay"
                  allowFullScreen
                />
              ) : (
                <video
                  key={activeLesson?.videoUrl}
                  src={activeLesson?.videoUrl}
                  controls
                  className="w-full h-full object-cover"
                  poster={course.thumbnail}
                />
              )
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md z-10 p-6 text-center">
                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 neon-border">
                  <Lock size={40} className="text-primary" />
                </div>
                <h3 className="text-3xl font-black mb-4 uppercase tracking-tighter">Course Locked</h3>
                <p className="text-slate-400 mb-8 max-w-md">Enroll in this course to unlock all lessons and start your AI journey today.</p>
                <button
                  onClick={handleEnroll}
                  disabled={hasPendingOrder}
                  className={cn(
                    "px-10 py-4 font-black rounded-full transition-all active:scale-95",
                    hasPendingOrder 
                      ? "bg-amber-500 text-background opacity-80 cursor-not-allowed" 
                      : "bg-primary text-background hover:shadow-[0_0_30px_rgba(0,242,255,0.8)]"
                  )}
                >
                  {hasPendingOrder ? "PENDING APPROVAL" : `ENROLL NOW - ${formatPrice(course.salePrice || course.price)}`}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-12">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-black tracking-tighter mb-4 uppercase leading-none">
                {activeLesson?.title || course.title}
              </h1>
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <img src={`https://ui-avatars.com/api/?name=${course.instructor}`} className="w-6 h-6 rounded-full" />
                  <span className="text-sm font-bold text-slate-400">{course.instructor}</span>
                </div>
                <span className="text-slate-700">|</span>
                <span className="text-sm font-bold text-primary uppercase tracking-widest">{course.category}</span>
              </div>
              <p className="text-slate-400 font-medium leading-relaxed">
                {activeLesson?.description || course.description}
              </p>
            </div>
            
            {!isEnrolled && (
              <div className="glass p-8 rounded-3xl w-full md:w-80 border-primary/20">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Enrollment</h4>
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-3xl font-black text-primary">{formatPrice(course.salePrice || course.price)}</span>
                  {course.salePrice && <span className="text-sm text-slate-600 line-through font-bold">{formatPrice(course.price)}</span>}
                </div>
                <button
                  onClick={handleEnroll}
                  disabled={hasPendingOrder}
                  className={cn(
                    "w-full py-4 font-black rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2",
                    hasPendingOrder 
                      ? "bg-amber-500 text-background opacity-80 cursor-not-allowed" 
                      : "bg-primary text-background hover:shadow-[0_0_20px_rgba(0,242,255,0.6)]"
                  )}
                >
                  {hasPendingOrder ? "PENDING APPROVAL" : (
                    <>ENROLL NOW <ChevronRight size={18} /></>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Comments Section */}
          <section className="border-t border-white/5 pt-12">
            <div className="flex items-center gap-3 mb-8">
              <MessageSquare size={24} className="text-primary" />
              <h3 className="text-2xl font-black tracking-tighter uppercase">Discussion <span className="text-slate-500">({comments.length})</span></h3>
            </div>

            {user ? (
              <div className="flex gap-4 mb-12">
                <img src={user.photoURL || ''} className="w-10 h-10 rounded-full border border-primary/30" />
                <div className="flex-grow relative">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Ask a question or share your thoughts..."
                    className="w-full bg-surface border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-primary/50 transition-all min-h-[100px] resize-none"
                  />
                  <button
                    onClick={submitComment}
                    className="absolute bottom-4 right-4 p-2 bg-primary text-background rounded-lg hover:bg-primary/80 transition-colors"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass p-8 rounded-2xl text-center mb-12">
                <p className="text-slate-400 font-bold mb-4">You must be logged in to join the discussion.</p>
                <button onClick={() => navigate('/login')} className="px-8 py-2 bg-primary text-background font-black rounded-full">LOGIN</button>
              </div>
            )}

            <div className="space-y-6">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-4 group">
                  <img src={`https://ui-avatars.com/api/?name=${comment.userName}`} className="w-10 h-10 rounded-full" />
                  <div className="flex-grow">
                    <div className="flex items-center justify-between mb-1">
                      <h5 className="text-sm font-bold text-slate-300">{comment.userName}</h5>
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                        {comment.createdAt.toDate().toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPaymentModal(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass p-8 rounded-[2.5rem] border-primary/20"
            >
              <button onClick={() => setShowPaymentModal(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white">
                <X />
              </button>
              
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 neon-border">
                  <CreditCard size={32} className="text-primary" />
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tighter">Secure Checkout</h3>
                <p className="text-slate-400 text-sm font-medium">Complete your payment to unlock the course.</p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                  <span className="text-sm font-bold text-slate-400">Total Amount</span>
                  <span className="text-xl font-black text-primary">{formatPrice(course.salePrice || course.price)}</span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <button 
                    onClick={() => setPaymentMethod('bkash')}
                    className={cn("p-4 glass rounded-2xl flex flex-col items-center gap-2 group transition-all", paymentMethod === 'bkash' ? "border-pink-500 bg-pink-500/10" : "border-primary/30 hover:bg-primary/10")}
                  >
                    <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center font-black text-white">b</div>
                    <span className="text-xs font-bold uppercase tracking-widest">bKash</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('nagad')}
                    className={cn("p-4 glass rounded-2xl flex flex-col items-center gap-2 group transition-all", paymentMethod === 'nagad' ? "border-orange-500 bg-orange-500/10" : "border-primary/30 hover:bg-primary/10")}
                  >
                    <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center font-black text-white">n</div>
                    <span className="text-xs font-bold uppercase tracking-widest">Nagad</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('rocket')}
                    className={cn("p-4 glass rounded-2xl flex flex-col items-center gap-2 group transition-all", paymentMethod === 'rocket' ? "border-purple-500 bg-purple-500/10" : "border-primary/30 hover:bg-primary/10")}
                  >
                    <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center font-black text-white">r</div>
                    <span className="text-xs font-bold uppercase tracking-widest">Rocket</span>
                  </button>
                </div>

                {paymentMethod && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center space-y-2">
                    <p className="text-sm text-slate-400">Please send <span className="text-white font-bold">{formatPrice(course.salePrice || course.price)}</span> to the following {paymentMethod} number:</p>
                    <p className="text-2xl font-black text-primary tracking-widest">
                      {paymentMethod === 'bkash' ? (siteSettings?.bkashNumber || 'Not configured') : 
                       paymentMethod === 'nagad' ? (siteSettings?.nagadNumber || 'Not configured') : 
                       (siteSettings?.rocketNumber || 'Not configured')}
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Phone Number</label>
                    <input 
                      type="text" 
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="01XXXXXXXXX" 
                      className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Transaction ID</label>
                    <input 
                      type="text" 
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="TRX12345678" 
                      className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" 
                    />
                  </div>
                </div>

                <button
                  onClick={submitPayment}
                  disabled={isSubmittingPayment}
                  className="w-full py-4 bg-primary text-background font-black rounded-xl hover:shadow-[0_0_20px_rgba(0,242,255,0.6)] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmittingPayment ? 'SUBMITTING...' : 'CONFIRM PAYMENT'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CourseDetail;
