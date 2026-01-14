from flask import Blueprint, request, session, jsonify
from database import execute_query, execute_query_one, login_required

bp = Blueprint("documents", __name__)


@bp.route("/public", methods=["GET"])
def list_public_documents():
    documents = execute_query(
        """
        SELECT d.* FROM documents d
        WHERE d.deleted = FALSE
        ORDER BY d.updated_at DESC
        """
    )
    return jsonify(documents)


@bp.route("", methods=["GET"])
@login_required
def list_documents():
    user_id = session["user_id"]
    documents = execute_query(
        """
        SELECT d.* FROM documents d
        WHERE d.owner_id = %s OR d.id IN (
            SELECT document_id FROM document_permissions WHERE user_id = %s
        )
        AND d.deleted = FALSE
        ORDER BY d.updated_at DESC
        """,
        (user_id, user_id),
    )
    return jsonify(documents)


@bp.route("", methods=["POST"])
@login_required
def create_document():
    user_id = session["user_id"]
    data = request.get_json()
    title = data.get("title", "Untitled Document")
    content = data.get("content", "")

    doc = execute_query_one(
        "INSERT INTO documents (title, content, owner_id) VALUES (%s, %s, %s) RETURNING *",
        (title, content, user_id),
    )
    return jsonify(doc), 201


@bp.route("/<int:doc_id>", methods=["GET"])
@login_required
def get_document(doc_id):
    user_id = session["user_id"]

    doc = execute_query_one(
        """
        SELECT d.* FROM documents d
        WHERE d.id = %s AND (d.owner_id = %s OR d.id IN (
            SELECT document_id FROM document_permissions WHERE user_id = %s
        ))
        AND d.deleted = FALSE
        """,
        (doc_id, user_id, user_id),
    )

    if not doc:
        return jsonify({"error": "Document not found"}), 404

    return jsonify(doc)


@bp.route("/<int:doc_id>", methods=["PUT"])
@login_required
def update_document(doc_id):
    user_id = session["user_id"]
    data = request.get_json()

    doc = execute_query_one(
        """
        SELECT d.* FROM documents d
        WHERE d.id = %s AND d.owner_id = %s AND d.deleted = FALSE
        """,
        (doc_id, user_id),
    )

    if not doc:
        return jsonify({"error": "Document not found or unauthorized"}), 404

    title = data.get("title", doc["title"])
    content = data.get("content", doc["content"])

    updated = execute_query_one(
        "UPDATE documents SET title = %s, content = %s, updated_at = CURRENT_TIMESTAMP WHERE id = %s RETURNING *",
        (title, content, doc_id),
    )
    return jsonify(updated)


@bp.route("/<int:doc_id>", methods=["DELETE"])
@login_required
def delete_document(doc_id):
    user_id = session["user_id"]

    doc = execute_query_one(
        """
        SELECT d.* FROM documents d
        WHERE d.id = %s AND d.owner_id = %s AND d.deleted = FALSE
        """,
        (doc_id, user_id),
    )

    if not doc:
        return jsonify({"error": "Document not found or unauthorized"}), 404

    execute_query(
        "UPDATE documents SET deleted = TRUE WHERE id = %s", (doc_id,), fetch=False
    )
    return jsonify({"message": "Document deleted"})
