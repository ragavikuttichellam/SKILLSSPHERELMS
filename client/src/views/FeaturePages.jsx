import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import * as pdfjsLib from "pdfjs-dist";
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
import {
  Bot,
  BrainCircuit,
  BriefcaseBusiness,
  CheckCircle2,
  Download,
  FileText,
  Gauge,
  MessageSquareText,
  PlayCircle,
  Search,
  UploadCloud,
} from "lucide-react";
import { api } from "../services/api";
import ReactMarkdown from "react-markdown";

export function CourseDetails() {
  const { slug } = useParams();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [course, setCourse] = useState(null);
  const [learning, setLearning] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [review, setReview] = useState({ rating: 5, headline: "", comment: "" });
  const [actionState, setActionState] = useState({
    loading: false,
    message: "",
    error: "",
  });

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
          console.log("COURSE DATA FROM API =", courseData);
          console.log("COURSE KEYS =", Object.keys(courseData));
          console.log("COURSE _ID =", courseData._id);
          console.log("COURSE ID =", courseData.id);
          setCourse(courseData);
          console.log("LESSONS =", courseData.lessons);
          console.log("REVIEWS =", courseData.reviews);
          setLearning(learningResponse.data);
        }
      } catch (loadError) {
        if (!cancelled)
          setError(
            extractErrorMessage(loadError, "Unable to load course details"),
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [slug, isAuthenticated]);

  const enrollment = learning.find((item) => item.course?.slug === slug);
  const firstLessonId = course?.lessons?.[0]?._id;

  const enroll = async () => {

  if (!course?._id) {
  
    return;
  }

      console.log("COURSE OBJECT =", course);
      console.log("COURSE ID =", course?._id);
      console.log("ENROLL COURSE =", course);
  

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
      setActionState({
        loading: false,
        message: "Review published successfully.",
        error: "",
      });
    } catch (actionError) {
      setActionState({
        loading: false,
        message: "",
        error: extractErrorMessage(actionError, "Unable to publish review"),
      });
    }
  };

  if (loading)
    return <Panel title="Course details" message="Loading course details..." />;
  if (error) return <Panel title="Course details" message={error} error />;
  if (!course)
    return <Panel title="Course details" message="Course not found." error />;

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
            <span>
              Instructor: {course.trainer?.name || "SkillSphere Instructor"}
            </span>
            <span>Level: {course.level}</span>
            <span>
              Price: {course.price > 0 ? `INR ${course.price}` : "Free"}
            </span>
            <span>
              Rating: {Number(course.ratingAverage || 0).toFixed(1)} / 5
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {enrollment ? (
              <Link
                to={`/learn/${course._id}/${enrollment.lastLessonId || firstLessonId || ""}`}
                className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-5 py-3 font-semibold text-white"
              >
                Continue Learning
              </Link>
            ) : (
              <button
                className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-5 py-3 font-semibold text-white disabled:opacity-60"
                disabled={actionState.loading}
                onClick={enroll}
                type="button"
              >
                {actionState.loading ? "Enrolling..." : "Enroll Now"}
              </button>
            )}
            {firstLessonId ? (
              <Link
                to={`/learn/${course._id}/${firstLessonId}`}
                className="rounded-md border border-white/10 px-5 py-3 font-semibold text-white"
              >
                Preview Learning Flow
              </Link>
            ) : null}
          </div>
          {actionState.message ? (
            <InlineMessage message={actionState.message} />
          ) : null}
          {actionState.error ? (
            <InlineMessage message={actionState.error} error />
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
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
              <p className="text-sm text-blue-200">
                Lesson {index + 1}
              </p>

              <h3 className="font-semibold text-white">
                {lesson.title || "Untitled Lesson"}
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                {lesson.summary ||
                  lesson.description ||
                  "No summary available"}
              </p>
            </div>

            <p className="text-sm text-slate-400">
              {lesson.durationMinutes || 0} min
            </p>
          </div>
        </div>
      ))
    ) : (
      <p className="text-slate-400">
        No lessons available for this course.
      </p>
    )}
  

              
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white">Reviews & Ratings</h2>
            <p className="mt-2 text-sm text-slate-400">
              {course.ratingCount || 0} ratings - Average{" "}
              {Number(course.ratingAverage || 0).toFixed(1)}
            </p>
            <div className="mt-5 space-y-3">
              {(course.reviews || []).length ? (
                course.reviews.map((review , index) => (
                  <div
                    key={review._id || review.id || index}
                    className="rounded-md border border-white/10 bg-white/6 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-white">
                        {review.user?.name || "Learner"}
                      </p>
                      <p className="text-sm text-amber-200">
                        {review.rating}/5
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-slate-300">
                      {review.headline || review.comment}
                    </p>
                    {review.comment && review.headline ? (
                      <p className="mt-2 text-sm text-slate-400">
                        {review.comment}
                      </p>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-slate-400">
                  No reviews have been published for this course yet.
                </p>
              )}
            </div>
            {enrollment ? (
              <div className="mt-5 space-y-3 rounded-md border border-white/10 bg-white/6 p-4">
                <input
                  className="w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
                  onChange={(event) =>
                    setReview((current) => ({ ...current, headline: event.target.value }))
                  }
                  placeholder="Review headline"
                  value={review.headline}
                />
                <select
                  className="w-full rounded-md border border-white/10 bg-slate-950 p-3 text-white outline-none"
                  onChange={(event) =>
                    setReview((current) => ({ ...current, rating: Number(event.target.value) }))
                  }
                  value={review.rating}
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} stars
                    </option>
                  ))}
                </select>
                <textarea
                  className="min-h-24 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
                  onChange={(event) =>
                    setReview((current) => ({ ...current, comment: event.target.value }))
                  }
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
            ) : null}
          </div>
          <div className="glass-panel rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white">Instructor</h2>
            <p className="mt-3 text-slate-300">
              {course.trainer?.name || "SkillSphere Instructor"}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              This instructor profile is coming from the linked MongoDB user
              document.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VideoLearning() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const lessons = useMemo(
    () =>
      [...(data?.course?.lessons || [])].sort(
        (a, b) => (a.order || 0) - (b.order || 0),
      ),
    [data],
  );
  const activeLesson =
    lessons.find((lesson) => lesson._id === lessonId) ||
    data?.activeLesson ||
    lessons[0];

  useEffect(() => {
    let cancelled = false;

    async function loadLearning() {
      setLoading(true);
      setError("");
      try {
        const { data: response } = await api.get(
          `/courses/${courseId}/learning`,
        );
        if (!cancelled) setData(response);
      } catch (loadError) {
        if (!cancelled)
          setError(
            extractErrorMessage(loadError, "Unable to load learning player"),
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLearning();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const markCompleted = async (selectedLessonId) => {
    setSaving(true);
    try {
      const { data: enrollment } = await api.patch(
        `/courses/${courseId}/progress`,
        { lessonId: selectedLessonId, completed: true },
      );
      setData((current) => (current ? { ...current, enrollment } : current));
    } catch (saveError) {
      setError(extractErrorMessage(saveError, "Unable to save progress"));
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <Panel title="Learning player" message="Loading video lessons..." />;
  if (error && !data)
    return <Panel title="Learning player" message={error} error />;
  if (!data || !activeLesson)
    return (
      <Panel
        title="Learning player"
        message="No lessons are available for this course yet."
        error
      />
    );

  const completedSet = new Set(
    (data.enrollment?.completedLessons || []).map(String),
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
      <div className="space-y-5">
        <div className="glass-panel aspect-video rounded-lg p-5">
          {activeLesson.videoUrl ? (
            <video
              className="h-full w-full rounded-lg"
              controls
              src={activeLesson.videoUrl}
            />
          ) : (
            <div className="grid h-full place-items-center rounded-lg bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.24),rgba(0,0,0,0.55))] text-center">
              <div>
                <PlayCircle className="mx-auto text-blue-200" size={72} />
                <p className="mt-4 text-slate-300">
                  This lesson has no attached video URL yet.
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="glass-panel rounded-lg p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
            Video learning
          </p>
          <h1 className="mt-2 text-3xl font-black text-white">
            {activeLesson.title}
          </h1>
          <p className="mt-3 text-slate-400">
            {activeLesson.summary ||
              "Progress and completion are tracked in MongoDB for this lesson."}
          </p>
          <div className="mt-5 h-2 rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400"
              style={{ width: `${data.enrollment?.progressPercent || 0}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-400">
            {data.enrollment?.progressPercent || 0}% complete
          </p>
          <button
            className="mt-5 rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-5 py-3 font-semibold text-white disabled:opacity-60"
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
              className={`w-full rounded-md border p-4 text-left ${lesson._id === activeLesson._id ? "border-blue-400/50 bg-blue-500/10" : "border-white/10 bg-white/6"}`}
              onClick={() => navigate(`/learn/${courseId}/${lesson._id}`)}
              type="button"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-blue-200">Lesson {index + 1}</p>
                  <h3 className="font-semibold text-white">{lesson.title}</h3>
                </div>
                {completedSet.has(lesson._id) ? (
                  <CheckCircle2 className="text-emerald-300" size={18} />
                ) : null}
              </div>
              <p className="mt-2 text-sm text-slate-400">
                {lesson.durationMinutes || 0} min
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AiAssistant() {
  const [prompt, setPrompt] = useState("");
  const [chatId, setChatId] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [interviewRole, setInterviewRole] = useState("MERN Stack Developer");
  const [roadmapGoal, setRoadmapGoal] = useState("Full stack engineer");
  const [state, setState] = useState({
    loading: false,
    error: "",
    chat: "",
    resume: "",
    interview: "",
    roadmap: "",
  });

  const [messages, setMessages] = useState([]);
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
            latest.messages.map((message) => ({
              role: message.role === "assistant" ? "ai" : message.role,
              text: message.content,
              time: new Date(message.createdAt).toLocaleTimeString(),
            })),
          );
        }
      } catch {
        if (!cancelled) setMessages([]);
      }
    }

    loadChats();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const run = async (mode) => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      if (mode === "chat") {
        const userPrompt = prompt;

        const { data } = await api.post("/ai/chat", {
          message: userPrompt,
          chatId,
        });
        setChatId(data.chatId);

        setMessages((prev) => [
          ...prev,
          {
            role: "user",
            text: userPrompt,
            time: new Date().toLocaleTimeString(),
          },
          {
            role: "ai",
            text: data.answer,
            time: new Date().toLocaleTimeString(),
          },
        ]);

        setPrompt("");

        setState((current) => ({
          ...current,
          loading: false,
        }));

        return;
      }

      if (mode === "resume") {
        const { data } = await api.post("/ai/resume/analyze", { resumeText });
        setState((current) => ({
          ...current,
          loading: false,
          resume: `${data.analysis}\n\nScore: ${data.score}/100`,
        }));
        return;
      }
      if (mode === "interview") {
        const { data } = await api.post("/ai/interview/questions", {
          role: interviewRole,
          skills: resumeText,
        });
        setState((current) => ({
          ...current,
          loading: false,
          interview: data.questions,
        }));
        return;
      }
      const { data } = await api.post("/ai/career-roadmap", {
        goal: roadmapGoal,
        resumeText,
        chatHistory: messages.slice(-8),
      });
      setState((current) => ({
        ...current,
        loading: false,
        roadmap: data.roadmap,
      }));
    } catch (runError) {
      setState((current) => ({
        ...current,
        loading: false,
        error: extractErrorMessage(runError, "AI request failed"),
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Assistant
        </p>
        <h1 className="mt-2 text-4xl font-black text-white">
          AI Career Intelligence
        </h1>
        <p className="mt-3 max-w-2xl text-slate-400">
          Chat, doubt solving, resume analysis, career suggestions, and
          interview question generation all run against the backend AI routes.
        </p>
      </div>
      {state.error ? <InlineMessage message={state.error} error /> : null}
      <div className="grid gap-6 xl:grid-cols-2">
        <ToolCard icon={Bot} title="AI Chat Assistant">
          <textarea
            className="min-h-32 w-full rounded-md border border-white/10 bg-white/8 p-3 text-black outline-none"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                run("chat");
              }
            }}
            placeholder="Ask about debugging, learning, or career decisions"
          />

          <div className="mt-4 flex gap-2">
            <button
              className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.loading}
              onClick={() => run("chat")}
              type="button"
            >
              {state.loading ? "Thinking..." : "Ask AI"}
            </button>

            <button
              type="button"
              onClick={() => setMessages([])}
              className="rounded-md border border-white/10 px-4 py-3 text-white"
            >
              Clear Chat
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setPrompt("What is React?")}
              className="rounded-md border border-white/10 px-3 py-2 text-sm"
            >
              What is React?
            </button>

            <button
              onClick={() => setPrompt("Java roadmap")}
              className="rounded-md border border-white/10 px-3 py-2 text-sm"
            >
              Java Roadmap
            </button>

            <button
              onClick={() => setPrompt("MERN interview questions")}
              className="rounded-md border border-white/10 px-3 py-2 text-sm"
            >
              MERN Interview
            </button>
          </div>

          {state.loading && (
            <div className="mt-4 animate-pulse text-blue-300">
              AI is thinking...
            </div>
          )}

          <div className="mt-4 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-lg p-4 ${
                  msg.role === "user"
                    ? "ml-auto bg-blue-500/20"
                    : "mr-auto bg-white/5"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <strong>{msg.role === "user" ? "You" : "AI"}</strong>

                  <span className="text-xs text-slate-500">{msg.time}</span>
                </div>

                <div className="prose prose-invert max-w-none">
                  {msg.role === "ai" ? (
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}
          </div>
        </ToolCard>

        <ToolCard icon={FileText} title="Resume Analysis">
          <textarea
            className="min-h-32 w-full rounded-md border border-white/10 bg-white/8 p-3 text-black outline-none"
            onChange={(event) => setResumeText(event.target.value)}
            placeholder="Paste resume text for ATS and skill analysis"
            value={resumeText}
          />
          <button
            className="mt-4 rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
            disabled={state.loading}
            onClick={() => run("resume")}
            type="button"
          >
            Analyze Resume
          </button>
          <OutputBox icon={Gauge} text={state.resume} />
        </ToolCard>

        <ToolCard icon={BrainCircuit} title="Interview Questions">
          <input
            className="w-full rounded-md border border-white/10 bg-white/8 p-3 text-black outline-none"
            onChange={(event) => setInterviewRole(event.target.value)}
            value={interviewRole}
          />
          <button
            className="mt-4 rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
            disabled={state.loading}
            onClick={() => run("interview")}
            type="button"
          >
            Generate Questions
          </button>
          <OutputBox icon={Search} text={state.interview} />
        </ToolCard>

        <ToolCard icon={BriefcaseBusiness} title="Career Suggestions">
          <input
            className="w-full rounded-md border border-white/10 bg-white/8 p-3 text-black outline-none"
            onChange={(event) => setRoadmapGoal(event.target.value)}
            value={roadmapGoal}
          />
          <button
            className="mt-4 rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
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

export function ResumeBuilder() {
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("resume.txt");
  const [analysis, setAnalysis] = useState("");
  const [score, setScore] = useState(null);
  const [state, setState] = useState({
    loading: false,
    message: "",
    error: "",
  });

  const saveResume = async () => {
    setState({ loading: true, message: "", error: "" });
    try {
      const analysisResponse = await api.post("/ai/resume/analyze", {
        resumeText,
      });
      await api.patch("/users/me", {
        resume: {
          fileName,
          parsedText: resumeText,
          aiFeedback: analysisResponse.data.analysis,
          score: analysisResponse.data.score,
        },
      });

      setAnalysis(analysisResponse.data.analysis);
      setScore(analysisResponse.data.score);
      setState({
        loading: false,
        message: "Resume saved and analyzed successfully.",
        error: "",
      });
    } catch (saveError) {
      setState({
        loading: false,
        message: "",
        error: extractErrorMessage(saveError, "Unable to save resume"),
      });
    }
  };
  const extractPdfText = async (file) => {
    const arrayBuffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
      data: arrayBuffer,
    }).promise;

    let text = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);

      const content = await page.getTextContent();

      text += content.items.map((item) => item.str).join(" ") + "\n";
    }

    return text;
  };
  const onFile = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);

    try {
      if (file.type === "application/pdf") {
        const text = await extractPdfText(file);
        setResumeText(text);
        return;
      }

      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        const text = await file.text();
        setResumeText(text);
        return;
      }

      setState({
        loading: false,
        message: "",
        error: "Only PDF and TXT files are supported.",
      });
    } catch (error) {
      setState({
        loading: false,
        message: "",
        error: extractErrorMessage(error, "Unable to read file"),
      });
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
            Upload a text-based resume file or paste content, store it in
            MongoDB, and run backend analysis.
          </p>
          <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-white/15 bg-white/6 px-4 py-4 text-slate-300">
            <UploadCloud className="text-blue-300" />
            <span>Choose resume file</span>
            <input
              className="hidden"
              onChange={onFile}
              type="file"
              accept=".txt,.pdf"
            />
          </label>
          <textarea
            className="mt-4 min-h-64 w-full rounded-md border border-white/10 bg-white/8 p-3 text-black outline-none"
            onChange={(event) => setResumeText(event.target.value)}
            placeholder="Paste or edit resume text"
            value={resumeText}
          />
          <div className="mt-4 flex gap-3">
            <button
              className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.loading || !resumeText.trim()}
              onClick={saveResume}
              type="button"
            >
              Save & Analyze
            </button>
            <button
              className="rounded-md border border-white/10 px-4 py-3 font-semibold text-white"
              onClick={downloadResume}
              type="button"
            >
              Download
            </button>
          </div>
          {state.message ? <InlineMessage message={state.message} /> : null}
          {state.error ? <InlineMessage message={state.error} error /> : null}
        </ToolCard>
      </div>

      <div className="glass-panel rounded-lg p-6">
        <div className="rounded-lg bg-white p-6 text-slate-950">
          <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
            Live Preview
          </p>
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
              .map((item) => (
                <p
                  key={item}
                  className="rounded border border-slate-200 p-3 text-sm"
                >
                  {item}
                </p>
              ))}
          </div>
          <div className="mt-6 rounded-lg bg-slate-100 p-4">
            <p className="font-semibold">
              Resume score: {score ?? "Not analyzed yet"}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
              {analysis ||
                "Run analysis to generate ATS feedback and improvement suggestions."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function JobDetails() {
  const { slug } = useParams();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [state, setState] = useState({
    loading: true,
    submitting: false,
    error: "",
    message: "",
  });

  useEffect(() => {
    let cancelled = false;
    async function loadJob() {
      setState((current) => ({
        ...current,
        loading: true,
        error: "",
        message: "",
      }));
      try {
        const { data } = await api.get(`/jobs/${slug}`);
        if (!cancelled) setJob(data);
      } catch (loadError) {
        if (!cancelled)
          setState((current) => ({
            ...current,
            error: extractErrorMessage(loadError, "Unable to load job details"),
          }));
      } finally {
        if (!cancelled) setState((current) => ({ ...current, loading: false }));
      }
    }
    loadJob();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const apply = async () => {
    setState((current) => ({
      ...current,
      submitting: true,
      error: "",
      message: "",
    }));
    try {
      await api.post(`/jobs/${job._id}/apply`, { coverLetter, resumeUrl });
      setState((current) => ({
        ...current,
        submitting: false,
        message: "Application submitted successfully.",
      }));
    } catch (submitError) {
      setState((current) => ({
        ...current,
        submitting: false,
        error: extractErrorMessage(submitError, "Unable to submit application"),
      }));
    }
  };

  if (state.loading)
    return <Panel title="Job details" message="Loading job details..." />;
  if (state.error && !job)
    return <Panel title="Job details" message={state.error} error />;
  if (!job) return <Panel title="Job details" message="Job not found." error />;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <div className="glass-panel rounded-lg p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Job details
        </p>
        <h1 className="mt-2 text-4xl font-black text-white">{job.title}</h1>
        <p className="mt-2 text-blue-200">
          {job.companyName || "Hiring Company"} -{" "}
          {job.remote ? "Remote" : job.location || "Location flexible"}
        </p>
        <p className="mt-5 whitespace-pre-wrap text-slate-300">
          {job.description ||
            "The recruiter has not added a detailed description yet."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {(job.skills || []).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
      <div className="glass-panel rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white">Apply Now</h2>
        <input
          className="mt-4 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
          onChange={(event) => setResumeUrl(event.target.value)}
          placeholder="Resume URL or portfolio link"
          value={resumeUrl}
        />
        <textarea
          className="mt-4 min-h-40 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
          onChange={(event) => setCoverLetter(event.target.value)}
          placeholder="Cover letter"
          value={coverLetter}
        />
        <button
          className="mt-4 rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
          disabled={state.submitting}
          onClick={apply}
          type="button"
        >
          {state.submitting ? "Submitting..." : "Apply for Job"}
        </button>
        {state.message ? <InlineMessage message={state.message} /> : null}
        {state.error && job ? (
          <InlineMessage message={state.error} error />
        ) : null}
      </div>
    </div>
  );
}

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
      } catch (error) {
        if (!cancelled) {
          setState({
            loading: false,
            action: "",
            error: extractErrorMessage(error, "Unable to load applications"),
          });
        }
        return;
      }

      if (!cancelled) setState({ loading: false, action: "", error: "" });
    }

    loadApplications();
    return () => {
      cancelled = true;
    };
  }, []);

  const withdraw = async (id) => {
    setState((current) => ({ ...current, action: id, error: "" }));
    try {
      const { data } = await api.patch(`/users/me/applications/${id}/withdraw`);
      setApplications((current) =>
        current.map((item) => (item._id === id ? data : item)),
      );
    } catch (error) {
      setState((current) => ({
        ...current,
        error: extractErrorMessage(error, "Unable to withdraw application"),
      }));
    } finally {
      setState((current) => ({ ...current, action: "" }));
    }
  };

  if (state.loading) {
    return <Panel title="Applications" message="Loading applications..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Student careers
        </p>
        <h1 className="mt-2 text-4xl font-black text-white">Applications</h1>
      </div>
      {state.error ? <InlineMessage message={state.error} error /> : null}
      <div className="space-y-3">
        {applications.length ? (
          applications.map((item) => (
            <div key={item._id} className="glass-panel rounded-lg p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="font-semibold text-white">
                    {item.job?.title || "Unknown role"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {item.job?.companyName || "Company"} -{" "}
                    {item.job?.location || "Location flexible"}
                  </p>
                  <p className="mt-2 text-sm text-blue-200">Status: {item.status}</p>
                </div>
                {item.status !== "withdrawn" ? (
                  <button
                    className="rounded-md border border-white/10 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={state.action === item._id}
                    onClick={() => withdraw(item._id)}
                    type="button"
                  >
                    {state.action === item._id ? "Withdrawing..." : "Withdraw"}
                  </button>
                ) : null}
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
        const [certResponse, learningResponse] = await Promise.all([
          api.get("/users/me/certificates"),
          api.get("/users/me/learning"),
        ]);
        if (!cancelled) {
          setCertificates(certResponse.data);
          setLearning(learningResponse.data);
        }
      } catch (loadError) {
        if (!cancelled)
          setState({
            loading: false,
            action: "",
            error: extractErrorMessage(
              loadError,
              "Unable to load certificates",
            ),
          });
        return;
      }
      if (!cancelled) setState({ loading: false, action: "", error: "" });
    }

    loadCertificates();
    return () => {
      cancelled = true;
    };
  }, []);

  const eligibleCourses = learning.filter(
    (item) =>
      item.progressPercent === 100 &&
      !certificates.some(
        (certificate) => certificate.course?._id === item.course?._id,
      ),
  );

  const generateCertificate = async (courseId) => {
    setState((current) => ({ ...current, action: courseId, error: "" }));
    try {
      const { data } = await api.post("/certificates", { courseId });
      setCertificates((current) => [data, ...current]);
    } catch (actionError) {
      setState((current) => ({
        ...current,
        error: extractErrorMessage(
          actionError,
          "Unable to generate certificate",
        ),
      }));
    } finally {
      setState((current) => ({ ...current, action: "" }));
    }
  };

  const verify = async () => {
    setState((current) => ({ ...current, error: "" }));
    try {
      const { data } = await api.get(`/certificates/${verificationId}`);
      setVerification(data);
    } catch (verifyError) {
      setVerification(null);
      setState((current) => ({
        ...current,
        error: extractErrorMessage(
          verifyError,
          "Certificate verification failed",
        ),
      }));
    }
  };

  if (state.loading)
    return <Panel title="Certificates" message="Loading certificates..." />;

  return (
    <div className="space-y-6">
      {state.error ? <InlineMessage message={state.error} error /> : null}
      <div className="glass-panel rounded-lg p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Credentials
        </p>
        <h1 className="mt-2 text-4xl font-black text-white">Certificates</h1>
        <p className="mt-3 text-slate-400">
          Generate completion certificates, verify certificate IDs, and access
          download metadata.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {eligibleCourses.map((item) => (
          <div key={item._id} className="glass-panel rounded-lg p-5">
            <h2 className="text-xl font-bold text-white">
              {item.course?.title}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Progress: {item.progressPercent}%
            </p>
            <button
              className="mt-4 rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.action === item.course?._id}
              onClick={() => generateCertificate(item.course?._id)}
              type="button"
            >
              {state.action === item.course?._id
                ? "Generating..."
                : "Generate Certificate"}
            </button>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="glass-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white">Issued Certificates</h2>
          <div className="mt-5 space-y-3">
            {certificates.length ? (
              certificates.map((certificate) => (
                <div
                  key={certificate._id}
                  className="rounded-md border border-white/10 bg-white/6 p-4"
                >
                  <p className="font-semibold text-white">
                    {certificate.course?.title || "Course"}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Certificate ID: {certificate.certificateId}
                  </p>
                  <Link
                    className="mt-3 inline-block text-sm font-semibold text-blue-200"
                    to={certificate.downloadUrl || "#"}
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
          <input
            className="mt-4 w-full rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
            onChange={(event) => setVerificationId(event.target.value)}
            placeholder="Enter certificate ID"
            value={verificationId}
          />
          <button
            className="mt-4 rounded-md border border-white/10 px-4 py-3 font-semibold text-white"
            onClick={verify}
            type="button"
          >
            Verify
          </button>
          {verification ? (
            <div className="mt-5 rounded-md border border-white/10 bg-white/6 p-4">
              <p className="font-semibold text-white">
                {verification.course?.title}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Learner: {verification.user?.name}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Issued: {new Date(verification.issuedAt).toLocaleDateString()}
              </p>
            </div>
          ) : null}
        </div>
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
  const [state, setState] = useState({
    loading: true,
    saving: false,
    error: "",
    message: "",
  });

  useEffect(() => {
    let cancelled = false;
    async function loadProfile() {
      setState({ loading: true, saving: false, error: "", message: "" });
      try {
        const [{ data: userResponse }, { data: billingResponse }] =
          await Promise.all([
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
      if (!cancelled)
        setState({ loading: false, saving: false, error: "", message: "" });
    }
    loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveProfile = async () => {
    setState((current) => ({
      ...current,
      saving: true,
      error: "",
      message: "",
    }));
    try {
      const { data } = await api.patch("/users/me", {
        name: form.name,
        avatarUrl: form.avatarUrl,
        company: { name: form.companyName, website: form.companyWebsite },
        skills: form.skillsText
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        socialLinks: {
          linkedin: form.linkedin,
          github: form.github,
        },
        portfolioLinks: form.portfolioText
          .split("\n")
          .map((link) => link.trim())
          .filter(Boolean),
      });
      setUser(data.user);
      setState((current) => ({
        ...current,
        saving: false,
        message: "Profile updated successfully.",
      }));
    } catch (saveError) {
      setState((current) => ({
        ...current,
        saving: false,
        error: extractErrorMessage(saveError, "Unable to save profile"),
      }));
    }
  };

  const changePassword = async () => {
    setState((current) => ({
      ...current,
      saving: true,
      error: "",
      message: "",
    }));
    try {
      await api.post("/users/me/change-password", {
        currentPassword: form.currentPassword,
        nextPassword: form.nextPassword,
      });
      setForm((current) => ({
        ...current,
        currentPassword: "",
        nextPassword: "",
      }));
      setState((current) => ({
        ...current,
        saving: false,
        message: "Password changed successfully.",
      }));
    } catch (passwordError) {
      setState((current) => ({
        ...current,
        saving: false,
        error: extractErrorMessage(passwordError, "Unable to change password"),
      }));
    }
  };

  if (state.loading)
    return <Panel title="Profile" message="Loading your profile..." />;
  if (!user)
    return (
      <Panel
        title="Profile"
        message={state.error || "Profile unavailable"}
        error
      />
    );

  return (
    <div className="space-y-6">
      {state.error ? <InlineMessage message={state.error} error /> : null}
      {state.message ? <InlineMessage message={state.message} /> : null}
      <div className="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        <div className="glass-panel rounded-lg p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
            Account
          </p>
          <h1 className="mt-2 text-4xl font-black text-white">
            Profile Management
          </h1>
          <div className="mt-6 grid gap-3">
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              value={form.name}
            />
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  avatarUrl: event.target.value,
                }))
              }
              placeholder="Profile image URL"
              value={form.avatarUrl}
            />
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  companyName: event.target.value,
                }))
              }
              placeholder="Company name"
              value={form.companyName}
            />
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  companyWebsite: event.target.value,
                }))
              }
              placeholder="Company website"
              value={form.companyWebsite}
            />
            <textarea
              className="min-h-24 rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  skillsText: event.target.value,
                }))
              }
              placeholder="Skills, separated by commas"
              value={form.skillsText}
            />
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  linkedin: event.target.value,
                }))
              }
              placeholder="LinkedIn URL"
              value={form.linkedin}
            />
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  github: event.target.value,
                }))
              }
              placeholder="GitHub URL"
              value={form.github}
            />
            <textarea
              className="min-h-24 rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  portfolioText: event.target.value,
                }))
              }
              placeholder="Portfolio links, one per line"
              value={form.portfolioText}
            />
            <button
              className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.saving}
              onClick={saveProfile}
              type="button"
            >
              Save Profile
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white">Security & Billing</h2>
          <div className="mt-4 space-y-3">
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              minLength={8}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  currentPassword: event.target.value,
                }))
              }
              placeholder="Current password"
              type="password"
              value={form.currentPassword}
            />
            <input
              className="rounded-md border border-white/10 bg-white/8 p-3 text-white outline-none"
              minLength={8}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  nextPassword: event.target.value,
                }))
              }
              placeholder="New password"
              type="password"
              value={form.nextPassword}
            />
            <button
              className="rounded-md border border-white/10 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.saving}
              onClick={changePassword}
              type="button"
            >
              Change Password
            </button>
          </div>
          <div className="mt-6 rounded-md border border-white/10 bg-white/6 p-4">
            <p className="font-semibold text-white">Active Plan</p>
            <p className="mt-2 text-slate-400">
              {billing.subscription?.plan || "free"}
            </p>
            <p className="mt-4 font-semibold text-white">Payments</p>
            <div className="mt-2 space-y-2 text-sm text-slate-400">
              {billing.payments.slice(0, 4).map((payment) => (
                <p key={payment._id}>
                  {payment.status} - INR {(payment.amount || 0) / 100}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Pricing() {
  const [billing, setBilling] = useState(null);
  const [state, setState] = useState({
    loading: true,
    action: "",
    error: "",
    message: "",
  });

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
            error: extractErrorMessage(
              loadError,
              "Unable to load billing history",
            ),
            message: "",
          });
        return;
      }
      if (!cancelled)
        setState({ loading: false, action: "", error: "", message: "" });
    }
    loadBilling();
    return () => {
      cancelled = true;
    };
  }, []);

  const choosePlan = async (plan) => {
    setState((current) => ({ ...current, action: plan, error: "", message: "" }));
    try {
      const { data } = await api.post("/payments/subscriptions", { plan });
      setBilling((current) => ({ ...(current || {}), subscription: data }));
      setState({
        loading: false,
        action: "",
        error: "",
        message: `${plan} plan activated successfully.`,
      });
    } catch (error) {
      setState((current) => ({
        ...current,
        action: "",
        error: extractErrorMessage(error, "Unable to update subscription"),
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Pricing
        </p>
        <h1 className="mt-2 text-4xl font-black text-white">
          Choose your SkillSphere plan
        </h1>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          [
            "free",
            "Free",
            "INR 0/month",
            "Starter dashboard, public courses, and job browsing",
          ],
          [
            "pro",
            "Pro",
            "INR 499/month",
            "AI assistant, premium learning, resume scoring, certificates",
          ],
          [
            "enterprise",
            "Enterprise",
            "INR 1999/month",
            "Approvals, analytics, teams, moderation, support",
          ],
        ].map(([plan, name, price, detail]) => (
          <article key={name} className="glass-panel lift-card rounded-lg p-6">
            <h2 className="text-2xl font-bold">{name}</h2>
            <p className="mt-4 text-3xl font-black">{price}</p>
            <p className="mt-3 min-h-12 text-slate-400">{detail}</p>
            <button
              className="mt-5 w-full rounded-md border border-white/10 px-4 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.action === plan}
              onClick={() => choosePlan(plan)}
              type="button"
            >
              {state.action === plan ? "Updating..." : "Choose Plan"}
            </button>
          </article>
        ))}
      </div>
      {state.message ? <InlineMessage message={state.message} /> : null}
      <div className="glass-panel rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white">Payment History</h2>
        {state.loading ? (
          <p className="mt-4 text-slate-400">Loading payment history...</p>
        ) : null}
        {state.error ? <InlineMessage message={state.error} error /> : null}
        {!state.loading && !state.error ? (
          <div className="mt-4 space-y-3">
            {(billing?.payments || []).length ? (
              billing.payments.map((payment) => (
                <div
                  key={payment._id}
                  className="rounded-md border border-white/10 bg-white/6 p-4"
                >
                  <p className="font-semibold text-white">{payment.status}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    INR {(payment.amount || 0) / 100} -{" "}
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-slate-400">No payments recorded yet.</p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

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
      {" "}
      <Icon className="text-violet-300" size={18} />
      <div className="mt-3 prose prose-invert max-w-none text-slate-300">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>
    </div>
  );
}

function CollectionPage({ title, endpoint, empty, renderItem }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data } = await api.get(endpoint);
        if (!cancelled) setItems(data);
      } catch (loadError) {
        if (!cancelled)
          setError(
            extractErrorMessage(
              loadError,
              `Unable to load ${title.toLowerCase()}`,
            ),
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [endpoint, title]);

  if (loading)
    return (
      <Panel title={title} message={`Loading ${title.toLowerCase()}...`} />
    );
  if (error) return <Panel title={title} message={error} error />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Student careers
        </p>
        <h1 className="mt-2 text-4xl font-black text-white">{title}</h1>
      </div>
      <div className="space-y-3">
        {items.length ? (
          items.map((item) => (
            <div key={item._id} className="glass-panel rounded-lg p-5">
              {renderItem(item)}
            </div>
          ))
        ) : (
          <Panel title={title} message={empty} />
        )}
      </div>
    </div>
  );
}

function Panel({ title, message, error = false }) {
  return (
    <div className="glass-panel rounded-lg p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
        {title}
      </p>
      <p className={`mt-3 ${error ? "text-red-100" : "text-slate-300"}`}>
        {message}
      </p>
    </div>
  );
}

function InlineMessage({ message, error = false }) {
  return (
    <div
      className={`rounded-md px-3 py-2 text-sm ${error ? "border border-red-400/30 bg-red-500/10 text-red-100" : "border border-emerald-400/30 bg-emerald-500/10 text-emerald-100"}`}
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

