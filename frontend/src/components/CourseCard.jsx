import { Link } from 'react-router-dom';
import { Clock, ArrowRight, BookOpen } from 'lucide-react';
import { getImageUrl } from '../api';
const fallback =
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop';
export default function CourseCard({ course }) {
  const img = getImageUrl(course.image) || fallback;
  return (
    <Link to={`/course/${course.id}`} className="card group overflow-hidden flex flex-col h-full block">
      <div className="relative overflow-hidden aspect-[4/3] bg-[#F7F3EF]">
        <img
          src={img}
          alt={course.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          onError={(e) => { e.currentTarget.src = fallback; }}
        />
        {course.department_name && (
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm border border-white">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {course.department_name}
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-heading text-lg font-bold text-ink leading-snug group-hover:text-primary transition-colors">
          {course.name}
        </h3>
        <p className="mt-2 text-sm text-muted leading-relaxed line-clamp-2">
          {course.short_description || 'Practical, hands-on training designed to build real-world skills.'}
        </p>
        <div className="mt-4 flex items-center gap-4 text-xs text-muted">
          {course.duration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} className="text-primary" /> {course.duration}
            </span>
          )}
          {course.category && (
            <span className="inline-flex items-center gap-1.5">
              <BookOpen size={14} className="text-primary" /> {course.category === 'engineering' ? 'Engineering' : 'Arts & Science'}
            </span>
          )}
        </div>
        <div className="mt-5 pt-4 border-t border-line flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:text-primary-dark transition-colors">
            View Details <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}