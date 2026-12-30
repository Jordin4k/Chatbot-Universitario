import {
  preguntar,
  getConversations,
  getMessages,
  addNewConversation, getConversationById
} from "../services/flowiseService.js";

export const startConversation = async (req, res) => {
  try {
    const { pregunta } = req.body;
    const cedula = req.usuario.cedula;

    if (!pregunta?.trim()) {
      return res.status(400).json({
        mensaje: "La pregunta es requerida"
      });
    }

    const respuesta = await preguntar(pregunta);

    const idConversacion = await addNewConversation(
      cedula,
      respuesta.sessionId,
      pregunta
    );

    return res.status(201).json({respuesta: respuesta.text, id: idConversacion});

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensaje: "Error iniciando conversación"
    });
  }
};

export const getConversationByCedula = async (req, res) => {
  try {
    const cedula = req.usuario.cedula;

    const conversaciones = await getConversations(cedula);

    return res.json(conversaciones);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensaje: "Error obteniendo conversaciones"
    });
  }
};
export const getMessagesByConversationId = async (req, res) => {
  try {
    const { id: idConversacion } = req.params;
    const cedula = req.usuario.cedula;

    const conversacion = await getConversationById(
      idConversacion,
      cedula
    );

    if (!conversacion) {
      return res.status(404).json({
        mensaje: "Conversación no encontrada"
      });
    }

    const messages = await getMessages(
      conversacion.session_id
    );

    return res.json(messages);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensaje: "Error obteniendo mensajes"
    });
  }
};


export const continueConversation = async (req, res) => {
  try {
    const { id: idConversacion } = req.params;
    const { pregunta } = req.body;
    const cedula = req.usuario.cedula;

    if (!pregunta?.trim()) {
      return res.status(400).json({
        mensaje: "La pregunta es requerida"
      });
    }

    const conversacion = await getConversationById(
      idConversacion,
      cedula
    );

    if (!conversacion) {
      return res.status(404).json({
        mensaje: "Conversación no encontrada"
      });
    }

    const respuesta = await preguntar(
      pregunta,
      conversacion.session_id
    );

    return res.json(respuesta);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      mensaje: "Error continuando conversación"
    });
  }
};