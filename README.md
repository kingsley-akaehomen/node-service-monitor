# Node Service Monitor

A lightweight Node.js service monitoring application that exposes live process information through a browser dashboard and JSON API endpoints. The application is built with Express and can be run directly with Node.js or deployed as a container with Docker Compose.

## Features

- Real-time web dashboard served by the Express application
- Automatic dashboard refresh every 5 seconds
- Health endpoint for uptime and container checks
- JSON status endpoint for uptime and memory metrics
- Environment and application port reporting
- Docker and Docker Compose support
- Built-in container health check
- Persistent request and startup logging
- Named Docker volume for application logs
- Dedicated Docker bridge network
- Runs as the non-root `node` user inside the production container

## Dashboard Preview

![Node Service Monitor dashboard](screenshots/service-monitor-dashboard.jpg)

## Technology Stack

- **Runtime:** Node.js 22
- **Framework:** Express 5
- **Configuration:** dotenv
- **Frontend:** HTML, CSS, and vanilla JavaScript
- **Containerization:** Docker and Docker Compose

## Project Structure

```text
node-service-monitor/
├── public/
│   ├── index.html        # Dashboard markup
│   ├── style.css         # Dashboard styles
│   └── script.js         # Dashboard API polling and rendering
├── screenshots/
│   └── service-monitor-dashboard.jpg
├── src/
│   └── server.js         # Express server, API endpoints, and request logging
├── .dockerignore         # Files excluded from Docker build context
├── .env                  # Local environment configuration
├── .env.example          # Example environment configuration
├── .gitignore            # Git exclusions
├── Dockerfile            # Multi-stage production container image
├── docker-compose.yaml   # Compose service, volume, network, and health configuration
├── package.json          # npm metadata, scripts, and dependencies
└── package-lock.json     # Exact dependency versions
```

## How It Works

The Express server loads environment variables, serves the static files in `public/`, and listens on `0.0.0.0`. The browser dashboard requests `/api/status` every five seconds and renders the returned uptime, memory usage, environment, port, and timestamp.

In Docker, the application listens internally on port `3000`. Docker Compose publishes the service to host port `8081`, so the dashboard is available at `http://localhost:8081`.

## Prerequisites

Choose the setup that matches how you want to run the project:

### Local Node.js

- Node.js 18 or newer
- npm

Node.js 22 is recommended because it is the runtime used by the Docker image.

### Docker

- Docker Engine or Docker Desktop
- Docker Compose v2

## Environment Configuration

Copy the example environment file when setting up a fresh checkout:

```bash
cp .env.example .env
```

Then configure the values in `.env`:

```dotenv
PORT=3000
NODE_ENV=production
```

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Port on which the Express server listens |
| `NODE_ENV` | `development` | Runtime environment displayed by the dashboard |

Environment variables loaded by Docker Compose override the application defaults. The local `.env` file is ignored by Git and should not contain secrets in this project or in deployed environments.

## Run Locally

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd node-service-monitor
   ```

2. Install dependencies:

   ```bash
   npm ci
   ```

3. Create the local environment file:

   ```bash
   cp .env.example .env
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open the dashboard:

   ```text
   http://localhost:3000
   ```

### Development Mode

Use Node.js watch mode to restart the server when source files change:

```bash
npm run dev
```

## Run with Docker Compose

Build and start the service:

```bash
docker compose up --build -d
```

Open:

```text
http://localhost:8081
```

Check the running container and health status:

```bash
docker compose ps
```

Follow application logs:

```bash
docker compose logs -f service-monitor
```

Stop the service:

```bash
docker compose down
```

Stop the service and remove the built container and image created by Compose:

```bash
docker compose down --rmi local
```

### Docker Port Mapping

The Compose configuration maps:

```text
Host port 8081 -> Container port 3000
```

To change the host port, update this entry in `docker-compose.yaml`:

```yaml
ports:
  - "8081:3000"
```

### Compose Storage and Networking

The updated Compose configuration includes:

- A named volume, `monitor-logs`, mounted at `/app/logs`
- A bridge network named `monitor-network`
- A health retry limit of `2` failures

The volume keeps `/app/logs/application.log` available after the container is recreated. Docker Compose names the volume with the project prefix, for example `node-service-monitor_monitor-logs`.

```bash
# Inspect application logs from the container runtime
docker compose logs -f service-monitor

# View or manage named volumes
docker volume ls
docker compose exec service-monitor cat /app/logs/application.log
```

Stopping the container does not delete the named volume. Use `docker compose down -v` only when you also want to remove persistent log data.

## Docker Build Details

The Dockerfile uses a two-stage build:

1. **Dependencies stage**
   - Starts from `node:22-alpine`
   - Runs `npm ci --omit=dev`
   - Installs only production dependencies

2. **Production stage**
   - Copies dependencies, package files, `src/`, and `public/`
   - Creates `/app/logs` and grants it to the `node` user
   - Sets `NODE_ENV=production`
   - Runs as the non-root `node` user
   - Exposes port `3000`
   - Starts the application with `npm start`

Build the image manually:

```bash
docker build -t node-service-monitor:1.0 .
```

Run it manually:

```bash
docker run --rm --name service-monitor -p 8081:3000 --env-file .env -v service-monitor-logs:/app/logs node-service-monitor:1.0
```

## API Reference

### Health Check

```http
GET /health
```

Successful response:

```json
{
  "status": "healthy",
  "service": "Node.js Service Monitor",
  "timestamp": "2026-12-29T12:00:00.000Z"
}
```

Example:

```bash
curl http://localhost:3000/health
```

With Docker Compose:

```bash
curl http://localhost:8081/health
```

### Service Status

```http
GET /api/status
```

Example response:

```json
{
  "service": "Node.js Service Monitor",
  "status": "running",
  "uptime": 42.18,
  "memoryUsage": {
    "rss": 48234496,
    "heapUsed": 7519232,
    "heapTotal": 10551296
  },
  "environment": "production",
  "port": 3000,
  "timestamp": "2026-12-29T12:00:00.000Z"
}
```

Example:

```bash
curl http://localhost:3000/api/status
```

## Application Logging

The server writes timestamped entries to `/app/logs/application.log`. It records:

- Server startup with the configured port
- Incoming request methods and paths

With Docker Compose, this directory is backed by the `monitor-logs` named volume. Read the log from inside the container:

```bash
docker compose exec service-monitor cat /app/logs/application.log
```

Follow Docker's service output:

```bash
docker compose logs -f service-monitor
```

For a local Node.js process, `/app/logs` is an absolute container-oriented path and is primarily intended for Docker deployments. Ensure the directory is writable if running the updated application outside a container.

## npm Scripts

| Command | Description |
| --- | --- |
| `npm start` | Starts the server with Node.js |
| `npm run dev` | Starts the server with Node.js watch mode |

There is currently no test or lint script defined in `package.json`.

## Health Check Behavior

Docker Compose performs a health check every 30 seconds against:

```text
http://localhost:3000/health
```

The check waits 10 seconds before its first run and allows 5 seconds for each response. Two consecutive failures mark the container unhealthy.

For Docker, the health check is executed inside the container rather than through the host port mapping.

## Security and Deployment Notes

- The server binds to `0.0.0.0`, making it reachable by container and host network clients.
- The Docker image uses the built-in `node` user instead of root.
- The dashboard and API currently have no authentication, TLS termination, or authorization layer.
- Do not expose the API directly to untrusted networks without adding a reverse proxy and appropriate access controls.
- `.env` is excluded from Git; keep deployment secrets out of source control.
- Add a reverse proxy such as Nginx or a cloud load balancer for HTTPS in production.

## Troubleshooting

### Port is already in use

Change the host or container port:

```bash
PORT=4000 npm start
```

Or update the Compose mapping:

```yaml
ports:
  - "8081:4000"
```

When changing the container port, also set `PORT=4000` in `.env` because Docker Compose passes `PORT` to the container.

### Docker Compose cannot find `.env`

Ensure the file exists:

```bash
cp .env.example .env
```

Then verify configuration:

```bash
docker compose config
```

### Dashboard loads but metrics do not update

- Open the browser developer tools and check for `/api/status` errors.
- Confirm the server is running.
- Confirm that `script.js` is being served from `/script.js`.
- Reload the page after restarting the server or container.

### Container reports unhealthy

Inspect logs and run the health endpoint manually:

```bash
docker compose logs service-monitor
docker compose exec service-monitor node -e "fetch('http://localhost:3000/health').then(async r => console.log(r.status, await r.text())).catch(console.error)"
```

## Maintenance

Update production dependencies and refresh the lock file:

```bash
npm update
npm ci
```

Before rebuilding Docker, verify Compose settings:

```bash
docker compose config
```

## Application Screenshot

![Node.js Service Monitor](screenshots/service-monitor-dashboard.jpg)