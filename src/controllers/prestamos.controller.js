import { pool } from '../db.js';

export const crearPrestamo = async (req, res) => {
  const { usuario_id, libro_id } = req.body;

  if (!usuario_id || !libro_id) {
    return res.status(400).json({ error: 'Faltan datos del préstamo.' });
  }

  try {
    const [libro] = await pool.query('SELECT copias_disponibles FROM libros WHERE id = ?', [libro_id]);
    if (!libro.length) return res.status(404).json({ error: 'Libro no encontrado.' });
    if (libro[0].copias_disponibles <= 0) return res.status(400).json({ error: 'No hay copias disponibles.' });

    const [activos] = await pool.query(
      'SELECT COUNT(*) AS total FROM prestamos WHERE usuario_id = ? AND estado = "activo"',
      [usuario_id]
    );
    if (activos[0].total >= 3) return res.status(400).json({ error: 'El usuario ya tiene 3 préstamos activos.' });

    const fechaPrestamo = new Date();
    const fechaDevolucionEsperada = new Date();
    fechaDevolucionEsperada.setDate(fechaPrestamo.getDate() + 10);

    await pool.query(
      `INSERT INTO prestamos (usuario_id, libro_id, fecha_prestamo, fecha_devolucion_esperada, estado)
       VALUES (?, ?, ?, ?, 'activo')`,
      [usuario_id, libro_id, fechaPrestamo, fechaDevolucionEsperada]
    );

    await pool.query('UPDATE libros SET copias_disponibles = copias_disponibles - 1 WHERE id = ?', [libro_id]);

    res.status(201).json({ mensaje: 'Préstamo creado correctamente.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const devolverLibro = async (req, res) => {
  const { id } = req.params;

  try {
    const [prestamo] = await pool.query('SELECT * FROM prestamos WHERE id = ?', [id]);
    if (!prestamo.length) return res.status(404).json({ error: 'Préstamo no encontrado.' });

    if (prestamo[0].estado !== 'activo') {
      return res.status(400).json({ error: 'Este préstamo ya fue devuelto o está vencido.' });
    }

    await pool.query(
      'UPDATE prestamos SET estado = "devuelto", fecha_devolucion_real = NOW() WHERE id = ?',
      [id]
    );

    await pool.query('UPDATE libros SET copias_disponibles = copias_disponibles + 1 WHERE id = ?', [
      prestamo[0].libro_id,
    ]);

    res.json({ mensaje: 'Libro devuelto correctamente.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const prestamosActivos = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM prestamos WHERE estado = "activo"');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const prestamosVencidos = async (req, res) => {
  try {
    await pool.query(
      `UPDATE prestamos 
       SET estado = 'vencido' 
       WHERE estado = 'activo' AND fecha_devolucion_esperada < CURDATE()`
    );

    const [rows] = await pool.query('SELECT * FROM prestamos WHERE estado = "vencido"');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const historialUsuario = async (req, res) => {
  const { usuario_id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM prestamos WHERE usuario_id = ?', [usuario_id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
