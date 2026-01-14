# Implementation Plan - Yede (Google Docs Clone)

## Architecture

### Real-time Conflict Resolution
Using **Yjs** CRDT library for conflict-free collaborative editing:
- Automatic conflict resolution
- Cursor/selection tracking built-in
- WebSocket integration

### Tech Stack
- **Backend**: Flask + Flask-SocketIO + Raw SQL
- **Frontend**: Solid.js + Yjs + Monaco Editor
- **Database**: PostgreSQL
- **Auth**: Username/password with session-based auth

## Database Schema

```sql
-- users
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- documents
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL DEFAULT 'Untitled Document',
    content TEXT NOT NULL DEFAULT '',
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- document_permissions
CREATE TABLE document_permissions (
    id SERIAL PRIMARY KEY,
    document_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    permission_type VARCHAR(20) NOT NULL, -- 'read' or 'edit'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(document_id, user_id)
);

-- Create indexes
CREATE INDEX idx_documents_owner ON documents(owner_id);
CREATE INDEX idx_documents_deleted ON documents(deleted);
CREATE INDEX idx_document_permissions_doc ON document_permissions(document_id);
CREATE INDEX idx_document_permissions_user ON document_permissions(user_id);
```

## API Endpoints

### REST API
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login (sets session cookie)
- `POST /api/auth/logout` - User logout
- `GET /api/documents` - List owned + shared documents
- `POST /api/documents` - Create document
- `GET /api/documents/:id` - Get document metadata
- `PUT /api/documents/:id` - Update document title/content
- `DELETE /api/documents/:id` - Soft delete document
- `GET /api/documents/:id/collaborators` - List collaborators
- `POST /api/documents/:id/collaborators` - Add collaborator
- `DELETE /api/documents/:id/collaborators/:userId` - Remove collaborator
- `GET /api/users/search?q=` - Search users by username

### WebSocket
- `connect` - Establish connection
- `join_document` - Join document room
- `leave_document` - Leave document room
- `cursor_update` - Broadcast cursor position
- Yjs provider integration for document content sync

## File Structure

```
yede/
├── backend/
│   ├── app.py (main Flask app)
│   ├── config.py (environment config)
│   ├── database.py (connection pool)
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py (register, login, logout)
│   │   ├── documents.py (CRUD + permissions)
│   │   └── websocket.py (Socket.IO + Yjs provider)
│   └── queries/
│       ├── init_db.sql
│       ├── users.sql
│       ├── documents.sql
│       └── permissions.sql
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── routes/
│   │   │   ├── Home.tsx (document list)
│   │   │   ├── Document.tsx (editor + collab)
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── components/
│   │   │   ├── DocumentList.tsx
│   │   │   ├── DocumentEditor.tsx
│   │   │   ├── CollaboratorList.tsx
│   │   │   ├── InviteCollaborator.tsx
│   │   │   ├── CursorIndicator.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── stores/
│   │   │   ├── auth.tsx
│   │   │   └── document.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useDocument.ts
│   │   │   ├── useCollaboration.ts (Yjs + Socket.IO)
│   │   │   └── useCursors.ts (awareness tracking)
│   │   └── utils/
│   │       ├── api.ts (fetch wrapper)
│   │       ├── websocket.ts (Socket.IO client)
│   │       ├── colors.ts (auto color generator)
│   │       └── validation.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose.yml (full stack)
├── docker-compose.dev.yml (postgres only)
├── .env.example
└── .gitignore
```

## Dependencies

### Backend (requirements.txt)
```
Flask==3.0.0
Flask-SocketIO==5.3.6
Flask-CORS==4.0.0
Flask-Session==0.5.0
psycopg2-binary==2.9.9
python-dotenv==1.0.0
bcrypt==4.1.1
y-websocket==0.1.4
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "solid-js": "^1.8.11",
    "@solidjs/router": "^0.10.10",
    "yjs": "^13.6.10",
    "y-monaco": "^0.1.6",
    "y-websocket": "^1.5.0",
    "monaco-editor": "^0.45.0",
    "socket.io-client": "^4.6.1"
  }
}
```

## Implementation Phases

### Phase 1: Foundation (8 files)
- [ ] Backend: app.py, config.py, database.py
- [ ] Backend: queries/init_db.sql
- [ ] Backend: routes/auth.py
- [ ] Frontend: App.tsx, routing setup
- [ ] Frontend: stores/auth.tsx
- [ ] Frontend: Login.tsx, Register.tsx
- [ ] docker-compose.dev.yml
- [ ] .env.example

### Phase 2: Document Backend (6 files)
- [ ] Backend: queries/documents.sql
- [ ] Backend: routes/documents.py
- [ ] Backend: queries/permissions.sql
- [ ] Frontend: utils/api.ts
- [ ] Frontend: hooks/useDocument.ts
- [ ] Frontend: Home.tsx

### Phase 3: Editor UI (5 files)
- [ ] Frontend: DocumentEditor.tsx (Monaco wrapper)
- [ ] Frontend: Document.tsx (editor page)
- [ ] Frontend: components/CollaboratorList.tsx
- [ ] Frontend: components/InviteCollaborator.tsx
- [ ] Frontend: hooks/useAuth.ts (ProtectedRoute)

### Phase 4: Real-time (6 files)
- [ ] Backend: routes/websocket.py
- [ ] Frontend: utils/websocket.ts
- [ ] Frontend: hooks/useCollaboration.ts (Yjs setup)
- [ ] Frontend: hooks/useCursors.ts
- [ ] Frontend: components/CursorIndicator.tsx
- [ ] Frontend: utils/colors.ts

### Phase 5: Production (5 files)
- [ ] Backend: Dockerfile
- [ ] Frontend: Dockerfile
- [ ] docker-compose.yml
- [ ] .gitignore
- [ ] Update frontend Dockerfile with build process

## Design Decisions

1. **Document titles**: Default to "Untitled Document"
2. **Sharing UI**: Invite by username with search
3. **Cursor colors**: Auto-assign distinct HSL colors
4. **Document deletion**: Soft delete (set deleted=TRUE)
5. **Editor**: Monaco Editor with markdown language support
