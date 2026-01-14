from flask import Flask
from flask_cors import CORS
from flask_session import Session
from flask_socketio import SocketIO

from config import Config
from database import init_db
from routes import auth, documents

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, supports_credentials=True)
Session(app)
socketio = SocketIO(app, cors_allowed_origins="*", manage_session=False)

init_db()

app.register_blueprint(auth.bp, url_prefix="/api/auth")
app.register_blueprint(documents.bp, url_prefix="/api/documents")


@app.route("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5001, debug=True)
