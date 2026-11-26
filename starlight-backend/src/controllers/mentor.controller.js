
const { pool } = require('../config/database');

function safeJson(value) {
  if (value == null) return null;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];

  return history.slice(-8).flatMap((item) => {
    if (
      !item ||
      !['user', 'assistant'].includes(item.role) ||
      typeof item.content !== 'string'
    ) return [];

    const content = item.content.trim().slice(0, 1500);
    return content ? [{ role: item.role, content }] : [];
  });
}

function detectVisualRequest(message) {
  const text = message.toLowerCase();

  const imageRequested =
    /\b(generate|create|draw|make)\b.*\b(image|picture|illustration|photo)\b/.test(text) ||
    /\b(image|picture|illustration)\b.*\b(generate|create|draw)\b/.test(text);

  const flowchartRequested =
    /\b(flowchart|flow chart|diagram|process diagram)\b/.test(text);

  return { imageRequested, flowchartRequested };
}

async function getStudentContext(studentId, standard) {
  try {
    const [rows] = await pool.execute(
      `SELECT current_stage, interest_scores, selected_interest,
              selected_career_name, aptitude_result, skill_result,
              analysis_result, learning_path
       FROM student_career_workflows
       WHERE student_id = ? AND standard_snapshot = ? AND status = 'active'
       ORDER BY workflow_id DESC LIMIT 1`,
      [studentId, standard]
    );

    if (!rows.length) return null;

    const row = rows[0];
    const learningPath = safeJson(row.learning_path);

    return {
      current_stage: row.current_stage,
      interest_scores: safeJson(row.interest_scores),
      selected_interest: row.selected_interest,
      selected_career: row.selected_career_name,
      aptitude_result: safeJson(row.aptitude_result),
      career_knowledge_result: safeJson(row.skill_result),
      analysis_summary: safeJson(row.analysis_result),
      roadmap_title: learningPath?.title || null
    };
  } catch (error) {
    if (
      error.code === 'ER_NO_SUCH_TABLE' ||
      error.code === 'ER_BAD_FIELD_ERROR'
    ) return null;

    throw error;
  }
}

async function chatWithNova(req, res, next) {
  try {
    const message =
      typeof req.body?.message === 'string'
        ? req.body.message.trim()
        : '';

    if (!message || message.length > 1500) {
      return res.status(400).json({
        success: false,
        message: 'Write a message of up to 1,500 characters.'
      });
    }

    const aiServiceUrl = (process.env.AI_SERVICE_URL || '')
      .replace(/\/+$/, '');

    const serviceToken = process.env.AI_SERVICE_TOKEN || '';

    if (!aiServiceUrl || !serviceToken) {
      return res.status(503).json({
        success: false,
        message: 'Nova AI service is not configured. Set AI_SERVICE_URL and AI_SERVICE_TOKEN.'
      });
    }

    const [students] = await pool.execute(
      `SELECT student_id, current_standard, account_status
       FROM students WHERE student_id = ? LIMIT 1`,
      [req.studentId]
    );

    if (!students.length || students[0].account_status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Your Starlight account is not active.'
      });
    }

    const currentStudent = students[0];

    const studentWorkflow = await getStudentContext(
      req.studentId,
      Number(currentStudent.current_standard)
    );

    const clientContext =
      req.body?.context && typeof req.body.context === 'object'
        ? req.body.context
        : {};

    const visualRequest = detectVisualRequest(message);

    const allowedContext = {
      page: typeof clientContext.page === 'string'
        ? clientContext.page.slice(0, 60)
        : 'Home',

      selected_career: typeof clientContext.selectedCareer === 'string'
        ? clientContext.selectedCareer.slice(0, 100)
        : studentWorkflow?.selected_career || null,

      current_activity: typeof clientContext.currentActivity === 'string'
        ? clientContext.currentActivity.slice(0, 180)
        : studentWorkflow?.current_stage || null
    };

    const upstream = await fetch(`${aiServiceUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Starlight-Service-Token': serviceToken
      },
      body: JSON.stringify({
        message,
        history: cleanHistory(req.body?.history),

        response_preferences: {
          style: 'short',
          language: 'match_user',
          answer_format: 'simple_points',
          default_points: '3_to_6',
          use_examples: true,
          avoid_unnecessary_long_explanations: true,
          include_flowchart: visualRequest.flowchartRequested,
          generate_image: visualRequest.imageRequested,
          automatic_visual_selection: true
        },
        response_preferences: req.body?.response_preferences || {},

        student_context: {
          standard: `${currentStudent.current_standard}th`,
          workflow: studentWorkflow
        },

        page_context: allowedContext
      }),
      signal: AbortSignal.timeout(180000)
    });

    const payload = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      return res.status(upstream.status === 503 ? 503 : 502).json({
        success: false,
        message:
          payload.detail ||
          payload.message ||
          'Nova could not reach the career knowledge service. Please try again.'
      });
    }

    return res.status(200).json({
      success: true,
      reply: String(payload.reply || 'I could not prepare an answer. Please try again.'),
      sources: Array.isArray(payload.sources) ? payload.sources : [],

      // Optional visual fields returned by the AI service
      image_url: typeof payload.image_url === 'string'
        ? (payload.image_url.startsWith('/')
            ? `${aiServiceUrl}${payload.image_url}`
            : payload.image_url)
        : null,

      image_error: typeof payload.image_error === 'string'
        ? payload.image_error
        : null,

      flowchart: payload.flowchart || null,

      visual_type: payload.visual_type || (
        payload.image_url
          ? 'image'
          : payload.flowchart
            ? 'flowchart'
            : 'text'
      )
    });

  } catch (error) {
    if (
      error.name === 'TimeoutError' ||
      error.name === 'AbortError'
    ) {
      return res.status(504).json({
        success: false,
        message: 'Nova is taking too long to respond. Please try again.'
      });
    }

    next(error);
  }
}

module.exports = { chatWithNova };
