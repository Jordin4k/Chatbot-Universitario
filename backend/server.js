import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/authRoutes.js'
import conversationRoutes from './routes/conversationRoutes.js'
import { db } from './config/config.js'
const app = express()
const PORT = process.env.PORT

app.use(cors())
app.use(express.json())









app.use('/auth', authRoutes)

app.use('/conversations', conversationRoutes)










app.get('/health', (req, res) => {

  res.json({ status: 'ok', mensaje: 'API funcionando correctamente exitosamente xdaaaaaa' })
})


app.listen(PORT, () => console.log(`API corriendo en puerto ${PORT}`))