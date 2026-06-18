import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, GraduationCap, Layers3, Search, Star } from 'lucide-react';
import { api } from '../services/api';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  useEffect(() => {
    let cancelled = false;
    async function loadCourses() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/courses', {
          params: search ? { search } : {},
        });
        if (!cancelled) setCourses(Array.isArray(data) ? data : data?.data || []);
      } catch (err) {
        if (!cancelled)
          setError(err?.response?.data?.message || 'Unable to load courses.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCourses();
    return () => { cancelled = true; };
  }, [search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ Learning marketplace</p>
        <h1 className="mt-1 text-3xl font-black text-white">Courses</h1>
        <p className="mt-1 text-sm text-slate-400">
          Learn industry-ready skills with real projects, certificates, and career guidance.
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search courses..."
          value={search}
          onChange={(e) =>
            setSearchParams(e.target.value ? { search: e.target.value } : {})
          }
          className="w-full rounded-xl border border-white/10 bg-[#18181b] py-2.5 pl-9 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
        />
      </div>

      {/* Loading */}
      {loading && (
        <p className="text-slate-500">Loading courses...</p>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/8 p-5 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Results */}
      {!loading && !error && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-white">
              {search ? `Results for "${search}"` : 'All courses'}
            </h2>
            <span className="text-sm text-slate-500">{courses.length} course{courses.length !== 1 ? 's' : ''}</span>
          </div>

          {courses.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {courses.map((course, index) => (
                <article
                  key={course._id || course.slug || `${course.title}-${index}`}
                  className="overflow-hidden rounded-xl border border-white/8 bg-[#18181b] transition hover:border-violet-500/30"
                >
                  {/* Thumbnail */}
                  <div
                    className="h-44 bg-cover bg-center"
                    style={{
                      backgroundImage: course.thumbnailUrl
                        ? `linear-gradient(rgba(15,23,42,0.2), rgba(15,23,42,0.65)), url(${course.thumbnailUrl})`
                        : 'linear-gradient(135deg, rgba(124,58,237,0.5), rgba(37,99,235,0.4))',
                    }}
                  />

                  <div className="p-5">
                    {/* Badges */}
                    <div className="flex items-center justify-between">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        course.premium
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                      }`}>
                        {course.premium ? 'Premium' : 'Free'}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Layers3 size={13} />
                        {course.level || 'Beginner'}
                      </span>
                    </div>

                    {/* Title */}
                    <h2 className="mt-3 text-lg font-bold text-white leading-snug">
                      {course.title}
                    </h2>

                    {/* Instructor */}
                    <p className="mt-1 text-xs text-violet-400">
                      {course.trainer?.name || course.instructor?.name || 'SkillSphere Instructor'}
                    </p>

                    {/* Description */}
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
                      {course.description || 'No description available.'}
                    </p>

                    {/* Stats */}
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} />
                        {course.lessons?.length || 0} lesson{course.lessons?.length !== 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Star size={13} className="text-amber-400" />
                        {typeof course.ratingAverage === 'number'
                          ? course.ratingAverage.toFixed(1)
                          : '0.0'}{' '}
                        ({course.ratingCount || 0})
                      </span>
                    </div>

                    {/* Price + category */}
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-xl font-black text-white">
                        {course.price > 0 ? `₹${course.price}` : 'Free'}
                      </p>
                      <span className="rounded-full border border-white/8 px-2.5 py-0.5 text-xs text-slate-500">
                        {course.category || 'General'}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/courses/${course.slug || course._id}`}
                        className="flex-1 rounded-lg border border-white/10 py-2 text-center text-sm font-semibold text-slate-300 hover:bg-white/6 transition"
                      >
                        Details
                      </Link>
                      <Link
                        to={`/courses/${course.slug || course._id}`}
                        className="flex-1 rounded-lg bg-violet-600 py-2 text-center text-sm font-semibold text-white hover:bg-violet-500 transition"
                      >
                        Enroll
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/8 bg-[#18181b] py-20 text-center">
              <GraduationCap size={40} className="text-slate-600" />
              <p className="mt-3 font-semibold text-slate-400">No courses found</p>
              {search && (
                <button
                  onClick={() => setSearchParams({})}
                  className="mt-3 text-sm text-violet-400 hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}