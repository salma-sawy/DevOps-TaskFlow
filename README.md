# DevOps-TaskFlow

## About the Project

DevOps-TaskFlow is a simple Task Management Web Application that I built and use as a practical environment to learn and apply DevOps practices.

The idea is to start with a working application, understand how its components work together, and then gradually apply different DevOps tools and practices throughout the project.

## Application Overview

DevOps-TaskFlow is a web-based Task Manager that allows users to create, view, and manage their tasks through a simple interface.

The application consists of three main components:

### 1. Frontend

**Technologies:**
- HTML
- CSS
- JavaScript

### 2. Backend
**Technologies:**
- Node.js
- Express.js
- Runs on port `3000`

### 3. Database
**Technology:**
- PostgreSQL


```text
           User
             |
             v
         Frontend
      HTML / CSS / JS
             |
          HTTP
             |
             v
      Backend (Node.js)
         Port 3000
             |
             v
       PostgreSQL
         Database
```

### Health Check Endpoint

The application also includes health check endpoints that help verify whether the application is running correctly.

- `/health/live`: Checks whether the backend application is alive.
- `/health/ready`: Checks whether the application is ready to handle requests, including checking its database connection.

These endpoints are useful for monitoring application health and detecting problems such as an unavailable backend or database connection.

## Initial Deployment on Ubuntu Server

Before starting the DevOps practices, I first deployed and ran the application directly on an Ubuntu Server.

This involved installing PostgreSQL, preparing the database, installing the Node.js dependencies, and starting the backend application.

### 1. Install PostgreSQL

```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
```

### 2. Install Node.js and npm

Install Node.js and npm, which are required to run the backend application.

```bash
sudo apt install -y nodejs npm
```

Verify the installation:

```bash
node --version
npm --version
```

### 3. Configure PostgreSQL

Set a password for the PostgreSQL user and create the application database:

```bash
sudo -u postgres psql
```

Inside the PostgreSQL shell:

```sql
ALTER USER postgres WITH PASSWORD 'your_secure_password';
CREATE DATABASE devopsapp;
\q
```

### 4. Initialize the Database Schema

```bash
sudo -u postgres psql -d devopsapp -f backend/db/init.sql
```

### 5. Install Dependencies and Start the Backend

```bash
cd backend

cp .env.example .env

npm install

npm run dev
```

Make sure the PostgreSQL credentials in `.env` match the credentials configured above.

### 5. Access the Application

Open the browser and visit:

```text
http://localhost:3000
```

At this stage, the application was running directly on Ubuntu Server, with PostgreSQL installed on the same server.

## DevOps Learning Roadmap

After getting the application running successfully, I started using it to practice DevOps concepts step by step.

The project will evolve as I progress through the following learning roadmap:

| Stage | Topics |
|---|---|
| 1. Linux | Linux administration, users, permissions, processes, services, and file systems |
| 2. Bash Scripting | Shell scripting and task automation |
| 3. Git & GitHub | Version control, branching, collaboration, and repository management |
| 4. Networking | IP addressing, DNS, HTTP/HTTPS, ports, and network troubleshooting |
| 5. Docker | Containerization, Dockerfiles, images, volumes, and networks |
| 6. AWS Cloud | Cloud infrastructure and AWS services |
| 7. Jenkins | CI/CD pipelines and automation |
| 8. Terraform | Infrastructure as Code (IaC) |
| 9. Ansible | Configuration management and automation |
| 10. Kubernetes | Container orchestration and application deployment |
| 11. Monitoring & Logging | Application and infrastructure monitoring, metrics, and logs |
| 12. GitOps | Managing deployments through Git-based workflows |
| 13. DevSecOps | Integrating security into development and deployment workflows |



The repository will be updated as I implement new concepts and improve the application throughout my learning journey.