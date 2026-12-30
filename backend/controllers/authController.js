import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { usuarios } from '../services/usuarioService.js'

export const login = async (req, res) => {
  try {

    const { cedula, password } = req.body
    if (!cedula || !password) {
      return res.status(400).json({
        mensaje: 'Cédula y contraseña son requeridas'
      });
    }
    const usuario = await usuarios.getUsuario(cedula)
    if (!usuario) {
      return res.status(401).json({
        mensaje: 'Credenciales inválidas'
      })
    }
    const valida = await bcrypt.compare(
      password,
      usuario.password_hash
    )
    if (!valida) {
      return res.status(401).json({
        mensaje: 'Credenciales inválidas'
      })
    }
    const token = jwt.sign(
      {
        cedula: usuario.cedula
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )
    res.json({
      token,
      usuario: {
        cedula: usuario.cedula,
        nombre: usuario.nombre
      }
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensaje: 'Error interno'
    });
  }
}
export const authRegister = async (req, res) => {
  try {
    const { cedula, nombre, password } = req.body;
    if (!cedula || !nombre || !password) {
      return res.status(400).json({
        mensaje: 'Todos los campos son requeridos'
      });
    }
    const usuario = await usuarios.getUsuario(cedula)
    if (usuario) {
      return res.status(409).json({
        mensaje: 'El usuario ya existe'
      });
    }
    // Hashear contraseña
    const passwordHash = await bcrypt.hash(password, 10);



    // Insertar usuario
    await usuarios.addUsuario(cedula, nombre, passwordHash)
    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        cedula,
        nombre
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error registrando usuario'
    });
  }
};