import { Router } from 'express'
import { startConversation, getConversationByCedula, getMessagesByConversationId, continueConversation } from '../controllers/conversationController.js'
import { verificarToken } from '../middlewares/authMiddleware.js'

const router = Router()




router.post('/', verificarToken, startConversation)
router.get("/", verificarToken, getConversationByCedula)
router.post("/:id/messages", verificarToken ,continueConversation)
router.get('/:id/messages', verificarToken, getMessagesByConversationId)

export default router