# SkillSphere Production Structure

```text
client/
  src/
    components/        Shared app shell, protected routes, UI primitives
    routes/            React Router route tree
    services/          Axios API client
    store/             Redux Toolkit slices and store
    types/             TypeScript domain contracts
    views/             Landing, auth, dashboard, learning, career, admin pages
  Dockerfile           Static production build served by Nginx
  tailwind.config.js   Luxury dark design tokens
  tsconfig.json        TypeScript-ready strict configuration

server/
  src/
    config/            Environment and database configuration
    constants/         Role definitions
    middleware/        Auth, RBAC, and error handling
    models/            MongoDB/Mongoose domain models
    routes/            REST API modules
    services/          AI and payment integration layers
    sockets/           Socket.io realtime events
    tests/             Jest/Supertest coverage
  Dockerfile           Node production API image

docs/
  API.md               REST API reference
  PROJECT_STRUCTURE.md Architecture map

docker-compose.yml     Local MongoDB, API, and client stack
```

## Deployment
- Frontend: Vercel, Netlify, or Nginx container.
- Backend: Render, Fly.io, Railway, ECS, or container platform.
- Database: MongoDB Atlas.
- Required providers: Razorpay, Cloudinary, OpenAI, email delivery.
- Required security: strong JWT secrets, HTTPS, secure cookies, allowed CORS origin, provider webhooks.
