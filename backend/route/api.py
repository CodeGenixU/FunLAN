from flask import Blueprint, request, jsonify, send_from_directory, current_app, session, g
from flask_socketio import emit
import uuid
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

api = Blueprint('api', __name__)

@api.before_request
def before_request():
    g.user_id = session.get('user_id')
    g.username = session.get('username')
    if not g.user_id or not g.username:
        return jsonify({"error": "Unauthorized"}), 401
        logger.warning("Unauthorized access attempt to API route.")
    return

@api.route('/active-users', methods=['GET'])
def active_users():
    data = [u for u in current_app.extensions['active_users'].get_users()]
    return jsonify({'status': 'success', 'data': data}), 200

@api.route('/upload', methods=['POST'])
def upload():
    if 'file' not in request.files:
        return jsonify({'status':'error', 'message' : 'No file found'}), 400
    
    file = request.files['file']
    filename = uuid.uuid4().hex + Path(file.filename).suffix
    file.save(current_app.config['UPLOAD_FOLDER'] / filename)
    
    room = request.form.get('room')

    data = {
        "room": room,
        "filename": file.filename,
        "file_id": filename,
        "user_id": g.user_id,
        "username": g.username,
    }

    current_app.extensions['socketio'].emit('file', data, to=data['room'])
    return jsonify({'status': 'success', 'data': data}), 200

@api.route('/download/<path:filename>', methods=['GET','OPTIONS'])
def download(filename):
    if request.method == 'OPTIONS':
        return "", 200
    if Path(current_app.config['UPLOAD_FOLDER'] / filename).exists():
        return send_from_directory(current_app.config['UPLOAD_FOLDER'], filename)
    return jsonify({'status': 'error', 'message': 'File not found'}), 404
