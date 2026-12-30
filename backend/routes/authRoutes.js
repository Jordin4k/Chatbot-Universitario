import { Router } from 'express'
import { login, authRegister } from '../controllers/authController.js'

const router = Router()

router.post('/login', login)
router.post('/register', authRegister);
export default router