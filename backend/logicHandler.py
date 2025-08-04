''' Logic file '''

from datetime import datetime
from flask_jwt_extended import (create_access_token, create_refresh_token)
import bcrypt
from logger import getLogger
from databaseHandler import (findOne, findOneProj, findProj, updateOne, insertOne, updateOneCheck,
    averageNew, averageUpdate, averageRemove, updateOneFilter, addAudit, insertOneID)

logger=getLogger()

def bookDetail(isbn, user):
    ''' funkce pro získání detailu knihy '''
    result=findOne(1, {"isbn13": isbn})
    if result:
        result["_id"]=str(result["_id"])

        if user:
            alreadyRated=findOneProj(2, {"email": user, "ratings.isbn13": isbn},
                {"ratings": {"$elemMatch": {"isbn13": isbn}}})

            if alreadyRated is None:
                result.update({"this_user_rating": 0})
            else:
                result.update({"this_user_rating": alreadyRated["ratings"][0]["rating"]})
        result.update({"success": True})
        return result
    return {"success": False, "message": "book doesnt exist"}

def bookFilter(isbn10, isbn13, title, minRating, minPages, minYear, categories, authors, user):
    ''' funkce pro filtrování knih '''
    query={}

    if user:
        userData=findOneProj(2, {"email": user}, {"favorites": 1})
        favoriteIsbns = [fav["isbn13"] for fav in userData["favorites"]]
        query["isbn13"]={"$in": favoriteIsbns}
    else:
        query["active"]=True

    if isbn10 is not None and isbn10!="":
        query["isbn10"]={"$regex": isbn10, "$options": "i"}
    if isbn13 is not None and isbn13!="":
        query["isbn13"]={"$regex": isbn13, "$options": "i"}
    if title is not None and title!="":
        query["title"]={"$regex": title, "$options": "i"}
    if minRating is not None and minRating>0:
        query["average_rating"]={"$gte": minRating}
    if minPages is not None and minPages>0:
        query["num_pages"]={"$gte": minPages}
    if minYear is not None and minYear>0:
        query["published_year"]={"$gte": minYear}
    if categories:
        query["categories.category"]={"$in": categories}
    if authors:
        query["authors.author"]={"$in": authors}

    projection = {
        "_id": 0,
        "isbn13": 1,
        "isbn10": 1,
        "title": 1,
        "authors": 1,
        "thumbnail": 1,
        "price": 1
    }

    filteredData=findProj(1, query, projection)
    result=[]
    for d in filteredData:
        result.append(d)
    return result

def cdbBook(data):
    ''' funkce pro vkládání knih z CDB '''
    for book in data:
        newBook={}
        logger.info(book)
        for k in book.keys():
            if k=="authors":
                authors=[{"author": author.strip()} for author in book[k].split(";")]
                newBook[k]=authors
            elif k=="categories":
                categories=[{"category": category.strip()} for category in book[k].split(",")]
                newBook[k]=categories
            else:
                newBook[k]=book[k]
        newBook.update({"active": True, "comments": [],
                "user_ratings": {"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}, "user_count": 0,
                "user_avg": 0.0, "total_ratings_count": newBook["ratings_count"],
                "total_average_rating": newBook["average_rating"]})
        exists=findOne(1, {"isbn13": book["isbn13"]})
        if exists:
            updateOne(1, {"_id": exists["_id"]}, {"$set": {"active": True, "price": newBook["price"]}})
            addAudit("Aktivace knihy", str(datetime.now()), "CDB", {"isbn13": newBook["isbn13"], "price": newBook["price"]})
            logger.info("book exists")
        else:
            insertOne(1, book)
            newBooks=newBooks+1
            addAudit("Přidání nové knihy", str(datetime.now()), "CDB", {"isbn13": newBook["isbn13"], "price": newBook["price"]})
            logger.info("added new book")
    return newBooks

def userComment(isbn, datetime, comment, user):
    ''' funkce pro přidání komentáře '''
    username = findOneProj(2, {"email": user}, {"_id": 0, "username": 1})

    exists=findOne(1, {"isbn13": isbn})
    if exists:
        updateOne(1, {"_id": exists["_id"]}, {"$push": {"comments":
            {"username": username["username"], "datetime": datetime, "comment": comment}}})
        return {"success": True}
    return {"success": False}

def createUser(data):
    ''' funkce pro vytvoření uživatele '''
    username=data.get("username")
    password=data.get("password")
    email=data.get("email")

    pStreet=data.get("pStreet")
    pCity=data.get("pCity")
    pPSC=str(data.get("pPSC"))

    fStreet=data.get("fStreet")
    fCity=data.get("fCity")
    fPSC=str(data.get("fPSC"))
    phone=str(data.get("phone"))
    company=data.get("company")
    ic=str(data.get("ic"))
    dic=str(data.get("dic"))

    gender=data.get("gender")
    birthDate=data.get("birthDate")
    ref=data.get("ref")
    gdpr=data.get("gdpr")

    favGenres=data.get("favGenres")

    exists=findOne(2, {"$or": [{"username": username}, {"email": email}]})
    if exists:
        logger.info("Unsuccessful registration occurred due to existing credentials.")
        return {"success": False, "message": "An account with this username or email already exists"}

    hashPassword=bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
    genres=[{"genre": fg.strip()} for fg in favGenres.split(";")]
    newUser={"username": username, "password": hashPassword, "email": email,
             "favorites": [], "ratings": [], "pStreet": pStreet, "pCity": pCity,
             "pPSC": pPSC, "fStreet": fStreet, "fCity": fCity, "fPSC": fPSC,
             "phone": phone, "company": company, "ic": ic, "dic": dic, "gender": gender,
             "birthDate": birthDate, "ref": ref, "gdpr": gdpr, "favGenres": genres}
    insertOne(2, newUser)
    logger.info("Successful registration.")
    return {"success": True, "message": "User created"}

def setUserPwd(data):
    ''' funkce pro změnu hesla uživatele '''
    password=data.get("password")
    email=data.get("email")

    exists=findOne(2, {"email": email})
    if not exists:
        logger.info("Unsuccessful password change attempt.")
        return {"success": False, "message": "An account with this email doesnt exist"}

    hashPassword=bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
    updateOne(2, {"email": email}, {"$set": {"password": hashPassword}})
    return {"success": True, "message": "User updated"}

def setUserData(user, data):
    ''' funkce pro nastavení dat uživatele '''
    pStreet=data.get("pStreet")
    pCity=data.get("pCity")
    pPSC=str(data.get("pPSC"))

    fStreet=data.get("fStreet")
    fCity=data.get("fCity")
    fPSC=str(data.get("fPSC"))
    phone=str(data.get("phone"))
    company=data.get("company")
    ic=str(data.get("ic"))
    dic=str(data.get("dic"))

    gender=data.get("gender")
    birthDate=data.get("birthDate")
    ref=data.get("ref")
    gdpr=data.get("gdpr")

    favGenres=data.get("favGenres")

    genres=[{"genre": fg.strip()} for fg in favGenres.split(";")]
    newData={"pStreet": pStreet, "pCity": pCity, "pPSC": pPSC, "fStreet": fStreet,
             "fCity": fCity, "fPSC": fPSC, "phone": phone, "company": company, "ic": ic,
             "dic": dic, "gender": gender, "birthDate": birthDate, "ref": ref, "gdpr": gdpr,
             "favGenres": genres}
    updateOne(2, {"email": user}, {"$set": newData})
    return {"success": True, "message": "User updated"}

def setOrder(user, data):
    ''' funkce pro uložení objednávky uživatele '''
    pStreet=data.get("pStreet")
    pCity=data.get("pCity")
    pPSC=str(data.get("pPSC"))

    fStreet=data.get("fStreet")
    fCity=data.get("fCity")
    fPSC=str(data.get("fPSC"))

    phone=str(data.get("phone"))
    company=data.get("company")
    ic=str(data.get("ic"))
    dic=str(data.get("dic"))

    gdpr=data.get("gdpr")

    payMethod=data.get("payMethod")
    totalPrice=data.get("totalPrice")
    isbns=data.get("isbns")
    ordISBNS=[]
    for isbn in isbns.split(";"):
        priceData=findOneProj(1, {"isbn13": isbn}, {"_id": 0, "price": 1})
        ordISBNS.append({"isbn13": str(isbn), "price": priceData["price"]})

    orderDate=str(datetime.now())
    newData={"pStreet": pStreet, "pCity": pCity, "pPSC": pPSC, "fStreet": fStreet,
             "fCity": fCity, "fPSC": fPSC, "phone": phone, "company": company, "ic": ic,
             "dic": dic, "payMethod": payMethod, "totalPrice": totalPrice, "gdpr": gdpr,
             "isbns": ordISBNS, "email": user, "orderDate": orderDate, "orderState": "VYŘIZOVANÁ"}
    _id=insertOneID(4, newData)

    addresses=findOneProj(2, {"email": user}, {"_id": 0, "pStreet": 1, "pCity": 1, "pPSC": 1,
        "fStreet": 1, "fCity": 1, "fPSC": 1})
    if addresses["pStreet"] or addresses["pCity"] or addresses["pPSC"] == "":
        updateOne(2,{"email": user}, {"$set": {"pStreet": pStreet, "pCity": pCity, "pPSC": pPSC}})
    if addresses["fStreet"] or addresses["fCity"] or addresses["fPSC"] == "":
        updateOne(2,{"email": user}, {"$set": {"fStreet": fStreet, "fCity": fCity, "fPSC": fPSC}})

    return {"success": True, "_id": str(_id)}

def userOrders(user):
    ''' funkce pro vrácení všech objednávek uživatele '''
    data=findProj(4, {"email": user}, {"_id": 0})
    result=[]
    for d in data:
        result.append(d)

    for r in result:
        for isbnDict in r["isbns"]:
            detail=findOneProj(1, {"isbn13": isbnDict["isbn13"]}, {"_id": 0, "title": 1,
                "thumbnail": 1})
            isbnDict.update({"title": detail["title"], "thumbnail": detail["thumbnail"]})

    return result

def loginUser(data):
    ''' funkce pro přihlášení uživatele '''
    email=data.get("email")
    password=data.get("password")

    user=findOne(2, {"email": email})
    if user:
        hashPassword=user["password"]
        if bcrypt.checkpw(password.encode("utf-8"), hashPassword):
            accessToken=create_access_token(identity=email)
            refreshToken = create_refresh_token(identity=email)
            logger.info("A user logged in.")
            return {"accessToken": accessToken, "refreshToken": refreshToken, "success": True}
        #wrong login information
        #pylint hodně nesnáší vidět "else:"
        logger.info("A user provided invalid login information.")
        return {"success": False, "error": "Invalid login information"}
    #user does not exist
    logger.info("User doesn't exist.")
    return {"success": False, "error": "Invalid login information"}

def userAddFav(isbn, user):
    ''' funkce pro přidání oblíbené knihy '''
    exists=findOne(1, {"isbn13": isbn})
    if exists:
        alreadyFavorite=findOne(2, {"email": user, "favorites": {"isbn13": isbn}})
        if alreadyFavorite:
            return {"success": False, "message": "book is already favorited"}
        updateOne(2, {"email": user}, {"$push": {"favorites": {"isbn13": isbn}}})
        return {"success": True, "message": "posted new favorite book"}
    return {"success": None, "message": "couldnt find the book"}

def userDelFav(isbn, user):
    ''' funkce pro odstranění oblíbené knihy '''
    result=updateOneCheck(2, {"email": user}, {"$pull": {"favorites": {"isbn13": isbn}}})
    if result.modified_count>0:
        return {"success": True, "message": "removed favorite book"}
    return {"success": False, "message": "couldnt find the book"}

def userAddRating(isbn, user, rating):
    ''' funkce pro přidání hodnocení '''
    exists=findOne(1, {"isbn13": isbn})
    if exists:
        alreadyRated=findOne(2, {"email": user, "ratings": {"$elemMatch": {"isbn13": isbn}}})
        if alreadyRated:
            return {"success": False, "message": "book is already rated by this user"}
        updateOne(2, {"email": user}, {"$push": {"ratings": {"isbn13": isbn, "rating": rating}}})
        averageNew(isbn, rating)
        return {"success": True, "message": "new rating added"}
    return {"success": None, "message": "couldnt find the book"}

def userUpdateRating(isbn, user, newRating):
    ''' funkce pro upravení hodnocení '''
    exists=findOne(1, {"isbn13": isbn})
    if exists:
        alreadyRated=findOneProj(2, {"email": user, "ratings.isbn13": isbn},
            {"ratings": {"$elemMatch": {"isbn13": isbn}}})

        if alreadyRated is None:
            return {"success": False, "message": "book is not rated by this user"}

        oldRating=alreadyRated["ratings"][0]["rating"]
        if oldRating==newRating:
            return {"success": None, "message": "same rating was presented"}

        updateOneFilter(2, {"email": user, "ratings.isbn13": isbn}, {"$set":
            {"ratings.$[elem].rating": newRating}}, [{"elem.isbn13": isbn}])
        averageUpdate(isbn, oldRating, newRating)
        return {"success": True, "message": "updated rating"}

    return {"success": None, "message": "couldnt find the book"}

def userDelRating(isbn, user):
    ''' funkce pro odstranění hodnocení '''
    exists=findOne(1, {"isbn13": isbn})
    if exists:
        alreadyRated=findOneProj(2, {"email": user, "ratings.isbn13": isbn},
            {"ratings": {"$elemMatch": {"isbn13": isbn}}})

        if alreadyRated is None:
            return {"success": False, "message": "book is not rated by this user"}

        oldRating=alreadyRated["ratings"][0]["rating"]
        updateOne(2, {"email": user}, {"$pull": {"ratings": {"isbn13": isbn, "rating": oldRating}}})
        averageRemove(isbn, oldRating)
        return {"success": True, "message": "rating removed"}
    return {"success": None, "message": "couldnt find the book"}
