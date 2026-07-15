from flask import current_app, session, request
from flask_socketio import Namespace, join_room, leave_room

import json
import logging
logger = logging.getLogger(__name__)

def is_authenticated(sid) -> tuple:
    data = current_app.extensions['active_users'][sid]
    return (True,data) if data else (False,{})

class ChatNamespace(Namespace):

    def on_connect(self, auth = None):
        
        sid = request.sid
        user_id = session.get('user_id')
        username = session.get('username')

        if not (bool(user_id and username)):
            return False

        current_app.extensions['active_users'].add_user(sid,user_id, username)

        join_room('global')
        join_room(f"user:{user_id}")

        logger.info(f"User ID {user_id} has connected with SID {sid}.")
        self.emit('user_joined', {
            "status": "success", 
            "data": {
                "user_id": user_id, 
                "username": username
            }
        })

    def on_disconnect(self, reason = None):
        sid = request.sid

        user = current_app.extensions['active_users'][sid]
        current_app.extensions['active_users'].remove_user(sid)

        leave_room('global')
        leave_room(f"user:{session.get('user_id')}")

        logger.info(f"User ID {user['user_id']} has disconnected with SID {sid}.")

        self.emit('user_left', {
            "status": "success", 
            "data": {
                "user_id": user['user_id'], 
                "username": user['username']
            }
        })


    def on_message(self, payload):
        sid = request.sid
        user = current_app.extensions['active_users'][sid]
        message = json.loads(payload)
        data = {
        "room": message['room'],
        "user_id": user['user_id'],
        "username": user['username'],
        "message": message['message'],
        "timestamp": message['timestamp']
        }
        self.emit('message', data, room=data['room'])


    def on_typing(self, data):
        sid = request.sid

        room = data.get('room')
        is_typing = data.get('isTyping')
        
        user = current_app.extensions['active_users'][sid]
        self.emit('typing', {
        'room': room,
        'user_id': user['user_id'],
        'username': user['username'],
        'isTyping': is_typing
            }, room=room, include_self=False)