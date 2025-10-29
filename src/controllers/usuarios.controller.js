import { pool } from '../db.js';

export const obtenerUsuarios = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM usuarios');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const crearUsuario = async (req, res) => {
  try {
    const { nombre, email, telefono } = req.body;

    if (!nombre || !email) {
      return res.status(400).json({ error: 'Nombre y correo son obligatorios.' });
    }

    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, email, telefono) VALUES (?, ?, ?)',
      [nombre, email, telefono]
    );

    res.status(201).json({ mensaje: 'Usuario creado correctamente', id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
