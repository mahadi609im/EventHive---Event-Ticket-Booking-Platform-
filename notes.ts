app.get('/api/v1/auth/signup', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT * FROM users
    `);

    res.status(200).json({
      success: true,
      message: 'Users Retrieved successfully',
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
});

app.get('/api/v1/auth/signup/:id', async (req: Request, res: Response) => {
  const { id } = await req.params;

  const result = await pool.query(
    `
    SELECT * FROM users
    WHERE id = $1
  `,
    [id],
  );

  try {
    res.status(200).json({
      success: true,
      message: 'Users Retrieved successfully',
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
});
