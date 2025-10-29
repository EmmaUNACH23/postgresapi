import { pool } from '../db.js';

export const obtenerLibros = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM libros');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const crearLibro = async (req, res) => {
  try {
    const { titulo, autor, isbn, año, categoria, copias_disponibles, copias_totales } = req.body;

    if (!titulo || !autor || !isbn || !año || !categoria) {
      return res.status(400).json({ error: 'Faltan campos obligatorios.' });
    }

    const [result] = await pool.query(
      `INSERT INTO libros (titulo, autor, isbn, año, categoria, copias_disponibles, copias_totales)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [titulo, autor, isbn, año, categoria, copias_disponibles, copias_totales]
    );

    res.status(201).json({ mensaje: 'Libro registrado correctamente', id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
