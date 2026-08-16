from flask import Flask
from flask_session import Session
from flask_cors import CORS
from flask_socketio import SocketIO

from pathlib import Path
from dataclasses import dataclass
from datetime import timedelta
import logging

from .service.users import ActiveUsers
from .database.model import db
from .exceptions import SessionConfigError
from auth import login_manager

logger = logging.getLogger(__name__)

@dataclass
class Configuration():

    REQUIRED_ATTRS = {
    'filesystem': 'SESSION_FILE_DIR',
    'redis': 'SESSION_REDIS',
    'memcached': 'SESSION_MEMCACHED',
    'sqlalchemy': 'SESSION_SQLALCHEMY',
    }

    SECRET_KEY: str = "FunLAN"
    SESSION_USE_SIGNER: bool = True
    
    
    SESSION_PERMANENT: bool = False
    SESSION_TYPE: str = "filesystem"
    
    UPLOAD_FOLDER = "upload"
    PERMANENT_SESSION_LIFETIME: timedelta = timedelta(days=1)
    
    SESSION_FILE_DIR: str = "sessions"
    SESSION_REDIS = None
    SESSION_SQLALCHEMY = None
    SQLALCHEMY_DATABASE_URI: str= "sqlite:///app.db"
    SQLALCHEMY_TRACK_MODIFICATIONS: bool = False
    SESSION_MEMCACHED = None

    USER_DATABASE_URI: str = "sqlite:///users.db"

    def validate(self) -> None:

        if self.SESSION_TYPE not in Configuration.REQUIRED_ATTRS:
            raise SessionConfigError(f"Invalid session type: '{self.SESSION_TYPE}'")

        required_config = Configuration.REQUIRED_ATTRS[self.SESSION_TYPE]
        if not getattr(self, required_config, None):
            raise SessionConfigError(
                f"{self.SESSION_TYPE.capitalize()} is selected but {required_config} is not configured."
                )
        
class Server():
    def __init__(self, config: Configuration):

        logger.debug("Validating configuration...")
        try :
            config.validate()
        except SessionConfigError as e:
            logger.error(f"Configuration validation failed: {e}")
        except Exception as e:
            logger.critical(f"An unexpected error occurred during configuration validation: {e}")
            raise
        logger.info("Configuration validated successfully.")

        self.server = Flask(__name__)
        logger.debug("Flask server instance created successfully.")

        self.server.extensions["active_users"] = ActiveUsers()
        logger.debug("ActiveUsers extension initialized successfully.")

        self.server.config["SQLALCHEMY_DATABASE_URI"] = config.SQLALCHEMY_DATABASE_URI
        self.server.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = config.SQLALCHEMY_TRACK_MODIFICATIONS
        
        logger.debug("Initializing database...")
        try :
            db.init_app(self.server)
        except Exception as e:
            logger.critical(f"An unexpected error occurred while initializing the database: {e}")
            raise
        logger.info("Database initialized successfully.")
        self.db = db

        self.BASE_PATH = Path(self.server.instance_path)
        self.BASE_PATH.mkdir(parents=True, exist_ok=True)
        logger.debug("Instance path created successfully at %s", self.BASE_PATH)

        self.server.config["SECRET_KEY"] = config.SECRET_KEY
        self.server.config["SESSION_USE_SIGNER"] = config.SESSION_USE_SIGNER

        self.server.config["SESSION_PERMANENT"] = config.SESSION_PERMANENT
        if config.SESSION_PERMANENT:
            self.server.config["PERMANENT_SESSION_LIFETIME"] = config.PERMANENT_SESSION_LIFETIME

        self.SESSION_TYPE = config.SESSION_TYPE
        self.server.config["SESSION_TYPE"] = self.SESSION_TYPE

        if self.SESSION_TYPE == 'filesystem':
            self.SESSION_FILE_DIR_PATH = self.BASE_PATH / config.SESSION_FILE_DIR
            self.server.config["SESSION_FILE_DIR"] = str(self.SESSION_FILE_DIR_PATH)
            self.SESSION_FILE_DIR_PATH.mkdir(parents=True, exist_ok=True)
            logger.debug("Session file directory created successfully at %s", self.SESSION_FILE_DIR_PATH)

        elif self.SESSION_TYPE == 'redis':
            self.server.config["SESSION_REDIS"] = config.SESSION_REDIS 
            logger.debug("Redis session configuration initialized successfully.")
        
        elif self.SESSION_TYPE == 'memcached':
            self.server.config["SESSION_MEMCACHED"] = config.SESSION_MEMCACHED
            logger.debug("Memcached session configuration initialized successfully.")
        
        elif self.SESSION_TYPE == 'sqlalchemy':
            self.server.config["SESSION_SQLALCHEMY"] = self.db
            logger.debug("SQLAlchemy session configuration initialized successfully.")

        logger.info("Session configuration initialized successfully for type: %s", self.SESSION_TYPE)

        self.server.config["UPLOAD_FOLDER"] = self.BASE_PATH / config.UPLOAD_FOLDER
        self.server.config["UPLOAD_FOLDER"].mkdir(parents=True, exist_ok=True)
        logger.info("Upload folder created successfully at %s", self.server.config["UPLOAD_FOLDER"])

        CORS(self.server, supports_credentials=True)

        Session(self.server)

        login_manager.init_app(self.server)

        self.socket = SocketIO(self.server, cors_allowed_origins="*", manage_session= False)
        self.server.extensions["socketio"] = self.socket
        logger.info("SocketIO initialized successfully.")

        logger.info("Server configuration successfully completed.")

    def run(self):
        if not self.server:
            raise ValueError("Server is not created")
        if not self.socket:
            raise ValueError("Socket is not created")

        with self.server.app_context():
            db.create_all()
        logger.info("Database tables created successfully.")

        self.socket.run(self.server, host="0.0.0.0", port=5000, debug=True)
        logger.info("Server is running.")