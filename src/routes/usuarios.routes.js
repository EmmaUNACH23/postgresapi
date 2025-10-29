import { Router } from 'express';
import { obtenerUsuarios, crearUsuario } from '../controllers/usuarios.controller.js';

const router = Router();

router.get('/', obtenerUsuarios);
router.post('/', crearUsuario);

export default router;