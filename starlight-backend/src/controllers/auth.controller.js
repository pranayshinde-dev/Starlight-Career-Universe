
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Generate JWT token
function generateToken(studentId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign(
    { sub: String(studentId) },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

// Register a new student
async function registerStudent(req, res, next) {
  let connection;
  let transactionStarted = false;

  try {
    const { full_name, email, password, standard } = req.body;

    // Validate required fields
    if (
      typeof full_name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      standard === undefined ||
      standard === null
    ) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.'
      });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Validate name and email
    if (
      !cleanName ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid name and email address.'
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.'
      });
    }

    // Convert standard into numeric value
    const standardMap = {
      '10': 10,
      '10th': 10,
      '11': 11,
      '11th': 11,
      '12': 12,
      '12th': 12
    };

    const cleanStandard = standardMap[String(standard).trim().toLowerCase()];

    if (!cleanStandard) {
      return res.status(400).json({
        success: false,
        message: 'Standard must be 10th, 11th, or 12th.'
      });
    }

    connection = await pool.getConnection();

    // Check for existing email
    const [existingStudents] = await connection.execute(
      'SELECT student_id FROM students WHERE email = ? LIMIT 1',
      [cleanEmail]
    );

    if (existingStudents.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Start transaction
    await connection.beginTransaction();
    transactionStarted = true;

    // Insert student
    const [result] = await connection.execute(
      `INSERT INTO students
       (full_name, email, password_hash, current_standard)
       VALUES (?, ?, ?, ?)`,
      [cleanName, cleanEmail, passwordHash, cleanStandard]
    );

    const studentId = result.insertId;

    // Save initial standard history
    await connection.execute(
      `INSERT INTO student_standard_history
       (student_id, standard, started_at, is_current)
       VALUES (?, ?, NOW(), 1)`,
      [studentId, cleanStandard]
    );

    await connection.commit();
    transactionStarted = false;

    const token = generateToken(studentId);

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      token,
      student: {
        student_id: studentId,
        full_name: cleanName,
        email: cleanEmail,
        current_standard: `${cleanStandard}th`
      }
    });

  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback().catch(() => {});
    }

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    next(error);

  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// Login an existing student
async function loginStudent(req, res, next) {
  let connection;

  try {
    const { email, password } = req.body;

    // Validate input
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    connection = await pool.getConnection();

    const cleanEmail = email.trim().toLowerCase();

    // Find student
    const [students] = await connection.execute(
      `SELECT student_id, full_name, email, password_hash,
              current_standard, account_status
       FROM students
       WHERE email = ?
       LIMIT 1`,
      [cleanEmail]
    );

    if (students.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const student = students[0];

    // Check account status
    if (student.account_status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Your account is not active.'
      });
    }

    // Compare password
    const passwordMatch = await bcrypt.compare(
      password,
      student.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Record the time of a successful login. Failed logins never update this field.
    await connection.execute(
      'UPDATE students SET last_login = NOW() WHERE student_id = ?',
      [student.student_id]
    );

    // Generate token
    const token = generateToken(student.student_id);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      student: {
        student_id: student.student_id,
        full_name: student.full_name,
        email: student.email,
        current_standard: `${student.current_standard}th`
      }
    });

  } catch (error) {
    next(error);

  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// Export controller functions
module.exports = {
  registerStudent,
  loginStudent
};
