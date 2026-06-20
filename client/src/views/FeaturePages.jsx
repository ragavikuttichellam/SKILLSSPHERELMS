
import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Bot,
  BrainCircuit,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  Gauge,
  PlayCircle,
  Search,
  UploadCloud,
} from "lucide-react";
import { api } from "../services/api";
import ReactMarkdown from "react-markdown";

// ─── Course Details ───────────────────────────────────────────────────────────

export function CourseDetails() {
  const { slug } = useParams();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [course, setCourse] = useState(null);
  const [learning, setLearning] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [review, setReview] = useState({ rating: 5, headline: "", comment: "" });
  const [actionState, setActionState] = useState({ loading: false, message: "", error: "" });

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");
      try {
        const [{ data: courseData }, learningResponse] = await Promise.all([
          api.get(`/courses/${slug}`),
          isAuthenticated
            ? api.get("/users/me/learning")
            : Promise.resolve({ data: [] }),
        ]);
        if (!cancelled) {
          setCourse(courseData);
          setLearning(learningResponse.data);
        }
      } catch (loadError) {
        if (!cancelled)
          setError(extractErrorMessage(loadError, "Unable to load course details"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => { cancelled = true; };
  }, [slug, isAuthenticated]);

  const enrollment = learning.find((item) => item.course?.slug === slug);
  const firstLessonId = course?.lessons?.[0]?._id;

  const enroll = async () => {
    if (!course?._id) return;
    setActionState({ loading: true, message: "", error: "" });
    try {
      await api.post(`/courses/${course._id}/enroll`);
      const { data } = await api.get("/users/me/learning");
      setLearning(data);
      setActionState({
        loading: false,
        message: "Enrollment successful. Your learning workspace is ready.",
        error: "",
      });
    } catch (actionError) {
      setActionState({
        loading: false,
        message: "",
        error: extractErrorMessage(actionError, "Unable to enroll right now"),
      });
    }
  };

  const submitReview = async () => {
    setActionState({ loading: true, message: "", error: "" });
    try {
      const { data } = await api.post(`/courses/${course._id}/reviews`, review);
      setCourse(data);
      setReview({ rating: 5, headline: "", comment: "" });
      setActionState({ loading: false, message: "Review published successfully.", error: "" });
    } catch (actionError) {
      setActionState({
        loading: false,
        message: "",
        error: extractErrorMessage(actionError, "Unable to publish review"),
      });
    }
  };

  if (loading) return <Panel title="Course details" message="Loading course details..." />;
  if (error)   return <Panel title="Course details" message={error} error />;
  if (!course) return <Panel title="Course details" message="Course not found." error />;

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-lg border border-white/10 bg-slate-950/70">
        <div
          className="h-64 bg-cover bg-center"
          style={{
            backgroundImage: course.thumbnailUrl
              ? `linear-gradient(rgba(2,6,23,0.35), rgba(2,6,23,0.85)), url(${course.thumbnailUrl})`
              : "linear-gradient(135deg, rgba(124,58,237,0.65), rgba(37,99,235,0.45))",
          }}
        />
        <div className="space-y-4 p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
            Course details
          </p>
          <h1 className="text-4xl font-black text-white">{course.title}</h1>
          <p className="max-w-3xl text-slate-300">{course.description}</p>
          <div className="flex flex-wrap gap-3 text-sm text-slate-300">
            <span>Instructor: {course.trainer?.name || "SkillSphere Instructor"}</span>
            <span>Level: {course.level}</span>
            <span>Price: {course.price > 0 ? `INR ${course.price}` : "Free"}</span>
            <span>Rating: {Number(course.ratingAverage || 0).toFixed(1)} / 5</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {enrollment ? (
              <Link
                to={`/learn/${course._id}/${enrollment.lastLessonId || firstLessonId || ""}`}
                className="rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-5 py-3 font-semibold text-white"
              >
                Continue Learning
              </Link>
            ) : (
              <button
                className="rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-5 py-3 font-semibold text-white disabled:opacity-60"
                disabled={actionState.loading}
                onClick={enroll}
                type="button"
              >
                {actionState.loading ? "Enrolling..." : "Enroll Now"}
              </button>
            )}
            {firstLessonId && (
              <Link
                to={`/learn/${course._id}/${firstLessonId}`}
                className="rounded-md border border-white/10 px-5 py-3 font-semibold text-white"
              >
                Preview Learning Flow
              </Link>
            )}
          </div>
          {actionState.message && <InlineMessage message={actionState.message} />}
          {actionState.error   && <InlineMessage message={actionState.error} error />}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        {/* Curriculum */}
        <div className="glass-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white">Curriculum</h2>
          <div className="mt-5 space-y-3">
            {course?.lessons?.length > 0 ? (
              course.lessons.map((lesson, index) => (
                <div
                  key={lesson._id || lesson.id || index}
                  className="rounded-md border border-white/10 bg-white/6 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-200">Lesson {index + 1}</p>
                      <h3 className="font-semibold text-white">
                        {lesson.title || "Untitled Lesson"}
                      </h3>
                      <p className="mt-2 text-sm text-slate-400">
                        {lesson.summary || lesson.description || "No summary available"}
                      </p>
                    </div>
                    <p className="text-sm text-slate-400">{lesson.durationMinutes || 0} min</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400">No lessons available for this course.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Reviews */}
          <div className="glass-panel rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white">Reviews & Ratings</h2>
            <p className="mt-2 text-sm text-slate-400">
              {course.ratingCount || 0} ratings — Average{" "}
              {Number(course.ratingAverage || 0).toFixed(1)}
            </p>
            <div className="mt-5 space-y-3">
              {(course.reviews || []).length ? (
                course.reviews.map((rev, index) => (
                  <div
                    key={rev._id || rev.id || index}
                    className="rounded-md border border-white/10 bg-white/6 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-white">{rev.user?.name || "Learner"}</p>
                      <p className="text-sm text-amber-200">{rev.rating}/5</p>
                    </div>
                    <p className="mt-2 text-sm text-slate-300">
                      {rev.headline || rev.comment}
                    </p>
                    {rev.comment && rev.headline && (
                      <p className="mt-2 text-sm text-slate-400">{rev.comment}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-slate-400">
                  No reviews have been published for this course yet.
                </p>
              )}
            </div>

            {enrollment && (
              <div className="mt-5 space-y-3 rounded-md border border-white/10 bg-white/6 p-4">
                <input
                  className="w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
                  onChange={(e) => setReview((r) => ({ ...r, headline: e.target.value }))}
                  placeholder="Review headline"
                  value={review.headline}
                />
                <select
                  className="w-full rounded-md border border-white/10 bg-slate-950 p-3 text-white outline-none"
                  onChange={(e) => setReview((r) => ({ ...r, rating: Number(e.target.value) }))}
                  value={review.rating}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} stars</option>
                  ))}
                </select>
                <textarea
                  className="min-h-24 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
                  onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))}
                  placeholder="Share what helped you learn"
                  value={review.comment}
                />
                <button
                  className="rounded-md border border-white/10 px-4 py-3 font-semibold text-white disabled:opacity-60"
                  disabled={actionState.loading}
                  onClick={submitReview}
                  type="button"
                >
                  Publish Review
                </button>
              </div>
            )}
          </div>

          {/* Instructor */}
          <div className="glass-panel rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white">Instructor</h2>
            <p className="mt-3 text-slate-300">
              {course.trainer?.name || "SkillSphere Instructor"}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Instructor profile is linked from the MongoDB user document.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Video Learning ───────────────────────────────────────────────────────────

export function VideoLearning() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const lessons = useMemo(
    () => [...(data?.course?.lessons || [])].sort((a, b) => (a.order || 0) - (b.order || 0)),
    [data],
  );

  const activeLesson =
    lessons.find((l) => l._id === lessonId) || data?.activeLesson || lessons[0];

  useEffect(() => {
    let cancelled = false;
    async function loadLearning() {
      setLoading(true);
      setError("");
      try {
        const { data: response } = await api.get(`/courses/${courseId}/learning`);
        if (!cancelled) setData(response);
      } catch (loadError) {
        if (!cancelled)
          setError(extractErrorMessage(loadError, "Unable to load learning player"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadLearning();
    return () => { cancelled = true; };
  }, [courseId]);

  const markCompleted = async (selectedLessonId) => {
    setSaving(true);
    try {
      const { data: enrollment } = await api.patch(`/courses/${courseId}/progress`, {
        lessonId: selectedLessonId,
        completed: true,
      });
      setData((current) => (current ? { ...current, enrollment } : current));
    } catch (saveError) {
      setError(extractErrorMessage(saveError, "Unable to save progress"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Panel title="Learning player" message="Loading video lessons..." />;
  if (error && !data) return <Panel title="Learning player" message={error} error />;
  if (!data || !activeLesson)
    return <Panel title="Learning player" message="No lessons are available for this course yet." error />;

  const completedSet = new Set((data.enrollment?.completedLessons || []).map(String));

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
      <div className="space-y-5">
        <div className="glass-panel aspect-video rounded-lg p-5">
          {activeLesson.videoUrl ? (
            <video className="h-full w-full rounded-lg" controls src={activeLesson.videoUrl} />
          ) : (
            <div className="grid h-full place-items-center rounded-lg bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.24),rgba(0,0,0,0.55))] text-center">
              <div>
                <PlayCircle className="mx-auto text-blue-200" size={72} />
                <p className="mt-4 text-slate-300">This lesson has no attached video URL yet.</p>
              </div>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-lg p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
            Video learning
          </p>
          <h1 className="mt-2 text-3xl font-black text-white">{activeLesson.title}</h1>
          <p className="mt-3 text-slate-400">
            {activeLesson.summary || "Progress and completion are tracked in MongoDB for this lesson."}
          </p>
          <div className="mt-5 h-2 rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-400"
              style={{ width: `${data.enrollment?.progressPercent || 0}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-400">
            {data.enrollment?.progressPercent || 0}% complete
          </p>
          <button
            className="mt-5 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-5 py-3 font-semibold text-white disabled:opacity-60"
            disabled={saving}
            onClick={() => markCompleted(activeLesson._id)}
            type="button"
          >
            {saving
              ? "Saving..."
              : completedSet.has(activeLesson._id)
                ? "Completed"
                : "Mark Lesson Complete"}
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-lg p-6">
        <h2 className="text-xl font-bold text-white">Course Curriculum</h2>
        <div className="mt-5 space-y-3">
          {lessons.map((lesson, index) => (
            <button
              key={lesson._id}
              className={`w-full rounded-md border p-4 text-left ${
                lesson._id === activeLesson._id
                  ? "border-blue-400/50 bg-blue-500/10"
                  : "border-white/10 bg-white/6"
              }`}
              onClick={() => navigate(`/learn/${courseId}/${lesson._id}`)}
              type="button"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-blue-200">Lesson {index + 1}</p>
                  <h3 className="font-semibold text-white">{lesson.title}</h3>
                </div>
                {completedSet.has(lesson._id) && (
                  <CheckCircle2 className="text-emerald-300" size={18} />
                )}
              </div>
              <p className="mt-2 text-sm text-slate-400">{lesson.durationMinutes || 0} min</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── AI Assistant ─────────────────────────────────────────────────────────────

export function AiAssistant() {
  const [prompt, setPrompt] = useState("");
  const [chatId, setChatId] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [interviewRole, setInterviewRole] = useState("MERN Stack Developer");
  const [roadmapGoal, setRoadmapGoal] = useState("Full stack engineer");
  const [messages, setMessages] = useState([]);
  const [state, setState] = useState({
    loading: false,
    error: "",
    resume: "",
    interview: "",
    roadmap: "",
  });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function loadChats() {
      try {
        const { data } = await api.get("/ai/chats");
        const latest = data[0];
        if (!cancelled && latest) {
          setChatId(latest._id);
          setMessages(
            latest.messages.map((m) => ({
              role: m.role === "assistant" ? "ai" : m.role,
              text: m.content,
              time: new Date(m.createdAt).toLocaleTimeString(),
            })),
          );
        }
      } catch {
        if (!cancelled) setMessages([]);
      }
    }
    loadChats();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const run = async (mode) => {
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      if (mode === "chat") {
        const userPrompt = prompt;
        const { data } = await api.post("/ai/chat", { message: userPrompt, chatId });
        setChatId(data.chatId);
        setMessages((prev) => [
          ...prev,
          { role: "user", text: userPrompt, time: new Date().toLocaleTimeString() },
          { role: "ai",   text: data.answer, time: new Date().toLocaleTimeString() },
        ]);
        setPrompt("");
        setState((s) => ({ ...s, loading: false }));
        return;
      }
      if (mode === "resume") {
        const { data } = await api.post("/ai/resume/analyze", { resumeText });
        const scoreLabel = data.score != null ? `\n\nATS Score: ${data.score}/100` : "";
        setState((s) => ({ ...s, loading: false, resume: `${data.analysis}${scoreLabel}` }));
        return;
      }
      if (mode === "interview") {
        const { data } = await api.post("/ai/interview/questions", {
          role: interviewRole,
          skills: resumeText,
        });
        setState((s) => ({ ...s, loading: false, interview: data.questions }));
        return;
      }
      const { data } = await api.post("/ai/career-roadmap", {
        goal: roadmapGoal,
        resumeText,
        chatHistory: messages.slice(-8),
      });
      setState((s) => ({ ...s, loading: false, roadmap: data.roadmap }));
    } catch (runError) {
      setState((s) => ({
        ...s,
        loading: false,
        error: extractErrorMessage(runError, "AI request failed"),
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Assistant</p>
        <h1 className="mt-2 text-4xl font-black text-white">AI Career Intelligence</h1>
        <p className="mt-3 max-w-2xl text-slate-400">
          Chat, doubt solving, resume analysis, career suggestions, and interview question
          generation — all powered by the backend AI routes.
        </p>
      </div>

      {state.error && <InlineMessage message={state.error} error />}

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Chat */}
        <ToolCard icon={Bot} title="AI Chat Assistant">
          <textarea
            className="min-h-32 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none placeholder:text-slate-600"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); run("chat"); }
            }}
            placeholder="Ask about debugging, learning, or career decisions"
          />
          <div className="mt-4 flex gap-2">
            <button
              className="rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.loading}
              onClick={() => run("chat")}
              type="button"
            >
              {state.loading ? "Thinking..." : "Ask AI"}
            </button>
            <button
              className="rounded-md border border-white/10 px-4 py-3 text-white"
              onClick={() => setMessages([])}
              type="button"
            >
              Clear
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {["What is React?", "Java roadmap", "MERN interview questions"].map((q) => (
              <button
                key={q}
                className="rounded-md border border-white/10 px-3 py-2 text-sm text-slate-300"
                onClick={() => setPrompt(q)}
                type="button"
              >
                {q}
              </button>
            ))}
          </div>
          {state.loading && (
            <p className="mt-4 animate-pulse text-sm text-blue-300">AI is thinking...</p>
          )}
          <div className="mt-4 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-lg p-4 ${
                  msg.role === "user" ? "ml-auto bg-blue-500/20" : "mr-auto bg-white/5"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <strong className="text-sm text-white">
                    {msg.role === "user" ? "You" : "AI"}
                  </strong>
                  <span className="text-xs text-slate-500">{msg.time}</span>
                </div>
                <div className="prose prose-invert max-w-none text-sm">
                  {msg.role === "ai"
                    ? <ReactMarkdown>{msg.text}</ReactMarkdown>
                    : msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ToolCard>

        {/* Resume Analysis */}
        <ToolCard icon={FileText} title="Resume Analysis">
          <textarea
            className="min-h-32 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none placeholder:text-slate-600"
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste resume text for ATS and skill analysis"
            value={resumeText}
          />
          <button
            className="mt-4 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
            disabled={state.loading}
            onClick={() => run("resume")}
            type="button"
          >
            Analyze Resume
          </button>
          <OutputBox icon={Gauge} text={state.resume} />
        </ToolCard>

        {/* Interview Questions */}
        <ToolCard icon={BrainCircuit} title="Interview Questions">
          <label className="mb-1 block text-xs text-slate-400">Target role</label>
          <input
            className="w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
            onChange={(e) => setInterviewRole(e.target.value)}
            value={interviewRole}
          />
          <button
            className="mt-4 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
            disabled={state.loading}
            onClick={() => run("interview")}
            type="button"
          >
            Generate Questions
          </button>
          <OutputBox icon={Search} text={state.interview} />
        </ToolCard>

        {/* Career Roadmap */}
        <ToolCard icon={BriefcaseBusiness} title="Career Suggestions">
          <label className="mb-1 block text-xs text-slate-400">Career goal</label>
          <input
            className="w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
            onChange={(e) => setRoadmapGoal(e.target.value)}
            value={roadmapGoal}
          />
          <button
            className="mt-4 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
            disabled={state.loading}
            onClick={() => run("roadmap")}
            type="button"
          >
            Generate Roadmap
          </button>
          <OutputBox icon={BrainCircuit} text={state.roadmap} />
        </ToolCard>
      </div>
    </div>
  );
}

// ─── Resume Builder ───────────────────────────────────────────────────────────

export function ResumeBuilder() {
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("resume.txt");
  const [analysis, setAnalysis] = useState("");
  const [score, setScore] = useState(null);
  const [state, setState] = useState({ loading: false, message: "", error: "" });

  const extractPdfText = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdfjsLib = await import('pdfjs-dist').catch(() => null);
      if (!pdfjsLib) { throw new Error('PDF support not available'); }
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item) => item.str).join(" ") + "\n";
    }
    return text;
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    try {
      if (file.type === "application/pdf") {
        setResumeText(await extractPdfText(file));
        return;
      }
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        setResumeText(await file.text());
        return;
      }
      setState({ loading: false, message: "", error: "Only PDF and TXT files are supported." });
    } catch (err) {
      setState({ loading: false, message: "", error: extractErrorMessage(err, "Unable to read file") });
    }
  };

  const saveResume = async () => {
    setState({ loading: true, message: "", error: "" });
    try {
      const { data: aiData } = await api.post("/ai/resume/analyze", { resumeText });
      await api.patch("/users/me", {
        resume: {
          fileName,
          parsedText: resumeText,
          aiFeedback: aiData.analysis,
          score: aiData.score,
        },
      });
      setAnalysis(aiData.analysis);
      setScore(aiData.score);
      setState({ loading: false, message: "Resume saved and analyzed successfully.", error: "" });
    } catch (saveError) {
      setState({ loading: false, message: "", error: extractErrorMessage(saveError, "Unable to save resume") });
    }
  };

  const downloadResume = () => {
    const blob = new Blob([resumeText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName || "resume.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <div className="space-y-6">
        <ToolCard icon={FileText} title="Resume Builder">
          <p className="text-slate-400">
            Upload a text-based resume file or paste content, store it in MongoDB, and run
            backend analysis.
          </p>
          <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-white/15 bg-white/6 px-4 py-4 text-slate-300">
            <UploadCloud className="text-blue-300" />
            <span>Choose resume file</span>
            <input className="hidden" onChange={onFile} type="file" accept=".txt,.pdf" />
          </label>
          <textarea
            className="mt-4 min-h-64 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none placeholder:text-slate-600"
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste or edit resume text"
            value={resumeText}
          />
          <div className="mt-4 flex gap-3">
            <button
              className="rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.loading || !resumeText.trim()}
              onClick={saveResume}
              type="button"
            >
              {state.loading ? "Analyzing..." : "Save & Analyze"}
            </button>
            <button
              className="rounded-md border border-white/10 px-4 py-3 font-semibold text-white"
              onClick={downloadResume}
              type="button"
            >
              Download
            </button>
          </div>
          {state.message && <InlineMessage message={state.message} />}
          {state.error   && <InlineMessage message={state.error} error />}
        </ToolCard>
      </div>

      <div className="glass-panel rounded-lg p-6">
        <div className="rounded-lg bg-white p-6 text-slate-950">
          <p className="text-xs font-bold uppercase tracking-wide text-blue-700">Live Preview</p>
          <h2 className="mt-2 text-3xl font-black">
            {extractHeading(resumeText, "Your Name")}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {extractSecondLine(resumeText, "Role headline")}
          </p>
          <div className="mt-5 space-y-3">
            {resumeText
              .split("\n")
              .filter(Boolean)
              .slice(0, 6)
              .map((line, i) => (
                <p key={i} className="rounded border border-slate-200 p-3 text-sm">{line}</p>
              ))}
          </div>
          <div className="mt-6 rounded-lg bg-slate-100 p-4">
            <p className="font-semibold">
              Resume score:{" "}
              {score != null ? (
                <span className="text-blue-700">{score}/100</span>
              ) : (
                "Not analyzed yet"
              )}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
              {analysis || "Run analysis to generate ATS feedback and improvement suggestions."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Job Details ──────────────────────────────────────────────────────────────

export function JobDetails() {
  const { slug } = useParams();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [state, setState] = useState({ loading: true, submitting: false, error: "", message: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadJob() {
      setState((s) => ({ ...s, loading: true, error: "", message: "" }));
      try {
        const { data } = await api.get(`/jobs/${slug}`);
        if (!cancelled) setJob(data);
      } catch (loadError) {
        if (!cancelled)
          setState((s) => ({
            ...s,
            error: extractErrorMessage(loadError, "Unable to load job details"),
          }));
      } finally {
        if (!cancelled) setState((s) => ({ ...s, loading: false }));
      }
    }
    loadJob();
    return () => { cancelled = true; };
  }, [slug]);

  const apply = async () => {
    setState((s) => ({ ...s, submitting: true, error: "", message: "" }));
    try {
      await api.post(`/jobs/${job._id}/apply`, { coverLetter, resumeUrl });
      setState((s) => ({ ...s, submitting: false, message: "Application submitted successfully." }));
    } catch (submitError) {
      setState((s) => ({
        ...s,
        submitting: false,
        error: extractErrorMessage(submitError, "Unable to submit application"),
      }));
    }
  };

  if (state.loading) return <Panel title="Job details" message="Loading job details..." />;
  if (state.error && !job) return <Panel title="Job details" message={state.error} error />;
  if (!job) return <Panel title="Job details" message="Job not found." error />;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <div className="glass-panel rounded-lg p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Job details</p>
        <h1 className="mt-2 text-4xl font-black text-white">{job.title}</h1>
        <p className="mt-2 text-blue-200">
          {job.companyName || "Hiring Company"} —{" "}
          {job.remote ? "Remote" : job.location || "Location flexible"}
        </p>
        <p className="mt-5 whitespace-pre-wrap text-slate-300">
          {job.description || "The recruiter has not added a detailed description yet."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {(job.skills || []).map((skill) => (
            <span key={skill} className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200">
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white">Apply Now</h2>
        <input
          className="mt-4 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none placeholder:text-slate-600"
          onChange={(e) => setResumeUrl(e.target.value)}
          placeholder="Resume URL or portfolio link"
          value={resumeUrl}
        />
        <textarea
          className="mt-4 min-h-40 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none placeholder:text-slate-600"
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Cover letter"
          value={coverLetter}
        />
        <button
          className="mt-4 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
          disabled={state.submitting}
          onClick={apply}
          type="button"
        >
          {state.submitting ? "Submitting..." : "Apply for Job"}
        </button>
        {state.message && <InlineMessage message={state.message} />}
        {state.error && job && <InlineMessage message={state.error} error />}
      </div>
    </div>
  );
}

// ─── Applications ─────────────────────────────────────────────────────────────

export function Applications() {
  const [applications, setApplications] = useState([]);
  const [state, setState] = useState({ loading: true, action: "", error: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadApplications() {
      setState({ loading: true, action: "", error: "" });
      try {
        const { data } = await api.get("/users/me/applications");
        if (!cancelled) setApplications(data);
      } catch (err) {
        if (!cancelled)
          setState({ loading: false, action: "", error: extractErrorMessage(err, "Unable to load applications") });
        return;
      }
      if (!cancelled) setState({ loading: false, action: "", error: "" });
    }
    loadApplications();
    return () => { cancelled = true; };
  }, []);

  const withdraw = async (id) => {
    setState((s) => ({ ...s, action: id, error: "" }));
    try {
      const { data } = await api.patch(`/users/me/applications/${id}/withdraw`);
      setApplications((current) => current.map((item) => (item._id === id ? data : item)));
    } catch (err) {
      setState((s) => ({
        ...s,
        error: extractErrorMessage(err, "Unable to withdraw application"),
      }));
    } finally {
      setState((s) => ({ ...s, action: "" }));
    }
  };

  if (state.loading) return <Panel title="Applications" message="Loading applications..." />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Student careers
        </p>
        <h1 className="mt-2 text-4xl font-black text-white">Applications</h1>
      </div>
      {state.error && <InlineMessage message={state.error} error />}
      <div className="space-y-3">
        {applications.length ? (
          applications.map((item) => (
            <div key={item._id} className="glass-panel rounded-lg p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="font-semibold text-white">{item.job?.title || "Unknown role"}</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {item.job?.companyName || "Company"} — {item.job?.location || "Location flexible"}
                  </p>
                  <p className="mt-2 text-sm text-blue-200">Status: {item.status}</p>
                </div>
                {item.status !== "withdrawn" && (
                  <button
                    className="rounded-md border border-white/10 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={state.action === item._id}
                    onClick={() => withdraw(item._id)}
                    type="button"
                  >
                    {state.action === item._id ? "Withdrawing..." : "Withdraw"}
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <Panel title="Applications" message="No job applications yet." />
        )}
      </div>
    </div>
  );
}

// ─── Certificates ─────────────────────────────────────────────────────────────

export function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [learning, setLearning] = useState([]);
  const [verificationId, setVerificationId] = useState("");
  const [verification, setVerification] = useState(null);
  const [state, setState] = useState({ loading: true, action: "", error: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadCertificates() {
      setState({ loading: true, action: "", error: "" });
      try {
        const [certRes, learningRes] = await Promise.all([
          api.get("/users/me/certificates"),
          api.get("/users/me/learning"),
        ]);
        if (!cancelled) {
          setCertificates(certRes.data);
          setLearning(learningRes.data);
        }
      } catch (loadError) {
        if (!cancelled)
          setState({
            loading: false,
            action: "",
            error: extractErrorMessage(loadError, "Unable to load certificates"),
          });
        return;
      }
      if (!cancelled) setState({ loading: false, action: "", error: "" });
    }
    loadCertificates();
    return () => { cancelled = true; };
  }, []);

  const eligibleCourses = learning.filter(
    (item) =>
      item.progressPercent === 100 &&
      !certificates.some((cert) => cert.course?._id === item.course?._id),
  );

  const generateCertificate = async (courseId) => {
    setState((s) => ({ ...s, action: courseId, error: "" }));
    try {
      const { data } = await api.post("/certificates", { courseId });
      setCertificates((current) => [data, ...current]);
    } catch (actionError) {
      setState((s) => ({
        ...s,
        error: extractErrorMessage(actionError, "Unable to generate certificate"),
      }));
    } finally {
      setState((s) => ({ ...s, action: "" }));
    }
  };

  const verify = async () => {
    setState((s) => ({ ...s, error: "" }));
    try {
      const { data } = await api.get(`/certificates/${verificationId}`);
      setVerification(data);
    } catch (verifyError) {
      setVerification(null);
      setState((s) => ({
        ...s,
        error: extractErrorMessage(verifyError, "Certificate verification failed"),
      }));
    }
  };

  if (state.loading) return <Panel title="Certificates" message="Loading certificates..." />;

  return (
    <div className="space-y-6">
      {state.error && <InlineMessage message={state.error} error />}

      <div className="glass-panel rounded-lg p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Credentials</p>
        <h1 className="mt-2 text-4xl font-black text-white">Certificates</h1>
        <p className="mt-3 text-slate-400">
          Generate completion certificates, verify certificate IDs, and access download metadata.
        </p>
      </div>

      {eligibleCourses.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {eligibleCourses.map((item) => (
            <div key={item._id} className="glass-panel rounded-lg p-5">
              <h2 className="text-xl font-bold text-white">{item.course?.title}</h2>
              <p className="mt-2 text-sm text-slate-400">Progress: {item.progressPercent}%</p>
              <button
                className="mt-4 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
                disabled={state.action === item.course?._id}
                onClick={() => generateCertificate(item.course?._id)}
                type="button"
              >
                {state.action === item.course?._id ? "Generating..." : "Generate Certificate"}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="glass-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white">Issued Certificates</h2>
          <div className="mt-5 space-y-3">
            {certificates.length ? (
              certificates.map((cert) => (
                <div key={cert._id} className="rounded-md border border-white/10 bg-white/6 p-4">
                  <p className="font-semibold text-white">{cert.course?.title || "Course"}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Certificate ID: {cert.certificateId}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Issued: {new Date(cert.issuedAt).toLocaleDateString()}
                  </p>
                  <Link
                    className="mt-3 inline-block text-sm font-semibold text-blue-200 hover:text-blue-100"
                    to={cert.downloadUrl || "#"}
                  >
                    Download metadata
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-slate-400">No certificates issued yet.</p>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white">Verify Certificate</h2>
          <p className="mt-2 text-sm text-slate-400">
            Enter a certificate ID to verify its authenticity.
          </p>
          <input
            className="mt-4 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none placeholder:text-slate-600"
            onChange={(e) => setVerificationId(e.target.value)}
            placeholder="e.g. SS-4F9C12A3B8D1"
            value={verificationId}
          />
          <button
            className="mt-4 rounded-md border border-white/10 px-4 py-3 font-semibold text-white transition hover:bg-white/8"
            onClick={verify}
            type="button"
          >
            Verify
          </button>
          {verification && (
            <div className="mt-5 rounded-md border border-emerald-400/20 bg-emerald-500/8 p-4">
              <p className="font-semibold text-white">{verification.course?.title}</p>
              <p className="mt-2 text-sm text-slate-400">Learner: {verification.learner}</p>
              <p className="mt-1 text-sm text-slate-400">
                Issued: {new Date(verification.issuedAt).toLocaleDateString()}
              </p>
              <p className="mt-2 text-xs font-semibold text-emerald-300">✓ Certificate is valid</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Profile ──────────────────────────────────────────────────────────────────

function ReferralSection({ user }) {
  const [copied, setCopied] = useState(false);
  const refLink = `${window.location.origin}/register?ref=${user?.referralCode || ""}`;

  const copy = () => {
    navigator.clipboard.writeText(refLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user?.referralCode) return null;

  return (
    <div className="mt-6 rounded-md border border-indigo-500/20 bg-indigo-500/6 p-4">
      <p className="font-semibold text-white">Your referral link</p>
      <p className="mt-1 text-xs text-slate-400">
        Share this link — referred signups are tracked to your account.
        {user.referralCount > 0 && (
          <span className="ml-2 font-semibold text-indigo-300">
            {user.referralCount} referred so far
          </span>
        )}
      </p>
      <div className="mt-3 flex gap-2">
        <input
          className="flex-1 rounded-md border border-white/10 bg-white/6 px-3 py-2 font-mono text-xs text-slate-300 outline-none"
          readOnly
          value={refLink}
        />
        <button
          className="rounded-md border border-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/8"
          onClick={copy}
          type="button"
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

export function Profile() {
  const [user, setUser] = useState(null);
  const [billing, setBilling] = useState({ payments: [], subscription: null });
  const [form, setForm] = useState({
    name: "",
    avatarUrl: "",
    companyName: "",
    companyWebsite: "",
    skillsText: "",
    linkedin: "",
    github: "",
    portfolioText: "",
    currentPassword: "",
    nextPassword: "",
  });
  const [state, setState] = useState({ loading: true, saving: false, error: "", message: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadProfile() {
      setState({ loading: true, saving: false, error: "", message: "" });
      try {
        const [{ data: userResponse }, { data: billingResponse }] = await Promise.all([
          api.get("/users/me"),
          api.get("/users/me/billing"),
        ]);
        if (!cancelled) {
          setUser(userResponse.user);
          setBilling(billingResponse);
          setForm({
            name: userResponse.user.name || "",
            avatarUrl: userResponse.user.avatarUrl || "",
            companyName: userResponse.user.company?.name || "",
            companyWebsite: userResponse.user.company?.website || "",
            skillsText: (userResponse.user.skills || []).join(", "),
            linkedin: userResponse.user.socialLinks?.linkedin || "",
            github: userResponse.user.socialLinks?.github || "",
            portfolioText: (userResponse.user.portfolioLinks || []).join("\n"),
            currentPassword: "",
            nextPassword: "",
          });
        }
      } catch (loadError) {
        if (!cancelled)
          setState({
            loading: false,
            saving: false,
            error: extractErrorMessage(loadError, "Unable to load profile"),
            message: "",
          });
        return;
      }
      if (!cancelled) setState({ loading: false, saving: false, error: "", message: "" });
    }
    loadProfile();
    return () => { cancelled = true; };
  }, []);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const saveProfile = async () => {
    setState((s) => ({ ...s, saving: true, error: "", message: "" }));
    try {
      const { data } = await api.patch("/users/me", {
        name: form.name,
        avatarUrl: form.avatarUrl,
        company: { name: form.companyName, website: form.companyWebsite },
        skills: form.skillsText.split(",").map((s) => s.trim()).filter(Boolean),
        socialLinks: { linkedin: form.linkedin, github: form.github },
        portfolioLinks: form.portfolioText.split("\n").map((l) => l.trim()).filter(Boolean),
      });
      setUser(data.user);
      setState((s) => ({ ...s, saving: false, message: "Profile updated successfully." }));
    } catch (saveError) {
      setState((s) => ({
        ...s,
        saving: false,
        error: extractErrorMessage(saveError, "Unable to save profile"),
      }));
    }
  };

  const changePassword = async () => {
    setState((s) => ({ ...s, saving: true, error: "", message: "" }));
    try {
      await api.post("/users/me/change-password", {
        currentPassword: form.currentPassword,
        nextPassword: form.nextPassword,
      });
      setForm((f) => ({ ...f, currentPassword: "", nextPassword: "" }));
      setState((s) => ({ ...s, saving: false, message: "Password changed successfully." }));
    } catch (passwordError) {
      setState((s) => ({
        ...s,
        saving: false,
        error: extractErrorMessage(passwordError, "Unable to change password"),
      }));
    }
  };

  if (state.loading) return <Panel title="Profile" message="Loading your profile..." />;
  if (!user) return <Panel title="Profile" message={state.error || "Profile unavailable"} error />;

  const inputCls = "w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/40";

  return (
    <div className="space-y-6">
      {state.error   && <InlineMessage message={state.error} error />}
      {state.message && <InlineMessage message={state.message} />}

      <div className="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        {/* Profile form */}
        <div className="glass-panel rounded-lg p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Account</p>
          <h1 className="mt-2 text-4xl font-black text-white">Profile Management</h1>
          <div className="mt-6 grid gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Full name</label>
              <input className={inputCls} onChange={set("name")} value={form.name} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Avatar URL</label>
              <input className={inputCls} onChange={set("avatarUrl")} placeholder="https://..." value={form.avatarUrl} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Company name</label>
              <input className={inputCls} onChange={set("companyName")} placeholder="Company name" value={form.companyName} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Company website</label>
              <input className={inputCls} onChange={set("companyWebsite")} placeholder="https://..." value={form.companyWebsite} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Skills (comma-separated)</label>
              <textarea className={`${inputCls} min-h-20`} onChange={set("skillsText")} placeholder="React, Node.js, MongoDB..." value={form.skillsText} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">LinkedIn URL</label>
              <input className={inputCls} onChange={set("linkedin")} placeholder="https://linkedin.com/in/..." value={form.linkedin} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">GitHub URL</label>
              <input className={inputCls} onChange={set("github")} placeholder="https://github.com/..." value={form.github} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Portfolio links (one per line)</label>
              <textarea className={`${inputCls} min-h-20`} onChange={set("portfolioText")} placeholder="https://..." value={form.portfolioText} />
            </div>
            <button
              className="rounded-md bg-gradient-to-r from-indigo-500 to-indigo-400 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.saving}
              onClick={saveProfile}
              type="button"
            >
              {state.saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </div>

        {/* Security + Billing */}
        <div className="glass-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white">Security & Billing</h2>

          {/* Password change */}
          <div className="mt-4 space-y-3">
            <input
              className={inputCls}
              minLength={8}
              onChange={set("currentPassword")}
              placeholder="Current password"
              type="password"
              value={form.currentPassword}
            />
            <input
              className={inputCls}
              minLength={8}
              onChange={set("nextPassword")}
              placeholder="New password (min. 8 characters)"
              type="password"
              value={form.nextPassword}
            />
            <button
              className="rounded-md border border-white/10 px-4 py-3 font-semibold text-white disabled:opacity-60 transition hover:bg-white/8"
              disabled={state.saving}
              onClick={changePassword}
              type="button"
            >
              {state.saving ? "Updating..." : "Change Password"}
            </button>
          </div>

          {/* Billing summary */}
          <div className="mt-6 rounded-md border border-white/10 bg-white/6 p-4">
            <p className="font-semibold text-white">Active plan</p>
            <p className="mt-2 text-slate-400 capitalize">
              {billing.subscription?.plan || "Free"}
            </p>
            <p className="mt-4 font-semibold text-white">Recent payments</p>
            <div className="mt-2 space-y-2 text-sm text-slate-400">
              {billing.payments.slice(0, 4).length ? (
                billing.payments.slice(0, 4).map((payment) => (
                  <p key={payment._id}>
                    <span className="capitalize">{payment.status}</span> — INR{" "}
                    {(payment.amount || 0) / 100}
                  </p>
                ))
              ) : (
                <p>No payments yet.</p>
              )}
            </div>
          </div>

          {/* Referral link */}
          <ReferralSection user={user} />
        </div>
      </div>
    </div>
  );
}

// ─── Pricing ──────────────────────────────────────────────────────────────────

export function Pricing() {
  const [billing, setBilling] = useState(null);
  const [state, setState] = useState({ loading: true, action: "", error: "", message: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadBilling() {
      try {
        const { data } = await api.get("/users/me/billing");
        if (!cancelled) setBilling(data);
      } catch (loadError) {
        if (!cancelled)
          setState({
            loading: false,
            action: "",
            error: extractErrorMessage(loadError, "Unable to load billing history"),
            message: "",
          });
        return;
      }
      if (!cancelled) setState({ loading: false, action: "", error: "", message: "" });
    }
    loadBilling();
    return () => { cancelled = true; };
  }, []);

  const choosePlan = async (plan) => {
    setState((s) => ({ ...s, action: plan, error: "", message: "" }));
    try {
      const { data } = await api.post("/payments/subscriptions", { plan });
      setBilling((current) => ({ ...(current || {}), subscription: data }));
      setState({ loading: false, action: "", error: "", message: `${plan} plan activated.` });
    } catch (err) {
      setState((s) => ({
        ...s,
        action: "",
        error: extractErrorMessage(err, "Unable to update subscription"),
      }));
    }
  };

  const plans = [
    { key: "free",       name: "Free",       price: "INR 0/month",    desc: "Starter dashboard, public courses, and job browsing." },
    { key: "pro",        name: "Pro",        price: "INR 499/month",  desc: "AI assistant, premium learning, resume scoring, certificates." },
    { key: "enterprise", name: "Enterprise", price: "INR 1999/month", desc: "Approvals, analytics, teams, moderation, and support." },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Pricing</p>
        <h1 className="mt-2 text-4xl font-black text-white">Choose your SkillSphere plan</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map(({ key, name, price, desc }) => (
          <article key={key} className="glass-panel lift-card rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white">{name}</h2>
            <p className="mt-4 text-3xl font-black text-white">{price}</p>
            <p className="mt-3 min-h-12 text-slate-400">{desc}</p>
            <button
              className="mt-5 w-full rounded-md border border-white/10 px-4 py-3 font-semibold text-white disabled:opacity-60 transition hover:bg-white/8"
              disabled={state.action === key}
              onClick={() => choosePlan(key)}
              type="button"
            >
              {state.action === key ? "Updating..." : "Choose Plan"}
            </button>
          </article>
        ))}
      </div>

      {state.message && <InlineMessage message={state.message} />}
      {state.error   && <InlineMessage message={state.error} error />}

      <div className="glass-panel rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white">Payment History</h2>
        {state.loading ? (
          <p className="mt-4 text-slate-400">Loading payment history...</p>
        ) : (
          <div className="mt-4 space-y-3">
            {(billing?.payments || []).length ? (
              billing.payments.map((payment) => (
                <div key={payment._id} className="rounded-md border border-white/10 bg-white/6 p-4">
                  <p className="font-semibold capitalize text-white">{payment.status}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    INR {(payment.amount || 0) / 100} —{" "}
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-slate-400">No payments recorded yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Shared primitives ────────────────────────────────────────────────────────

function ToolCard({ icon: Icon, title, children }) {
  return (
    <div className="glass-panel rounded-lg p-6">
      <Icon className="text-blue-300" size={32} />
      <h2 className="mt-4 text-2xl font-bold text-white">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function OutputBox({ icon: Icon, text }) {
  if (!text) return null;
  return (
    <div className="mt-4 rounded-md border border-white/10 bg-white/6 p-4">
      <Icon className="text-indigo-300" size={18} />
      <div className="prose prose-invert mt-3 max-w-none text-slate-300">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>
    </div>
  );
}

function Panel({ title, message, error = false }) {
  return (
    <div className="glass-panel rounded-lg p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">{title}</p>
      <p className={`mt-3 ${error ? "text-red-100" : "text-slate-300"}`}>{message}</p>
    </div>
  );
}

function InlineMessage({ message, error = false }) {
  return (
    <div
      className={`rounded-md px-3 py-2 text-sm ${
        error
          ? "border border-red-400/30 bg-red-500/10 text-red-100"
          : "border border-emerald-400/30 bg-emerald-500/10 text-emerald-100"
      }`}
    >
      {message}
    </div>
  );
}

function extractErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    error.response?.data?.errors?.[0]?.msg ||
    fallback
  );
}

function extractHeading(text, fallback) {
  return text.split("\n").find(Boolean)?.slice(0, 60) || fallback;
}

function extractSecondLine(text, fallback) {
  return text.split("\n").filter(Boolean)[1]?.slice(0, 80) || fallback;
}
