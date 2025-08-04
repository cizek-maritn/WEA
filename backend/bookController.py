''' Controller file for managing books '''

from datetime import datetime
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from logger import getLogger
from databaseHandler import (allCats, deactivateBooks, allAuthors, addAudit)
from logicHandler import (bookDetail, bookFilter, cdbBook, userComment)

#očividně potřebuju blueprinty pro víc souborů
book_bp = Blueprint("book_bp", __name__)
logger = getLogger()

#házení dat do frontendu, vrací data v JSONu
@book_bp.route("/getData", methods=["POST"])
def getData():
    '''
    Funkce pro vrácení všech detailů o jedné knížce
    Může přijímat JWT, ale není nutný. JWT přidá do výstupu hodnocení knížky uživatelem.
    Hodnocení je pod "this_user_rating".
    this_user_rating se rovná nule pokud uživatel knížku nehodnotil, jinak se rovná hodnocení.

    Expected JSON payload:
    {
        "isbn13": str
    }

    Returns:
        - JSON string se všemi údaji o knížce.
    '''
    data=request.get_json()
    isbn=data.get("isbn13")
    user=None
    try:
        verify_jwt_in_request(optional=True)
        user=get_jwt_identity()
    except Exception as e:
        logger.error(e)

    response=bookDetail(isbn, user)
    check=response["success"]
    if not check:
        return response, 400

    #addAudit("Deatil knihy", datetime.now(), user, data)
    return jsonify(response), 201

@book_bp.route("/getAuthors", methods=["GET"])
def getAuthors():
    '''
    Funkce pro vrácení všech autorů v databázi

    Returns:
        - JSON string se všema autorama.
    '''

    response=allAuthors()
    return jsonify(response)

@book_bp.route("/getCategories", methods=["GET"])
def getCategories():
    '''
    Funkce pro vrácení všech kategorií knížek v databázi

    Returns:
        - JSON string se všema kategoriema.
    '''
    response=allCats()
    return jsonify(response)

@book_bp.route("/filterData", methods=["GET"])
def filterData():
    '''
    GET endpoint pro vrácení filtrovaných dat

    Expected arguments:
    {
        "isbn10": str,
        "isbn13": str,
        "title": str,
        "minRating": float,
        "minPages": int,
        "minYear": int,
        "categories": str,  # individual categories separated with a comma ,
        "authors": str      # individual authors separated with a comma ,
        "favorites": str    # musí být True, nemůže být true, TRUE ani trUe
    }

    Returns:
        - JSON string se všemi výsledky pro daná filtrační kritéria
    '''
    isbn10=request.args.get("isbn10")
    isbn13=request.args.get("isbn13")
    title=request.args.get("title")
    minRating=request.args.get("minRating", type=float)
    minPages=request.args.get("minPages", type=int)
    minYear=request.args.get("minYear", type=int)
    categories=request.args.get("categories", "").split(",")
    categories = [category for category in categories if category]
    authors=request.args.get("authors", "").split(",")
    authors = [author for author in authors if author]
    favorites=request.args.get("favorites")
    user=None

    if favorites=="True":
        try:
            verify_jwt_in_request(optional=True)
            user=get_jwt_identity()
        except Exception as e:
            logger.error(e)

    result=bookFilter(isbn10, isbn13, title, minRating, minPages, minYear, categories, authors, user)
    #addAudit("Filtrování dat", datetime.now(), user, request.args)
    return jsonify(result)

#Snad funkční přebírání dat přes POST
@book_bp.route("/data", methods=["POST"])
def recieve_data():
    '''
    POST endpoint pro příjem dat z centrální databáze

    Očekává JSON payload se strukturou dle wea.nti.tul.cz:1337/swagger

    Provádí kontrolu existence dat

    Returns:
        - JSON string s informací o počtu nově přidaných knížek
    '''
    data=request.get_json()
    newBooks=0
    logger.info("======================INITIATING DATABASE DATA TRANSFER======================")
    deactivateBooks("CDB")
    newBooks=cdbBook(data)
    logger.info("======================ADDED BOOKS FROM REMOTE DB======================")
    return jsonify({"message": "Data processed successfully", "books_added": newBooks}), 201

@book_bp.route("/postComment", methods=["POST"])
@jwt_required()
def postComment():
    '''
    POST endpoint pro přidání koentáře

    Expected JSON payload:
    {
        "isbn13": str,
        "username": str,
        "datetime": str,
        "comment": str,
    }

    Returns:
        - 201 úspěšné přidání komentáře
        - 400 nepodařilo se najít knížku s daným ISBN13
    '''
    data=request.get_json()
    isbn=data.get("isbn13")
    dt=data.get("datetime")
    comment=data.get("comment")
    user=get_jwt_identity()
    response=userComment(isbn, dt, comment, user)
    check=response["success"]
    if check:
        addAudit("Přidání komentáře", datetime.now(), user, isbn)
        return response, 201
    return response, 400

# @book_bp.route("/favBooks", methods=["GET"])
# @jwt_required()
# def favBookData():
#     '''
#     GET endpoint pro získání dat o oblíbených knížkách uživatele
#     Knížkymají stejný formát jako u endpointu /filterData

#     Očekává JWT v headeru.

#     Returns:
#         - 200: vrátí data o knížkách
#         - 400: nemohli být vráceny informace o knížkách (uživatel neexistuje)
#     '''
#     user=get_jwt_identity()
#     favorites=findOneProj(2, {"email": user}, {"_id": 0, "favorites": 1})
#     books=[]
#     if favorites:
#         projection = {
#             "_id": 0,
#             "isbn13": 1,
#             "isbn10": 1,
#             "title": 1,
#             "authors": 1,
#             "thumbnail": 1,
#         }
#         for f in favorites["favorites"]:
#             isbn=f.get("isbn13")
#             exists=findOne(1, {"isbn13": isbn})
#             if exists:
#                 filteredData=findOneProj(1, {"isbn13": isbn}, projection)
#                 books.append(filteredData)
#         return jsonify(books), 200
#     return jsonify({"message": "couldnt find user"}), 400

# #Funkce pro testování některých věcí přes web
# @book_bp.route("/test", methods=("GET", "POST"))
# def index():
#     '''
#     Testovací endpoint.

#     Hodí databázová data to templatu

#     Funkce do produkce nepůjde, ale zatím jí tady nechám.
#     '''
#     #Zobrazení věcí, co už v databázi jsou
#     all_books = g.books.find()
#     return render_template("index.html", books=all_books)
