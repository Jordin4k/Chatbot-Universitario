import { db } from "../config/config.js"
export const usuarios = {
    getUsuario: async function (cedula) {
        try {
            const result = await db.query(
                'SELECT * FROM usuario WHERE cedula = $1',
                [cedula])

            return result.rows[0] || null;

        }
        catch (error) {
            throw error
        }
    },
    addUsuario: async function (cedula, nombre, passwordHash) {
        try {
            await db.query(
                `
    INSERT INTO usuario (
      cedula,
      nombre,
      password_hash
    )
    VALUES ($1, $2, $3)
    `,
                [cedula, nombre, passwordHash]
            );
        } catch (error) {
            throw error
        }
    }

}
