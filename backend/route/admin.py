from flask import Blueprint, request, jsonify, session
from ..service.users import get_users_from_db

admin = Blueprint('admin',__name__)

@admin.route('/users', methods = ['GET'])
def get_users():
    data = get_users_from_db()
    return jsonify({'status': 'success', 'data': data}), 200