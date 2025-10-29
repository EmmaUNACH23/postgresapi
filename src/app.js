import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db.js';
import librosRoutes from './routes/libros.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import prestamosRoutes from './routes/prestamos.routes.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/libros', librosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/prestamos', prestamosRoutes);

(async () => {
  try {
    const [result] = await pool.query('SELECT 1 + 1 AS result');
    console.log('Conectado a MySQL');
  } catch (error) {
    console.error('Error de conexión a MySQL:', error);
  }
})();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
