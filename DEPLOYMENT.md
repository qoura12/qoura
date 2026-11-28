# Qoura API deployment

The API uses PostgreSQL. Neon has a free PostgreSQL tier suitable for a test deployment; its limits can change, so check the current plan before relying on it for production data.

## Deploy the API

1. Create a Neon project and copy its PostgreSQL connection string. Use the pooled connection string and keep `sslmode=require`.
2. Push this project to a Git provider and connect the repository to Render using the included `render.yaml` Blueprint.
3. In Render, set the API service's `DATABASE_URL` to the Neon connection string. Render generates `QOURA_TOKEN_SECRET` from the Blueprint.
4. Wait for the service to deploy, then check `https://<your-render-service>.onrender.com/health`. A healthy response is `{"status":"ok"}`.

The API applies its schema automatically at startup. Keep the Neon URL and token secret private; do not commit them to the project.

## Connect the Expo app

Set `EXPO_PUBLIC_API_URL` to the Render service's base URL (without `/health`), then restart Expo so the public environment variable is picked up. For local API development, use `http://localhost:8080` on the same computer; a physical phone needs the computer's LAN IP instead.

Render's free web service may sleep when idle, so the first request after inactivity can take longer. Neon may also suspend compute after inactivity.
