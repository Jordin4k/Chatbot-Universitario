# Asistente Virtual UTN

Un espacio de consulta para la comunidad universitaria: el asistente responde preguntas sobre servicios, trámites y recursos institucionales a partir de documentos PDF oficiales de la UTN. La aplicación usa recuperación aumentada por generación (RAG): Flowise coordina la búsqueda de fragmentos relevantes en los documentos y los utiliza para dar respuestas contextualizadas. Ollama ejecuta el modelo de lenguaje y PostgreSQL almacena los datos de la aplicación y de Flowise.

El sistema reúne una interfaz React/Vite, una API Node.js/Express, PostgreSQL con pgvector, Flowise y Ollama. Docker Compose facilita levantar los servicios y sus dependencias para desarrollo.

## Requisitos

- Docker Engine y Docker Compose v2
- Git
- Una tarjeta gráfica dedicada compatible con el entorno de Ollama, para ejecutar localmente el modelo de lenguaje. La memoria de video necesaria depende del modelo configurado.

## Configuración

1. Copia `.env.example` como `.env`.
2. Cambia `POSTGRES_PASSWORD` y `JWT_SECRET` por valores propios. No subas `.env` al repositorio.
3. Configura `FLOWISE_CHATFLOW_ID` con el identificador del chatflow que usarás. `FLOWISE_URL` y `VITE_API_URL` deben apuntar a los servicios correctos para tu entorno.

```bash
cp .env.example .env
```

## Ejecutar con Docker Compose

```bash
docker compose up --build
```

Servicios disponibles por defecto:

- Frontend: http://localhost:5173
- API: http://localhost:4000 (estado: `/health`)
- Flowise: http://localhost:3000
- PostgreSQL: localhost:5432
- Ollama: localhost:11434

Para detener servicios: `docker compose down`. Para borrar también los datos persistentes de la base de datos, Flowise y Ollama: `docker compose down -v`.

## Estructura

```text
backend/       API Express, autenticación, conversaciones e integración con Flowise
frontend/      Interfaz React y Vite
.env.example   Plantilla de variables de entorno
backend/Dockerfile  Imagen de desarrollo para la API
frontend/Dockerfile Imagen de desarrollo para el frontend
```

Los datos de PostgreSQL, Flowise y Ollama se guardan en volúmenes de Docker. La API espera que el esquema de tablas requerido por la aplicación ya esté disponible en la base de datos.

## Historial de conversaciones en PostgreSQL

La API guarda la relación entre cada usuario y sus conversaciones en PostgreSQL. Flowise conserva los mensajes y su contexto usando el mismo `session_id`. En Docker Compose, Flowise y la API apuntan a la misma base de datos configurada con `POSTGRES_DB`, `POSTGRES_USER` y `POSTGRES_PASSWORD`.

### Esquema requerido por la API

Ejecuta este SQL una vez en la base de datos del proyecto (por ejemplo, desde `psql`). La tabla `usuario` coincide con el registro e inicio de sesión implementados por la API; `cedula_usuario` en `conversacion` referencia `usuario.cedula`.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS usuario (
    cedula VARCHAR(20) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS conversacion (
    id_conversacion UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cedula_usuario VARCHAR(20) NOT NULL,
    session_id VARCHAR(255) NOT NULL UNIQUE,
    titulo VARCHAR(255),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_usuario
        FOREIGN KEY (cedula_usuario)
        REFERENCES usuario(cedula)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_conversacion_usuario_fecha
    ON conversacion (cedula_usuario, fecha_creacion DESC);
```

Si ya tienes una tabla de usuarios, no la vuelvas a crear. Asegúrate de que tenga `cedula` como clave que identifica al usuario y `password_hash` para la autenticación. Ajusta la clave foránea de `conversacion` si tu esquema usa otro nombre.

Flowise debe estar configurado para usar PostgreSQL y tener su propia tabla `chat_message` con la columna exacta `"sessionId"`. No crees una segunda tabla de mensajes para la API. La estructura de relación es:

```text
usuario.cedula  1 ── N  conversacion.cedula_usuario
conversacion.session_id  ──  chat_message."sessionId" (Flowise)
```

### Cómo funciona el historial

- Al iniciar una conversación, Flowise devuelve un `sessionId`; la API registra ese valor junto con la cédula tomada del token autenticado y el texto inicial como título.
- Para listar el historial, la API consulta las filas de `conversacion` que pertenecen al usuario autenticado, ordenadas por fecha descendente.
- Para ver mensajes, la API primero comprueba que la conversación pertenezca al usuario y luego consulta `chat_message` mediante su `session_id`.
- Para continuar una conversación, la API envía a Flowise el mismo valor en `overrideConfig.sessionId`. No se genera una sesión nueva.

Por eso, las rutas de conversaciones requieren un token Bearer válido. El cliente no decide la cédula propietaria enviándola en el cuerpo de la petición: la API la obtiene del JWT. Actualmente la API no expone una ruta para eliminar conversaciones; si se agrega, también habrá que definir la eliminación de los mensajes correspondientes en Flowise.

## Desarrollo local sin Docker

Instala las dependencias por separado en `backend/` y `frontend/` con `npm ci`. Para la API, define `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `FLOWISE_URL` y `FLOWISE_CHATFLOW_ID`. Para Vite, define `VITE_API_URL` en `frontend/.env`.

```bash
cd backend && npm ci && npm run dev
cd frontend && npm ci && npm run dev
```
## 👥 Autores y colaboradores

Proyecto desarrollado en equipo como parte del curso Integrador.

- Jordin Hernandez 
- Johan Hernandez
- Peter Duarte
- Andres Moreno
- Jeison Castañeda
- Gipsy Lopez
