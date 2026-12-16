import { Link } from 'react-router-dom';
import { Clock, ArrowRight, BookOpen } from 'lucide-react';

export default function CourseCard({ course }) {
  return (
    <div className="card group flex flex-col h-full p-6">
      {course.department_name && (
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-primary-light px-3 py-1.5 text-[11px] font-semibold text-primary border border-[#F5E0CC] mb-4">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          {course.department_name}
        </span>
      )}
      <h3 className="font-heading text-lg font-bold text-ink leading-snug group-hover:text-primary transition-colors">
        {course.name}
      </h3>
      <p className="mt-2 text-sm text-muted leading-relaxed line-clamp-3">
        {course.short_description || 'Practical, hands-on training designed to build real-world skills.'}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        {course.department_name && (
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={14} className="text-primary" /> {course.department_name}
          </span>
        )}
        {course.duration && (
          <span className="inline-flex items-center gap-1.5">
            <Clock size={14} className="text-primary" /> {course.duration}
          </span>
        )}
      </div>
      <div className="mt-6 pt-4 border-t border-line flex items-center justify-between gap-3">
        <Link
          to={`/course/${course.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-primary transition-colors"
        >
          View Details <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </Link>
        <Link to={`/enquiry?course=${encodeURIComponent(course.name || '')}`} className="btn-primary !px-4 !py-2.5 !text-xs">
          Enquire Now
        </Link>
      </div>
    </div>
  );
}