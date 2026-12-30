import { db } from "../config/config.js";




export const preguntar = async (pregunta, sessionId = null) => {
  try {
    const data = { question: pregunta };

    if (sessionId) {
      data.overrideConfig = { sessionId: sessionId };
    }
    const flowiseUrl =
      `${process.env.FLOWISE_URL}/api/v1/prediction/${process.env.FLOWISE_CHATFLOW_ID}`;
    const response = await fetch(
      flowiseUrl,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error("Status Flowise:", response.status);
      console.error("Error body Flowise:", errorText);
      throw new Error(`Flowise respondió ${response.status}`);
    }

    return await response.json();

  } catch (error) {
    throw new Error(`Error consultando Flowise: ${error.message}`);
  }
};


export const getConversations = async (cedula) => {
  try {
    const result = await db.query(
      `SELECT *
       FROM conversacion
       WHERE cedula_usuario = $1
       ORDER BY fecha_creacion DESC`,
      [cedula]
    );

    return result.rows;

  } catch (error) {
    throw new Error(`Error obteniendo conversaciones: ${error.message}`);
  }
};


export const getMessages = async (sessionId) => {
  try {
    const result = await db.query(
      `SELECT *
       FROM chat_message
       WHERE "sessionId" = $1`,
      [sessionId]
    );

    return result.rows;

  } catch (error) {
    throw new Error(`Error obteniendo mensajes: ${error.message}`);
  }
};

export const addNewConversation = async (cedula, sessionId, titulo) => {
  try {
    const result = await db.query(
      `
      INSERT INTO conversacion (
        id_conversacion,
        cedula_usuario,
        session_id,
        titulo,
        fecha_creacion
      )
      VALUES (
        gen_random_uuid(),
        $1,
        $2,
        $3,
        NOW()
      )
         RETURNING id_conversacion
      `,
      [cedula, sessionId, titulo]

    )
    return result.rows[0].id_conversacion;
  }
  catch (error) {
    throw new Error(`Error insertando conversacion: ${error.message}`);
  }


}
export const getConversationById = async (idConversacion, cedula) => {
  const result = await db.query(
    `
    SELECT *
    FROM conversacion
    WHERE id_conversacion = $1
      AND cedula_usuario = $2
    `,
    [idConversacion, cedula]
  );

  return result.rows[0] || null;
};