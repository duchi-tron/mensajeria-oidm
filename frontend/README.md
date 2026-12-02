# Frontend — Chat en Tiempo Real (React + Vite + Socket.IO)

Cliente web desarrollado con React 19, Vite, Tailwind CSS 4 y `socket.io-client` para consumir la API REST y los eventos en tiempo real del servidor MVC de mensajería.

## Requisitos previos

- **Bun** (`>= 1.1`) instalado.
- Servidor **backend** corriendo en `http://localhost:3000` con PostgreSQL activo y `CLIENT_ORIGIN="http://localhost:5173"`.

## Configuración

1. Copia el archivo de ejemplo de variables de entorno:
   ```bash
   cp .env.example .env.local