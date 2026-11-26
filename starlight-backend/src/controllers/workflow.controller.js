const { pool } = require('../config/database');

const STAGES = new Set([
  'interests', 'suggestions', 'career', 'aptitude', 'skills',
  'analysis', 'reality', 'roadmap', 'learning'
]);
const JSON_FIELDS = new Set([
  'interest_answers', 'interest_scores', 'suggested_careers',
  'aptitude_answers', 'aptitude_result', 'skill_answers', 'skill_result',
  'analysis_result', 'reality_check', 'learning_path'
]);
const STRING_FIELDS = new Set([
  'selected_interest', 'selected_career_slug', 'selected_career_name'
]);

function parseJson(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return null; }
}

function serializeWorkflow(row) {
  if (!row) return null;
  const result = { ...row };
  for (const field of JSON_FIELDS) result[field] = parseJson(row[field]);
  return result;
}

async function getStudentStandard(studentId, connection = pool) {
  const [rows] = await connection.execute(
    'SELECT current_standard FROM students WHERE student_id = ? LIMIT 1',
    [studentId]
  );
  if (!rows.length) return null;
  return Number(rows[0].current_standard);
}

async function getActiveWorkflow(studentId, standard, connection = pool) {
  const [rows] = await connection.execute(
    `SELECT * FROM student_career_workflows
     WHERE student_id = ? AND standard_snapshot = ? AND status = 'active'
     ORDER BY workflow_id DESC LIMIT 1`,
    [studentId, standard]
  );
  return rows[0] || null;
}

async function getMyWorkflow(req, res, next) {
  try {
    const standard = await getStudentStandard(req.studentId);
    if (!standard) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }
    const workflow = await getActiveWorkflow(req.studentId, standard);
    if (!workflow) {
      return res.status(200).json({ success: true, workflow: null, activities: [], current_standard: `${standard}th` });
    }
    const [activities] = await pool.execute(
      `SELECT module_key, status, lesson_completed, resource_opened,
              quiz_score, quiz_total, attempt_count, feedback_json,
              completed_at, updated_at
       FROM student_workflow_activities
       WHERE workflow_id = ? AND student_id = ?
       ORDER BY activity_id`,
      [workflow.workflow_id, req.studentId]
    );
    return res.status(200).json({
      success: true,
      workflow: serializeWorkflow(workflow),
      activities: activities.map((item) => ({ ...item, feedback_json: parseJson(item.feedback_json) })),
      current_standard: `${standard}th`
    });
  } catch (error) {
    next(error);
  }
}

async function saveMyWorkflow(req, res, next) {
  let connection;
  try {
    const studentId = req.studentId;
    const body = req.body || {};
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const standard = await getStudentStandard(studentId, connection);
    if (!standard) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    let workflow = await getActiveWorkflow(studentId, standard, connection);
    if (!workflow) {
      await connection.execute(
        `UPDATE student_career_workflows SET status = 'archived'
         WHERE student_id = ? AND status = 'active'`,
        [studentId]
      );
      const [created] = await connection.execute(
        `INSERT INTO student_career_workflows
          (student_id, standard_snapshot, current_stage)
         VALUES (?, ?, 'interests')`,
        [studentId, standard]
      );
      workflow = { workflow_id: created.insertId };
    }

    const updates = [];
    const values = [];
    if (Object.prototype.hasOwnProperty.call(body, 'current_stage')) {
      if (!STAGES.has(body.current_stage)) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'Invalid workflow stage.' });
      }
      updates.push('current_stage = ?');
      values.push(body.current_stage);
    }
    for (const field of JSON_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        const value = body[field] === null ? null : JSON.stringify(body[field]);
        updates.push(`${field} = ?`);
        values.push(value);
      }
    }
    for (const field of STRING_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        const value = body[field] === null ? null : String(body[field]).trim().slice(0, field === 'selected_career_name' ? 160 : 120);
        updates.push(`${field} = ?`);
        values.push(value || null);
      }
    }

    if (updates.length) {
      values.push(workflow.workflow_id, studentId);
      await connection.execute(
        `UPDATE student_career_workflows SET ${updates.join(', ')}, updated_at = NOW()
         WHERE workflow_id = ? AND student_id = ?`,
        values
      );
    }

    const [rows] = await connection.execute(
      'SELECT * FROM student_career_workflows WHERE workflow_id = ? AND student_id = ? LIMIT 1',
      [workflow.workflow_id, studentId]
    );
    await connection.commit();
    return res.status(200).json({ success: true, message: 'Career journey saved.', workflow: serializeWorkflow(rows[0]) });
  } catch (error) {
    if (connection) await connection.rollback().catch(() => {});
    next(error);
  } finally {
    if (connection) connection.release();
  }
}

async function saveActivity(req, res, next) {
  try {
    const studentId = req.studentId;
    const { module_key, status, lesson_completed, resource_opened, quiz_score, quiz_total, feedback } = req.body || {};
    const allowedStatuses = new Set(['not_started', 'in_progress', 'needs_improvement', 'ready', 'completed']);
    if (typeof module_key !== 'string' || !/^[a-z0-9_-]{2,100}$/i.test(module_key)) {
      return res.status(400).json({ success: false, message: 'A valid module key is required.' });
    }
    if (status !== undefined && !allowedStatuses.has(status)) {
      return res.status(400).json({ success: false, message: 'Invalid activity status.' });
    }
    const standard = await getStudentStandard(studentId);
    if (!standard) return res.status(404).json({ success: false, message: 'Student profile not found.' });
    const workflow = await getActiveWorkflow(studentId, standard);
    if (!workflow) return res.status(409).json({ success: false, message: 'Start your career journey before saving learning progress.' });

    const score = quiz_score === undefined || quiz_score === null ? null : Number(quiz_score);
    const total = quiz_total === undefined || quiz_total === null ? null : Number(quiz_total);
    if (score !== null && (!Number.isInteger(score) || score < 0 || total === null || !Number.isInteger(total) || total < 1 || score > total)) {
      return res.status(400).json({ success: false, message: 'Quiz score is invalid.' });
    }

    await pool.execute(
      `INSERT INTO student_workflow_activities
        (workflow_id, student_id, module_key, status, lesson_completed,
         resource_opened, quiz_score, quiz_total, attempt_count, feedback_json, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, IF(? IS NOT NULL, 1, 0), ?, IF(? = 'completed', NOW(), NULL))
       ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         lesson_completed = GREATEST(lesson_completed, VALUES(lesson_completed)),
         resource_opened = GREATEST(resource_opened, VALUES(resource_opened)),
         quiz_score = COALESCE(VALUES(quiz_score), quiz_score),
         quiz_total = COALESCE(VALUES(quiz_total), quiz_total),
         attempt_count = attempt_count + IF(VALUES(quiz_score) IS NOT NULL, 1, 0),
         feedback_json = COALESCE(VALUES(feedback_json), feedback_json),
         completed_at = IF(VALUES(status) = 'completed', NOW(), completed_at),
         updated_at = NOW()`,
      [workflow.workflow_id, studentId, module_key, status || 'in_progress', lesson_completed ? 1 : 0,
        resource_opened ? 1 : 0, score, total, score, feedback === undefined ? null : JSON.stringify(feedback), status || 'in_progress']
    );
    const [rows] = await pool.execute(
      `SELECT module_key, status, lesson_completed, resource_opened,
              quiz_score, quiz_total, attempt_count, feedback_json, completed_at
       FROM student_workflow_activities
       WHERE workflow_id = ? AND student_id = ? AND module_key = ? LIMIT 1`,
      [workflow.workflow_id, studentId, module_key]
    );
    const activity = rows[0];
    activity.feedback_json = parseJson(activity.feedback_json);
    return res.status(200).json({ success: true, message: 'Learning progress saved.', activity });
  } catch (error) {
    next(error);
  }
}

module.exports = { getMyWorkflow, saveMyWorkflow, saveActivity };
