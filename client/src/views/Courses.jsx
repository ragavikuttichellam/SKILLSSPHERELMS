import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, GraduationCap, Layers3, Play, Search, Star } from 'lucide-react';
import { api } from '../services/api';

const topCategories = ['Web Development', 'AI & ML', 'Product Design', 'Career', 'Data Science'];

const sampleHighlights = [
  'Build real apps with React & Node',
  'On-demand videos with code walkthroughs',
  'Resume templates and interview playbooks',
  'Live coding assessments with feedback',
];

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

  const popularCourses = useMemo(
    () => courses.slice(0, 4),
    [courses]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ Learning marketplace</p>
        <h1 className="mt-1 text-3xl font-black text-white">Courses</h1>
        <p className="mt-1 text-sm text-slate-400">
          Discover career-ready video courses with real projects, mentor-led paths, and certification.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              {topCategories.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchParams({ search: tag })}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-2 transition hover:border-indigo-400/30 hover:bg-white/10 hover:text-white"
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-2 text-sm text-slate-400">
              {sampleHighlights.map((text) => (
                <div key={text} className="flex items-center gap-2">
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-400" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <p className="text-xs uppercase tracking-[0.24em] text-indigo-400">Featured preview</p>
            <div className="mt-4 rounded-3xl bg-[#111827] p-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Course spotlight</p>
                  <h2 className="mt-3 text-2xl font-black tracking-tight">AI Career Accelerator</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    A hands-on path for building AI apps, writing strong resumes, and preparing for interviews.
                  </p>
                </div>
                <div className="grid h-14 w-14 place-items-center rounded-3xl bg-white/10 text-indigo-300">
                  <Play size={24} />
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-400">
                <span className="rounded-full bg-white/5 px-3 py-2">18 hours</span>
                <span className="rounded-full bg-white/5 px-3 py-2">24 lessons</span>
                <span className="rounded-full bg-white/5 px-3 py-2">4.9 rating</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-indigo-400">Top tracked path</p>
          <h2 className="mt-3 text-2xl font-black text-white">SkillSphere essentials</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Find the best route for building career-ready skills with projects, interviews, and hiring support.
          </p>
          <div className="mt-5 space-y-4">
            {['Live coding arena', 'Resume reviews', 'Job applications', 'Certification badges'].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                <span className="grid h-9 w-9 place-items-center rounded-2xl bg-indigo-500/15 text-indigo-300">✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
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
                  >
                    {course.videoUrl && (
                      <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-black/60 px-3 py-2 text-xs text-white backdrop-blur-md">
                        <Play size={14} /> Preview
                      </div>
                    )}
                  </div>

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
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xl font-black text-white">
                          {course.price > 0 ? `₹${course.price}` : 'Free'}
                        </p>
                        <p className="text-xs text-slate-500">Price</p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-full border border-white/8 px-2.5 py-0.5 text-xs text-slate-500">
                          {course.category || 'General'}
                        </span>
                        <p className="mt-2 text-xs text-slate-500">{course.enrollments ? `${course.enrollments} enrolled` : 'Popular'}</p>
                      </div>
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