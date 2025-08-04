''' Main Flask aplikace '''

import os
from datetime import timedelta
from flask import Flask, g
from flask_cors import CORS
from flask_swagger_ui import get_swaggerui_blueprint
from pymongo import MongoClient
from flask_jwt_extended import JWTManager
from restController import rest_bp
from bookController import book_bp
from userController import user_bp
from logger import getLogger

app = Flask(__name__)
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "your-secret-key")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=3)
app.config["JWT_REFRESH_TOKEN_EXPIRES"] = timedelta(days=7)
jwt=JWTManager(app)

app.register_blueprint(rest_bp)
app.register_blueprint(book_bp)
app.register_blueprint(user_bp)
CORS(app)

mongo_uri = os.getenv("MONGO_URI")
client = MongoClient(mongo_uri)

db = client.flask_db
books = db.books
users = db.users
audits = db.audits
orders = db.orders

SWAGGER_URL="/swagger"
API_URL="/static/swagger.json"

swagger_bp=get_swaggerui_blueprint(SWAGGER_URL, API_URL, config={"app_name": "Book Catalogue API"})
app.register_blueprint(swagger_bp, url_prefix=SWAGGER_URL)

logger = getLogger()

@app.before_request
def before_request():
    '''
    Funkce pro předávání MongoDB kolekcí
    '''
    g.books = books
    g.users = users
    g.audits = audits
    g.orders = orders

#if __name__ == "__main__":
#    app.run(host='0.0.0.0')
