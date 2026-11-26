
const { pool } = require('../config/database');

// Get the logged-in student's profile
async function getMyProfile(req, res, next) {
  try {
    const studentId = req.studentId;

    const [students] = await pool.execute(
      `SELECT
         student_id,
         full_name,
         email,
         current_standard,
         account_status,
         created_at
       FROM students
       WHERE student_id = ?
       LIMIT 1`,
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found.'
      });
    }

    const student = students[0];

    return res.status(200).json({
      success: true,
      message: 'Student profile retrieved successfully.',
      student: {
        student_id: student.student_id,
        full_name: student.full_name,
        email: student.email,
        current_standard: `${student.current_standard}th`,
        account_status: student.account_status,
        created_at: student.created_at
      }
    });

  } catch (error) {
    next(error);
  }
}

// Update the logged-in student's standard
async function updateMyStandard(req, res, next) {
  let connection;

  try {
    const studentId = req.studentId;
    const standard = Number(req.body.standard);

    if (![10, 11, 12].includes(standard)) {
      return res.status(400).json({
        success: false,
        message: 'Standard must be 10, 11, or 12.'
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [students] = await connection.execute(
      `SELECT current_standard
       FROM students
       WHERE student_id = ?
       FOR UPDATE`,
      [studentId]
    );

    if (students.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Student not found.'
      });
    }

    const oldStandard = Number(students[0].current_standard);

    if (oldStandard === standard) {
      await connection.rollback();
      return res.status(200).json({
        success: true,
        message: 'You are already enrolled in this standard.'
      });
    }

    await connection.execute(
      `UPDATE student_standard_history
       SET ended_at = NOW(), is_current = 0
       WHERE student_id = ? AND is_current = 1`,
      [studentId]
    );

    await connection.execute(
      `INSERT INTO student_standard_history
       (student_id, standard, started_at, is_current)
       VALUES (?, ?, NOW(), 1)`,
      [studentId, standard]
    );

    await connection.execute(
      `UPDATE students
       SET current_standard = ?, updated_at = NOW()
       WHERE student_id = ?`,
      [standard, studentId]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Student standard updated successfully.',
      previous_standard: `${oldStandard}th`,
      current_standard: `${standard}th`
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    next(error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

module.exports = { getMyProfile, updateMyStandard };
