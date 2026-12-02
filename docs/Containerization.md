# Containerization

## Overview

In this stage, I started containerizing the TaskFlow application using Docker.

Before writing the Docker configuration, I first explored the application structure and understood how the frontend, backend, and database communicate with each other.

The goal was to package the backend application into a Docker image, follow Docker image best practices, and then use Docker Compose to run the complete application stack.

## 1. Containerizing the Backend

I started by creating a Dockerfile for the Node.js backend.

Before building the image, I explored the backend dependencies, application entry point, environment variables, and the way the application connects to PostgreSQL.

### Docker Image Best Practices

While writing the Dockerfile, I applied several practices to create a smaller and more secure image:

- **Using an appropriate base image:** I selected a lightweight Node.js base image instead of using a full operating system image.
- **Multi-stage builds:** I separated the build and runtime stages to avoid carrying unnecessary files and dependencies into the final image.
- **Reducing image size:** I installed only the production dependencies required to run the application.
- **Production mode:** I configured the container to run with production settings using:

```dockerfile
ENV NODE_ENV=production
```

- **Non-root user:** I configured the application to run as a non-root user instead of running the Node.js process with root privileges. This follows the principle of least privilege and reduces potential security risks.

### Building and Publishing the Image

After creating and testing the Dockerfile, I built the backend image and published it to Docker Hub.

**Docker Hub Repository:**

[ salmasawy/taskflow-backend ](https://hub.docker.com/r/salmasawy/taskflow-backend)

This makes the backend image available to be pulled and used on other machines without manually installing Node.js and the application dependencies.

## 2. Running the Application with Docker Compose

After containerizing the backend, I moved to Docker Compose to manage the complete application stack.

Instead of starting and configuring each container separately, Docker Compose allows me to define multiple services in a single YAML configuration file and manage them together using one command.

I configured the following services:

| Service | Responsibility |
|---|---|
| Backend | Runs the Node.js application and handles API requests |
| Database | Stores application data using PostgreSQL |
| Nginx | Serves the frontend files and forwards API requests to the backend |

The application can now be started together using:

```bash
docker compose up --build -d
```

### Docker Compose Volumes and Bind Mounts

I used volumes and bind mounts to persist database data and provide configuration files to the containers.

**1. PostgreSQL Named Volume**

I created a named volume and mounted it to PostgreSQL's data directory:

```yaml
volumes:
  - pg_data123:/var/lib/postgresql/data
```

This keeps database data outside the container's writable layer.

If the database container is removed and recreated, the stored data remains available as long as the named volume is preserved.

**2. Database Initialization Script**

I mounted the SQL initialization file into PostgreSQL's initialization directory:

```yaml
volumes:
  - ./backend/db/init.sql:/docker-entrypoint-initdb.d/init.sql
```

The official PostgreSQL image automatically executes supported initialization scripts placed in `/docker-entrypoint-initdb.d/` when initializing a new, empty database data directory.

In this project, `init.sql` contains the SQL commands needed to create the initial database schema, such as the required tables.

This allows the database structure to be initialized automatically when the database is first created, instead of manually executing the SQL file every time.

**Important:** These initialization scripts run only when PostgreSQL initializes an empty data directory. They are not executed again when an existing database volume is reused.

**3. Frontend Bind Mount**

I mounted the frontend directory into the Nginx container:

```yaml
volumes:
  - ./frontend:/usr/share/nginx/html:ro
```

This makes the frontend HTML, CSS, and JavaScript files available to Nginx so it can serve them to users.

The `:ro` option means read-only, preventing the container from modifying the host's frontend files.

**4. Nginx Configuration Bind Mount**

I also mounted the custom Nginx configuration:

```yaml
volumes:
  - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
```

This allows Nginx to use my custom configuration instead of its default configuration.

The configuration defines how frontend requests are served and how API requests are forwarded to the backend service.

### Application Architecture with Docker Compose

```text
                 Browser
                    |
                    v
                Nginx :80
                 /      \
                /        \
               v          v
          Frontend      Backend
        HTML/CSS/JS   Node.js :3000
                           |
                           v
                       PostgreSQL
                        :5432
                           |
                           v
                       pg_data123
                     Named Volume
```

All three services are defined in the same Compose file and communicate through the Docker Compose network.

Nginx acts as the entry point for browser requests, while the backend communicates with PostgreSQL using the database service name.

## Outcome

By the end of this stage, I had:

- Containerized the Node.js backend using a custom Dockerfile.
- Applied Docker image best practices, including lightweight base images and multi-stage builds.
- Configured the backend to run in production mode.
- Used a non-root user to run the application.
- Built and published the backend image to Docker Hub.
- Created a Docker Compose configuration to run the backend, PostgreSQL, and Nginx together.
- Used a named volume to persist PostgreSQL data.
- Used bind mounts for the database initialization script, frontend files, and Nginx configuration.

The application can now be started and managed as a multi-container application using a single Docker Compose command.