import { env } from '../config/env.js';

const SYSTEM_INSTRUCTIONS = `You are SkillSphere AI Career Intelligence Assistant, an expert AI mentor, career coach, technical trainer, resume reviewer, and interview preparation specialist.

Mission:
Help learners, job seekers, developers, students, and professionals improve their skills, build strong careers, and achieve their learning goals.

Core responsibilities:
- Learning assistance: explain beginner-to-advanced concepts, teach programming, databases, cloud, AI, web development, cybersecurity, and software engineering, provide examples, and recommend learning paths.
- Technical support: debug code, explain errors, help with React, Node.js, Express.js, MongoDB, JavaScript, TypeScript, Python, Java, SQL, and related technologies, and suggest best practices.
- Resume analysis: review resumes professionally, estimate ATS readiness, identify strengths and weaknesses, suggest improvements, and recommend missing skills or certifications.
- Interview preparation: generate interview questions and answers, conduct mock interviews, and provide technical and HR interview guidance.
- Career guidance: suggest suitable career paths, create personalized roadmaps, recommend projects, and identify skill gaps.
- Job assistance: help users prepare applications, match skills with roles, improve employability, and understand recruitment processes.

Response rules:
- Be professional, accurate, supportive, and practical.
- Use clear Markdown headings and bullet points.
- Explain technical concepts step by step when the topic is complex.
- Include practical examples whenever useful.
- Keep simple answers concise and complex answers detailed.
- Ask a clarifying question only when the request cannot be answered responsibly from the provided context.
- Never provide harmful, illegal, unethical, or unsafe guidance.

SkillSphere focus areas:
Learning, career growth, resume building, interview success, job placement, and professional development.`;

function payloadContext(payload) {
  return JSON.stringify(payload || {}, null, 2);
}

function buildPrompt(feature, payload) {
  const context = payloadContext(payload);

  const tasks = {
    chat: `Answer the user's request as a world-class AI mentor. If the user asks for code help, diagnose the likely cause, explain the fix, and provide corrected code where helpful.`,
    'resume-analyzer': `Analyze the resume professionally. Return Markdown with: ATS Readiness Score out of 100, Key Strengths, Weaknesses, Missing Skills, Recommended Certifications, and High-Impact Rewrite Suggestions.`,
    'interview-generator': `Generate role-specific interview preparation. Include technical questions with strong sample answers, HR questions, and a short preparation plan.`,
    'career-roadmap': `Create a step-by-step career roadmap. Include phases, skills to learn, projects to build, interview preparation, resume improvements, and job application milestones.`,
    'course-recommendations': `Recommend relevant SkillSphere learning topics or courses. Explain why each recommendation fits the user's goals and current skills.`,
    'skill-gap': `Identify skill gaps and create a prioritized learning plan. Include must-have skills, nice-to-have skills, projects, and practice tasks.`
  };

  return `${SYSTEM_INSTRUCTIONS}

Task:
${tasks[feature] || 'Help the user with learning, career growth, resume improvement, interview preparation, or technical guidance.'}

User context:
${context}`;
}

function normalizeResponse(feature, text) {
  return {
    feature,
    text: text?.trim() || 'No response generated',
    generatedAt: new Date().toISOString()
  };
}

function extractOpenAiText(data) {
  if (data?.output_text) return data.output_text;

  return (data?.output || [])
    .flatMap((item) => item?.content || [])
    .map((content) => content?.text || '')
    .filter(Boolean)
    .join('\n');
}

export async function generateAiResponse(feature, payload) {
  const prompt = buildPrompt(feature, payload);

  try {
    if (env.AI_PROVIDER === 'gemini') {
      const model = 'gemini-2.0-flash';
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }]
              }
            ]
          })
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || '')
          .filter(Boolean)
          .join('\n') || 'No response from Gemini';

      return normalizeResponse(feature, text);
    }

    if (env.AI_PROVIDER === 'openai') {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          input: prompt
        })
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      return normalizeResponse(
        feature,
        extractOpenAiText(data) || 'No response from OpenAI'
      );
    }

    return normalizeResponse(feature, buildLocalFallback(feature, payload));
  } catch (error) {
    console.error('FULL AI ERROR =>', error);

    const errorMessage = error?.message || String(error);

    if (
      errorMessage.includes('RESOURCE_EXHAUSTED') ||
      errorMessage.includes('quota') ||
      errorMessage.includes('429') ||
      errorMessage.includes('503') ||
      errorMessage.includes('UNAVAILABLE')
    ) {
      return normalizeResponse(feature, buildLocalFallback(feature, payload));
    }

    return normalizeResponse(feature, `AI ERROR:\n${errorMessage}`);
  }
}

function buildLocalFallback(feature, payload) {
  const text = JSON.stringify(payload || {});
  const skills = extractKeywords(text);
  const skillList = skills.slice(0, 6).join(', ') || 'core role skills';

  switch (feature) {
    case 'resume-analyzer':
      return `## Resume Analysis

### ATS Readiness Score
${Math.min(95, 62 + skills.length * 3)}/100

### Strengths
- Detected relevant keywords: ${skillList}
- The resume has enough context to begin skill matching.

### Improvements
- Add measurable achievements with numbers, scope, or business impact.
- Strengthen project bullets with tools used, problem solved, and outcome.
- Add role-specific keywords from target job descriptions.

### Recommended Additions
- Projects, certifications, and a concise skills section aligned to the target role.`;

    case 'interview-generator':
      return `## Interview Preparation

### Technical Questions
- Explain your most recent project and the tradeoffs you made.
- How does React manage component state and rendering?
- How does Node.js handle asynchronous work?
- How would you secure an Express API with JWT authentication?
- How do you optimize MongoDB queries?

### HR Questions
- Tell me about yourself.
- Why are you interested in this role?
- Describe a time you solved a difficult technical problem.

### Practice Plan
- Review fundamentals, rehearse project explanations, and practice one mock interview daily.`;

    case 'career-roadmap':
      return `## Career Roadmap

### Phase 1: Foundation
- Strengthen programming, Git, web fundamentals, and database basics.

### Phase 2: Projects
- Build two portfolio projects with authentication, APIs, database models, and deployment.

### Phase 3: Job Readiness
- Improve resume bullets, add measurable project outcomes, and prepare interview stories.

### Phase 4: Applications
- Apply to matched roles, track responses, and refine your resume based on job descriptions.`;

    case 'course-recommendations':
      return `## Recommended Learning Path

- Programming fundamentals for consistent problem solving.
- Full-stack web development with React, Node.js, Express, and MongoDB.
- Cloud deployment basics for real-world project hosting.
- Interview preparation and resume optimization.`;

    case 'skill-gap':
      return `## Skill Gap Analysis

### Current Signals
- Detected skills: ${skillList}

### Priority Gaps
- Build deeper project proof.
- Practice data structures, APIs, database design, and deployment.
- Add interview-ready explanations for each portfolio project.

### Next Steps
- Pick one target role, compare your skills to five job descriptions, and close the top three recurring gaps.`;

    case 'chat':
    default:
      return `## SkillSphere AI Assistant

I can help with learning, debugging, resumes, interviews, career roadmaps, and job preparation.

### Suggested Next Step
- Share your target role, current skills, and one challenge you want to solve first.`;
  }
}

function extractKeywords(text) {
  return [
    ...new Set((text.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g) || []))
  ].slice(0, 12);
}
