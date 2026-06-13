import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import CourseCard from '../components/CourseCard';
import { Search, Filter, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Courses = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const { profile, isAdmin } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'courses'), where('published', '==', true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const categories = ['All', 'AI', 'ML', 'DS', 'DEV'];
  const categoryLabels: Record<string, string> = {
    'All': 'All Categories', 'AI': 'Artificial Intelligence',
    'ML': 'Machine Learning', 'DS': 'Data Science', 'DEV': 'Development'
  };

  const filteredCourses = courses.filter(c =>
    (category === 'All' || c.category === category) &&
    (c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 mb-4">
            <Lock size={14} className="text-primary" />
            <span className="text-[10px] font-black text-primary uppercase tracking-widest">Premium Curriculum</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter uppercase leading-none">
            BROWSE <span className="neon-text">COURSES</span>
          </h1>
          <p className="text-slate-500 mt-4 font-medium max-w-md">
            Master Artificial Intelligence with our professional curriculum.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-xl py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-primary/50 transition-all"
            />
          </div>
          <div className="relative w-full sm:w-48">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-xl py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-primary/50 transition-all appearance-none cursor-pointer text-slate-300"
            >
              {categories.map(cat => <option key={cat} value={cat}>{categoryLabels[cat]}</option>)}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingOverlay text="Fetching Courses" />
      ) : (
        <div className="space-y-8">
          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCourses.map((course) => {
                // Course is locked if user is NOT admin AND (user is NOT logged in OR user is NOT verified OR user is NOT explicitly allowed this course)
                const isLocked = !isAdmin && (
                  !profile || 
                  !profile.verified || 
                  !profile.allowedCourses?.includes(course.id)
                );

                return (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    locked={isLocked} 
                  />
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-slate-500 font-bold text-xl">No courses found matching your criteria.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Courses;
