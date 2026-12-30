import jwt from 'jsonwebtoken'

export const verificarToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader) {
      return res.status(401).json({
        mensaje: 'Token requerido'
      })
    } if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        mensaje: 'Formato de token inválido'
      })
    }

    const token = authHeader.split(' ')[1]

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )
    req.usuario = {
      cedula: decoded.cedula,
    }
    next()

  } catch (error) {
    console.log(error)
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        mensaje: 'Token expirado'
      })
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        mensaje: 'Token inválido'
      })
    }
  }
}