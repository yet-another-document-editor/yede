# AGENTS.md

## Project Overview

**Yede** is a real-time collaborative document editor (Google Docs clone) built with:
- Backend: Flask + Flask-SocketIO + PostgreSQL
- Frontend: Solid.js + Monaco Editor + Yjs CRDT

## Tech Stack

### Backend
- Python 3.12
- uv (package manager)
- Flask 3.0.0 (web framework)
- Flask-SocketIO 5.3.6 (WebSocket support)
- psycopg2-binary 2.9.9 (PostgreSQL adapter)
- bcrypt 4.1.1 (password hashing)

### Frontend
- Solid.js 1.8.11 (reactive framework)
- Monaco Editor 0.45.0 (code editor)
- Yjs 13.6.10 (CRDT for conflict-free editing)
- socket.io-client 4.6.1 (WebSocket client)
- TypeScript 5.3.3
- Vite 5.0.10 (build tool)

## Available Commands

### Frontend
```bash
cd frontend
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
```

### Backend
```bash
cd backend

# Install dependencies
uv sync                     # Install runtime dependencies
uv sync --extra dev         # Install dev dependencies

# Add/remove dependencies
uv add <package>            # Add new dependency
uv remove <package>         # Remove dependency

# Run application
uv run python app.py        # Start Flask server

# Development tools
uv run ruff check .         # Lint code
uv run pytest               # Run tests
```

### Docker
```bash
docker-compose -f docker-compose.dev.yml up -d    # Start PostgreSQL only
```

## Project Structure

```
yede/
├── backend/
│   ├── app.py                 # Main Flask app
│   ├── config.py              # Environment config
│   ├── database.py            # Connection pool
│   ├── routes/
│   │   ├── auth.py            # Auth endpoints
│   │   ├── documents.py       # Document CRUD
│   │   └── websocket.py       # WebSocket + Yjs provider
│   └── queries/
│       ├── init_db.sql        # DB initialization
│       ├── users.sql
│       ├── documents.sql
│       └── permissions.sql
├── frontend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── Home.tsx       # Document list
│   │   │   ├── Document.tsx   # Editor page
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── components/
│   │   │   ├── DocumentList.tsx
│   │   │   ├── DocumentEditor.tsx
│   │   │   ├── CollaboratorList.tsx
│   │   │   ├── InviteCollaborator.tsx
│   │   │   └── CursorIndicator.tsx
│   │   ├── stores/
│   │   │   ├── auth.tsx
│   │   │   └── document.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useDocument.ts
│   │   │   ├── useCollaboration.ts
│   │   │   └── useCursors.ts
│   │   └── utils/
│   │       ├── api.ts
│   │       ├── websocket.ts
│   │       ├── colors.ts
│   │       └── validation.ts
```

## Commit Message Conventions

This project uses **conventional commit messages**. All commit messages must follow this format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, semi-colons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `build`: Build system or dependencies
- `ci`: CI/CD changes
- `chore`: Maintenance tasks

### Examples

```
feat(auth): add user registration endpoint
- Implement /api/auth/register with bcrypt hashing
- Add username validation
- Return session cookie on success

fix(editor): resolve cursor position sync issue
- Update Yjs awareness subscription logic
- Fix race condition in cursor broadcasting

docs: update API documentation
- Add missing endpoint descriptions
- Clarify WebSocket event flow

refactor(database): move queries to separate files
- Extract SQL queries from routes/
- Organize by domain (users, documents, permissions)

test(auth): add unit tests for login
- Cover success case
- Cover invalid credentials case
- Cover session validation

chore: upgrade Flask to 3.0.0
- Update pyproject.toml dependencies
- Fix breaking changes in session handling
```

## Database Schema

### Tables
- `users`: User accounts
- `documents`: Document metadata and content
- `document_permissions`: Sharing permissions (read/edit)

### Key Design Decisions
- Soft delete on documents (deleted=TRUE)
- Session-based authentication
- Document titles default to "Untitled Document"
- Unique constraint on document_permissions (doc_id, user_id)
