function notFound(_req, res) {
  res.status(404).json({
    success: false,
    message: 'API route not found'
  });
}

function errorHandler(error, _req, res, _next) {
  // Log full details only on the server; never expose SQL credentials or stack traces.
  console.error('[API error]', error.message);

  if (error.code === 'ER_NO_SUCH_TABLE') {
    return res.status(503).json({
      success: false,
      code: 'WORKFLOW_MIGRATION_REQUIRED',
      message: 'Career journey tables are not installed yet. Run starlight-backend/migrations_001_career_workflow.sql in Railway MySQL.'
    });
  }

  if (error.code === 'ER_BAD_FIELD_ERROR') {
    return res.status(503).json({
      success: false,
      code: 'DATABASE_SCHEMA_OUTDATED',
      message: 'The database schema needs an update before this feature can be used.'
    });
  }

  res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred'
  });
}

module.exports = { notFound, errorHandler };
