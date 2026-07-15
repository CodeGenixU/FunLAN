from dotenv import load_dotenv
from backend.extension import Server, Configuration
from backend.route.api import api
from backend.route.auth import auth
from backend.route.admin import admin
from backend.socket.socket import ChatNamespace
from backend.socket.admin import AdminNamespace
import logging


logging.basicConfig(level=logging.INFO,
                    format='%(name)s - %(levelname)s - %(message)s')

logger = logging.getLogger(__name__)

load_dotenv()
logger.debug("Environment variables loaded successfully.")

config = Configuration()
logger.debug("Configuration object created successfully.")

server = Server(config)
logger.debug("Server created successfully.")

server.server.register_blueprint(api, url_prefix='/api')
server.server.register_blueprint(auth, url_prefix='/auth')
server.server.register_blueprint(admin, url_prefix='/admin')
server.socket.on_namespace(ChatNamespace("/chat"))
server.socket.on_namespace(AdminNamespace("/admin"))

server.run()
logger.info("Server is running.")