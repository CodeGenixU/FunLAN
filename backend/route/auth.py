from flask import Blueprint, request, jsonify, session, current_app
from flask_login import login_user, logout_user

from ..service.users import add_user, get_user, check_user
from ..auth import User

import logging

auth = Blueprint('auth', __name__)
logger = logging.getLogger(__name__)

@auth.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data:
        logger.warning("Login failed: Request body is empty or not JSON.")
        return jsonify({"error": "No data found"}), 400
    
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        logger.warning("Login failed: Missing fields.")
        return jsonify({"error": "Missing fields"}), 400
    
    user = check_user(username,password)
    
    if user[0] == False:
        logger.warning(f"Login failed: Invalid credentials for user {username}.")
        return jsonify({'status': 'Invalid Credentials', 'data' : {'username': username}}), 400
    elif user[0] == None:
        logger.warning(f"Login failed: User {username} is banned.")
        return jsonify({'status': 'User is Banned', 'data' : {'username': username}}), 403
    id = user[1].id
    
    session['user_id'] = id
    session['username'] = username

    login_user(User(id=id, username=username))
    logger.info(f"User {username} logged in successfully.")
    return jsonify({'status': 'success', 'data': {
        'username': username,
        'user_id': id
    }}), 200

@auth.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()

    if not data:
        logger.warning("Signup failed: Request body is empty or not JSON.")
        return jsonify({"error": "No data found"}), 400

    if not username or not password:
        logger.warning("Signup failed: Missing fields.")
        return jsonify({"error": "Missing fields"}), 400
    
    username = data.get('username')
    password = data.get('password')

    user = get_user(username)
        
    if user:
        logger.warning(f"Signup failed: Username {username} already exists.")
        return jsonify({'status': 'Username already exists', 'data' : {'username': username}}), 400
    else:
        add_user(username, password)
        logger.info(f"User {username} signed up successfully.")
        return jsonify({'status': 'success', 'username' : username}), 200

@auth.route('/logout', methods=['POST'])
def logout():
    user_id = session.get('user_id')
    username = session.get('username')
    sid = current_app.extensions['active_users'].get(user_id)
    session.clear()
    logout_user()
    current_app.extensions['active_users'].remove_user(sid)
    current_app.extensions['socketio'].server.disconnect(sid)
    if username:
        logger.info(f"User {username} logged out successfully.")
    else:
        logger.info("Logout requested with no active session.")

    return jsonify({'status': 'success'}), 200