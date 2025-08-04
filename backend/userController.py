''' Controller file for managing users '''

from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (create_access_token, jwt_required, get_jwt_identity)
from logger import getLogger
from logicHandler import (createUser, loginUser, userAddFav, userDelFav, userAddRating,
    userUpdateRating, userDelRating, setUserData, setUserPwd, setOrder, userOrders)
from databaseHandler import findOneProj, addAudit

#očividně potřebuju blueprinty pro víc souborů
user_bp = Blueprint("user_bp", __name__)
logger = getLogger()

@user_bp.route("/register", methods=["POST"], endpoint="user_register")
def register():
    '''
    POST endpoint pro registraci uživatelů

    Očekává samé stringy pro možnost ukládat empty string "" (uživatel nezadal data)

    Expected JSON Payload:
    {
        "username": str,
        "password": str,
        "email": str,
        "pStreet": str,     # osobní adresa, ulice
        "pCity": str,       # osobní adresa, město
        "pPSC": str,        # osobní adresa, PSČ
        "fStreet": str,     # fakturační adresa, ulice
        "fCity": str,       # fakturační adresa, město
        "fPSC": str,        # fakturační adresa, PSČ
        "phone": str,       # telefon
        "company": str,
        "ic": str,          # IČ
        "dic": str,         # DIČ
        "gender": str,
        "birthDate": str,
        "ref": str,         # "reference na tuto stránku" ze zadání
        "gdpr": str,        # souhlas se zpracováním dat
        "favGenres" str     # oblíbené žánry oddělené středníkem ;
    }

    Returns:
        - 201: uživatel byl úspěšně vytvořen.
        - 409: uživatel se zadaným emailem nebo jménem již existuje.
    '''
    data=request.get_json()
    response=createUser(data)
    check=response["success"]
    if check:
        addAudit("Přidání uživatele", datetime.now(), None, data.get("email"))
        return response, 201
    return response, 409

#POST for security reasons
@user_bp.route("/login", methods=["POST"], endpoint="user_login")
def login():
    '''
    POST endpoint pro přihlašování uživatelů

    Expected JSON Payload:
    {
        "email": str,
        "password": str,
    }

    Returns:
        - 200: uživatel se přihlásil.
        - 401: uživatel se nepřihlásil z důvodu špatných přihlašovacích údajů
        nebo z důvodu, že zadaný uživatel neexistuje.
    '''
    data=request.get_json()
    response=loginUser(data)
    check=response["success"]
    if check:
        addAudit("Login", datetime.now(), None, data.get("email"))
        return response, 200
    return response, 401

@user_bp.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    '''
    POST endpoint pro obnovení JWT pokud existuje refresh token

    Returns:
        - 200 vrátí nový access token
    '''
    current_user = get_jwt_identity()
    new_access_token = create_access_token(identity=current_user)
    return jsonify(access_token=new_access_token), 200

@user_bp.route("/profile", methods=["GET"], endpoint="user_profile")
@jwt_required()
def profile():
    '''
    GET endpoint pro získání dat o uživateli

    Očekává JWT v headeru. 

    Returns:
        - 200: vrátí data o uživateli bez hesla
        - 401: nemohli být vráceny informace (špatný/chybějící JWT)
    '''
    user=get_jwt_identity()
    userData = findOneProj(2, {"email": user}, {"_id": 0, "password": 0})
    addAudit("Získání detailu uživatele", datetime.now(), user, None)
    return jsonify(userData), 200

@user_bp.route("/addFav", methods=["POST"], endpoint="user_add_favorite")
@jwt_required()
def addFavorite():
    '''
    POST endpoint pro přidání oblíbené knížky uživatele

    Očekává JWT v headeru. 
    
    Expected JSON payload:
    {
        "isbn13": str
    }

    Returns:
        - 201: úspěch
        - 400: neúspěch, špatné ISBN13
        - 409: neúspěch, knížka již je v oblíbených
    '''
    user=get_jwt_identity()
    data=request.get_json()
    isbn=data.get("isbn13")

    response=userAddFav(isbn, user)
    check=response["success"]
    if check:
        addAudit("Přidání oblíbené knížky", datetime.now(), user, isbn)
        return response, 201
    if check is None:
        return response, 400
    return response, 409
    

@user_bp.route("/removeFav", methods=["POST"], endpoint="user_remove_favorite")
@jwt_required()
def removeFavorite():
    '''
    POST endpoint pro odebrání oblíbené knížky uživatele

    Očekává JWT v headeru. 
    
    Expected JSON payload:
    {
        "isbn13": str
    }

    Returns:
        - 201: úspěch
        - 400: neúspěch, špatné ISBN13
    '''
    user=get_jwt_identity()
    data=request.get_json()
    isbn=data.get("isbn13")

    response=userDelFav(isbn, user)
    check=response["success"]
    if check:
        addAudit("Odebrání oblíbené knížky", datetime.now(), user, isbn)
        return response, 201
    return response, 400

@user_bp.route("/addRating", methods=["POST"], endpoint="user_add_rating")
@jwt_required()
def addRating():
    '''
    POST endpoint pro přidání hodnocení ke knížce

    Očekává JWT v headeru. 
    
    Expected JSON payload:
    {
        "isbn13": str
        "rating": int   #v rozmezí 1-5
    }

    Returns:
        - 201: úspěch
        - 400: neúspěch, špatné ISBN13
        - 409: neúspěch, uživatel již knížku ohodnotil
    '''
    user=get_jwt_identity()
    data=request.get_json()
    isbn=data.get("isbn13")
    rating=data.get("rating")

    response=userAddRating(isbn, user, rating)
    check=response["success"]
    if check:
        addAudit("Přidání hodnocení", datetime.now(), user, isbn)
        return response, 201
    if check is None:
        return response, 400
    return response, 409

@user_bp.route("/updateRating", methods=["POST"], endpoint="user_update_rating")
@jwt_required()
def updateRating():
    '''
    POST endpoint pro upravení hodnocení knížky

    Očekává JWT v headeru. 
    
    Expected JSON payload:
    {
        "isbn13": str
        "rating": int   #v rozmezí 1-5
    }

    Returns:
        - 201: úspěch
        - 400: neúspěch, špatné ISBN13 nebo stejné hodnocení jako je v databázi
        - 409: neúspěch, uživatel knížku neohodnotil
    '''
    user=get_jwt_identity()
    data=request.get_json()
    isbn=data.get("isbn13")
    newRating=data.get("rating")

    response=userUpdateRating(isbn, user, newRating)
    check=response["success"]
    if check:
        addAudit("Upravení hodnocení", datetime.now(), user, isbn)
        return response, 201
    if check is None:
        return response, 400
    return response, 409

@user_bp.route("/deleteRating", methods=["POST"], endpoint="user_delete_rating")
@jwt_required()
def deleteRating():
    '''
    POST endpoint pro přidání hodnocení ke knížce

    Očekává JWT v headeru. 
    
    Expected JSON payload:
    {
        "isbn13": str
    }

    Returns:
        - 201: úspěch
        - 400: neúspěch, špatné ISBN13
        - 409: neúspěch, uživatel knížku neohodnotil
    '''
    user=get_jwt_identity()
    data=request.get_json()
    isbn=data.get("isbn13")

    response=userDelRating(isbn, user)
    check=response["success"]
    if check:
        addAudit("Odebrání hodnocení", datetime.now(), user, isbn)
        return response, 201
    if check is None:
        return response, 400
    return response, 409

@user_bp.route("/changeData", methods=["POST"], endpoint="change_user_data")
@jwt_required()
def setData():
    '''
    POST endpoint pro úpravu dat uživatele

    Očekává samé stringy pro možnost ukládat empty string "" (uživatel nezadal data)

    Expected JSON Payload:
    {
        "pStreet": str,     # osobní adresa, ulice
        "pCity": str,       # osobní adresa, město
        "pPSC": str,        # osobní adresa, PSČ
        "fStreet": str,     # fakturační adresa, ulice
        "fCity": str,       # fakturační adresa, město
        "fPSC": str,        # fakturační adresa, PSČ
        "phone": str,       # telefon
        "company": str,
        "ic": str,          # IČ
        "dic": str,         # DIČ
        "gender": str,
        "birthDate": str,
        "ref": str,         # "reference na tuto stránku" ze zadání
        "gdpr": str,        # souhlas se zpracováním dat
        "favGenres" str     # oblíbené žánry oddělené středníkem ;
    }

    Returns:
        - 201: data byla upravena
    '''
    data=request.get_json()
    user=get_jwt_identity()

    response=setUserData(user, data)
    addAudit("Upravení dat uživatele", datetime.now(), user, user)
    return response, 201

@user_bp.route("/changePwd", methods=["POST"], endpoint="change_password")
def setPwd():
    '''
    POST endpoint pro změnu hesla uživatele

    Expected JSON Payload:
    {
        "email": str,
        "password": str,
    }

    Returns:
        - 201: heslo bylo změněno.
        - 409: uživatel s daným emailem neexistuje
    '''
    data=request.get_json()
    response=setUserPwd(data)
    check=response["success"]
    if check:
        addAudit("Přidání uživatele", datetime.now(), None, data.get("email"))
        return response, 201
    return response, 409

@user_bp.route("/addOrder", methods=["POST"], endpoint="add_book_order")
@jwt_required()
def addOrder():
    '''
    POST endpoint pro uložení objednávky uživatele

    Expected JSON Payload:
    {
        "pStreet": str,     # osobní adresa, ulice
        "pCity": str,       # osobní adresa, město
        "pPSC": str,        # osobní adresa, PSČ
        "fStreet": str,     # fakturační adresa, ulice
        "fCity": str,       # fakturační adresa, město
        "fPSC": str,        # fakturační adresa, PSČ
        "phone": str,       # telefon
        "company": str,
        "ic": str,          # IČ
        "dic": str,         # DIČ
        "payMethod": str,   # způsob platby
        "totalPrice": str,  # plná cena objednávky
        "isbns": str,       # ISBN13 knížek oddělené středníkem ;
        "gdpr": str         # souhlas se zpracováním dat
    }

    Returns:
        - 201: data byla uložena
    '''
    data=request.get_json()
    user=get_jwt_identity()

    response=setOrder(user, data)
    addAudit("Objednávka knížek", datetime.now(), user, response["_id"])
    return response, 201

@user_bp.route("/getOrders", methods=["GET"], endpoint="get_book_orders")
@jwt_required()
def getOrders():
    '''
    GET endpoint pro získání dat o objednávkách uživatele

    Returns:
        - 200: data o objednávkách
    '''
    user=get_jwt_identity()

    response=userOrders(user)
    return jsonify(response), 200
