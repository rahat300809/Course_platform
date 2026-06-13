import React from 'react';
import { motion } from 'motion/react';
import { Star, Clock, Users, ArrowRight, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn, formatPrice } from '../lib/utils';

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    slug: string;
    thumbnail: string;
    instructor: string;
    price: number;
    salePrice?: number;
    category: string;
    description: string;
    lessonsCount?: number;
  };
  locked?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, locked }) => {
  const discount = course.salePrice ? Math.round(((course.price - course.salePrice) / course.price) * 100) : 0;

  const content = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={locked ? {} : { y: -4 }}
      className={cn(
        "bg-surface/40 border border-white/5 rounded-xl overflow-hidden group flex flex-col h-full transition-all duration-300",
        locked ? "opacity-75 cursor-not-allowed" : "hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5"
      )}
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video overflow-hidden">
        <img
          src={course.thumbnail}
          alt={course.title}
          className={cn(
            "w-full h-full object-cover transition-transform duration-700",
            !locked && "group-hover:scale-105"
          )}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors duration-300" />
        
        {discount > 0 && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-accent text-background text-[10px] font-black rounded-sm uppercase tracking-tighter">
            {discount}% OFF
          </div>
        )}
        
        <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[10px] font-bold text-white uppercase tracking-widest">
          {course.category}
        </div>

        {/* Lock Overlay or Play Overlay */}
        <div className={cn(
          "absolute inset-0 flex items-center justify-center transition-opacity duration-300 bg-black/40",
          locked ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}>
          {locked ? (
            <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-white/10 flex items-center justify-center text-slate-400">
              <Lock size={20} />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-background shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
              <PlayCircle size={24} fill="currentColor" />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className={cn(
          "text-lg font-bold mb-2 line-clamp-2 transition-colors leading-tight",
          locked ? "text-slate-400" : "text-white group-hover:text-primary"
        )}>
          {course.title}
        </h3>
        
        <p className="text-xs text-slate-500 mb-3 font-medium">
          {course.instructor}
        </p>

        <div className="flex items-center gap-1.5 mb-4 opacity-50">
          <div className="flex items-center gap-0.5 text-amber-500/50">
            <span className="text-sm font-bold mr-1">4.9</span>
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={12} fill={i < 4 ? "currentColor" : "none"} className={i < 4 ? "" : "text-slate-700"} />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
          <div className="flex items-center gap-1">
            <Users size={12} /> 1.2k
          </div>
          <div className="flex items-center gap-1">
            <Clock size={12} /> {course.lessonsCount || 12} Lessons
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn("text-xl font-black", locked ? "text-slate-500" : "text-white")}>
              {formatPrice(course.salePrice || course.price)}
            </span>
            {course.salePrice && (
              <span className="text-sm text-slate-700 line-through font-medium">
                {formatPrice(course.price)}
              </span>
            )}
          </div>
          {!locked && (
            <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 transition-transform">
              <ArrowRight size={18} />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  if (locked) return content;

  return (
    <Link to={`/courses/${course.slug || course.id}`}>
      {content}
    </Link>
  );
};


export default CourseCard;
