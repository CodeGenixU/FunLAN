from flask import jsonify, session
from flask_login import LoginManager, UserMixin, current_user

login_manager = LoginManager()

@login_manager.user_loader
def load_user(user_id):
    id =    session.get('user_id')
    username = session.get('username')

    return User(id=id, username=username) if id and username else None

@login_manager.unauthorized_handler
def unauthorized():
        return jsonify({
            "error": "Unauthorized",
            "message": "Authentication required."
        }), 401

class User(UserMixin):
    def __init__(self, id, username):
        self.id = id
        self.username = username

def is_login():
    if not current_user.is_authenticated:
        return jsonify({
            "error": "Unauthorized",
            "message": "Authentication required."
        }), 401
    return