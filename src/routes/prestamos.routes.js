import { Router } from 'express';
import {
  crearPrestamo,
  devolverLibro,
  prestamosActivos,
  prestamosVencidos,
  historialUsuario
} from '../controllers/prestamos.controller.js';

const router = Router();

router.post('/', crearPrestamo);
router.put('/:id/devolver', devolverLibro);
router.get('/activos', prestamosActivos);
router.get('/vencidos', prestamosVencidos);
router.get('/usuario/:usuario_id', historialUsuario);

export default router;