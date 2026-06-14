import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Clock, GraduationCap, Layers3, Star } from "lucide-react";
import { api } from "../services/api";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  useEffect(() => {
    let cancelled = false;

    const loadCourses = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get("/courses", {
          params: search ? { search } : {},
        });

        if (!cancelled) {
          console.log("COURSES API:", data);

          setCourses(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Course Load Error:", err);

        if (!cancelled) {
          setError(
            err?.response?.data?.message ||
              "Unable to load courses. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCourses();

    return () => {
      cancelled = true;
    };
  }, [search]);

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="glass-panel rounded-lg p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Learning Marketplace
        </p>

        <h1 className="mt-2 text-4xl font-black text-white">
          Courses That Build Real Careers
        </h1>

        <p className="mt-3 max-w-2xl text-slate-400">
          Learn industry-ready skills with real projects, live mentorship,
          certificates, and career guidance.
        </p>

        <label className="mt-5 flex max-w-xl items-center rounded-md border border-white/10 bg-white/10 px-3 py-3">
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={(e) =>
              setSearchParams(
                e.target.value
                  ? { search: e.target.value }
                  : {}
              )
            }
            className="w-full bg-transparent text-white outline-none"
          />
        </label>
      </div>

      {/* Loading */}
      {loading && (
        <StatusCard message="Loading courses from SkillSphere..." />
      )}

      {/* Error */}
      {!loading && error && (
        <StatusCard error message={error} />
      )}

      {/* Courses */}
      {!loading && !error && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">
              Available Courses
            </h2>

            <span className="text-slate-400">
              Total Courses: {courses.length}
            </span>
          </div>

          {courses.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {courses.map((course, index) => (
                <article
                  key={
                    course._id ||
                    course.slug ||
                    `${course.title}-${index}`
                  }
                  className="glass-panel lift-card overflow-hidden rounded-lg"
                >
                  {/* Thumbnail */}
                  <div
                    className="h-44 bg-cover bg-center"
                    style={{
                      backgroundImage: course.thumbnailUrl
                        ? `linear-gradient(rgba(15,23,42,0.2), rgba(15,23,42,0.6)), url(${course.thumbnailUrl})`
                        : "linear-gradient(135deg, rgba(124,58,237,0.65), rgba(37,99,235,0.45))",
                    }}
                  />

                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-blue-500/15 px-2 py-1 text-xs font-semibold text-blue-200">
                        {course.premium ? "Premium" : "Free"}
                      </span>

                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Layers3 size={14} />
                        {course.level || "Beginner"}
                      </span>
                    </div>

                    {/* Title */}
                    <h2 className="mt-4 text-2xl font-bold text-white">
                      {course.title}
                    </h2>

                    {/* Trainer */}
                    <p className="mt-2 text-sm text-blue-100">
                      {course.trainer?.name ||
                        course.instructor?.name ||
                        "SkillSphere Instructor"}
                    </p>

                    {/* Description */}
                    <p className="mt-3 min-h-[70px] text-sm leading-6 text-slate-400">
                      {course.description ||
                        "No description available."}
                    </p>

                    {/* Stats */}
                    <div className="mt-5 flex items-center justify-between text-sm text-slate-400">
                      <span className="flex items-center gap-2">
                        <Clock size={16} />
                        {course.lessons?.length || 0} Lessons
                      </span>

                      <span className="flex items-center gap-2">
                        <Star
                          size={16}
                          className="text-amber-300"
                        />
                        {typeof course.ratingAverage === "number"
                          ? course.ratingAverage.toFixed(1)
                          : "0.0"}
                        {" "}
                        ({course.ratingCount || 0})
                      </span>
                    </div>

                    {/* Price */}
                    <div className="mt-5 flex items-center justify-between">
                      <p className="text-lg font-bold text-white">
                        {course.price > 0
                          ? `₹${course.price}`
                          : "Free"}
                      </p>

                      <p className="text-sm text-slate-400">
                        {course.category || "General"}
                      </p>
                    </div>

                    {/* Buttons */}
                    <div className="mt-5 flex gap-2">
                      <Link
                        to={`/courses/${
                          course.slug || course._id
                        }`}
                        className="flex-1 rounded-md border border-white/10 px-4 py-2 text-center font-semibold text-white hover:bg-white/10"
                      >
                        Details
                      </Link>

                      <Link
                        to={`/courses/${
                          course.slug || course._id
                        }`}
                        className="flex-1 rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-2 text-center font-semibold text-white"
                      >
                        Enroll
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-lg p-5">
              <GraduationCap className="text-blue-300" />
              <p className="mt-3 text-slate-300">
                No courses found.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatusCard({ message, error = false }) {
  return (
    <div
      className={`glass-panel rounded-lg p-5 ${
        error ? "border border-red-500/30" : ""
      }`}
    >
      <p className={error ? "text-red-200" : "text-slate-300"}>
        {message}
      </p>
    </div>
  );
}