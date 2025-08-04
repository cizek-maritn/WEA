''' File for handling databae calls '''

from datetime import datetime
from flask import g
from logger import getLogger

logger = getLogger()

def chooseDatabase(num):
    '''
    Funkce pro výběr MongoDB kolekce pomocí čísla

    Returns: specifická MongoDB kolekce
    '''
    collections={1: g.books, 2: g.users, 3: g.audits, 4: g.orders}
    return collections.get(num)

def deactivateBooks(user):
    '''
    Funkce pro nastavení všech knížek na neaktivní
    '''
    g.books.update_many({}, {"$set": {"active": False}})
    addAudit("Deaktivace všech knížek", str(datetime.now()), user, None)
    logger.info("Deactivated all books.")

def findOne(num, query):
    '''
    Funkce pro výběr jednoho záznamu v databázi

    Returns: specifický záznam z databáze
    '''
    collection=chooseDatabase(num)
    return collection.find_one(query)

def updateOne(num, criteria, val):
    '''
    Funkce pro úpravu jednoho záznamu v databázi
    '''
    collection=chooseDatabase(num)
    collection.update_one(criteria, val)

def updateOneCheck(num, criteria, val):
    '''
    Funkce pro úpravu jednoho záznamu v databázi

    Returns: data o průběhu úpravy
    '''
    collection=chooseDatabase(num)
    return collection.update_one(criteria, val)

def updateOneFilter(num, criteria, val, filters):
    '''
    Funkce pro úpravu jednoho záznamu v databázi s filtry
    '''
    collection=chooseDatabase(num)
    collection.update_one(criteria, val, array_filters=filters)

def insertOne(num, val):
    '''
    Funkce pro vložení záznamu do databáze
    '''
    collection=chooseDatabase(num)
    collection.insert_one(val)

def insertOneID(num, val):
    '''
    Funkce pro vložení záznamu do databáze, vrací _id
    '''
    collection=chooseDatabase(num)
    _id = collection.insert_one(val)
    return _id.inserted_id

def aggregate(num, query):
    '''
    Funkce pro použití MongoDB agregace

    Returns: výstup z agregace (například záznamy o autorech)
    '''
    collection=chooseDatabase(num)
    return collection.aggregate(query)

def findProj(num, query, proj):
    '''
    Funkce pro získání záznamů z databáze s použitím projekce

    Returns: nalezená data
    '''
    collection=chooseDatabase(num)
    return collection.find(query, proj)

def findOneProj(num, query, proj):
    '''
    Funkce pro získání jednoho záznamu z databáze s použitím projekce

    Returns: nalezená data
    '''
    collection=chooseDatabase(num)
    return collection.find_one(query, proj)

def calculateAverages(isbn):
    '''
    Funkce pro vypočítání průměrného hodnocení knížky
    '''
    data = findOneProj(1, {"isbn13": isbn}, {"_id": 0, "user_ratings": 1, "user_count": 1,
        "ratings_count": 1, "average_rating": 1, "total_ratings_count": 1})

    userSum=sum(int(r)*count for r, count in data["user_ratings"].items())
    if data["user_count"]==0:
        userAvg=0
    else:
        userAvg=userSum/data["user_count"]

    avg1=(data["ratings_count"]/data["total_ratings_count"])*data["average_rating"]
    avg2=(data["user_count"]/data["total_ratings_count"])*userAvg

    totalAvg=round(avg1+avg2, 2)

    updateOne(1, {"isbn13": isbn}, {"$set": {"user_avg": userAvg,
        "total_average_rating": totalAvg}})

def averageNew(isbn, rating):
    '''
    Funkce pro přepočítání dat hodnocení knížky při přidání hodnocení
    '''
    updateOne(1, {"isbn13": isbn}, {"$inc": {f"user_ratings.{rating}": 1,
        "user_count": 1, "total_ratings_count": 1}})
    calculateAverages(isbn)

def averageUpdate(isbn, oldRating, newRating):
    '''
    Funkce pro přepočítání dat hodnocení knížky při úpravě hodnocení
    '''
    updateOne(1, {"isbn13": isbn}, {"$inc": {f"user_ratings.{oldRating}": -1,
        f"user_ratings.{newRating}": 1}})
    calculateAverages(isbn)

def averageRemove(isbn, rating):
    '''
    Funkce pro přepočítání dat hodnocení knížky při odebrání hodnocení
    '''
    updateOne(1, {"isbn13": isbn}, {"$inc": {f"user_ratings.{rating}": -1,
        "user_count": -1, "total_ratings_count": -1}})
    calculateAverages(isbn)

def allAuthors():
    '''
    Funkce pro získání všech autorů
    '''
    data=aggregate(1, [
        #zbaví se question mark dat
        {"$match": {
        "active": True,
        "authors.author": {"$not": {"$regex": ".*\\?.*"}}
        }},
        {"$unwind": "$authors"},
        {"$match": {
        "authors.author": {"$not": {"$regex": ".*\\?.*"}},
        "authors.author": {"$regex": "\S"}  #zbaví se white space dat
        }},
        {"$group": {"_id": "$authors.author"}},
        {"$sort": {"_id": 1}}
    ])
    #print(data)
    cleanData=[item["_id"] for item in data]
    return cleanData

def allCats():
    '''
    Funkce pro získání všech kategorií
    '''
    data=aggregate(1, [
        #zbaví se question mark dat
        {"$match": {
        "active": True,
        "categories.category": {"$not": {"$regex": ".*\\?.*"}}
        }},
        {"$unwind": "$categories"},
        {"$match": {
        "categories.category": {"$not": {"$regex": ".*\\?.*"}},
        "categories.category": {"$regex": "\S"}  #zbaví se white space dat
        }},
        {"$group": {"_id": "$categories.category"}},
        {"$sort": {"_id": 1}}
    ])
    #print(data)
    cleanData=[item["_id"] for item in data]
    return cleanData

def addAudit(name, dt, user, data):
    '''
    Funkce pro přidání auditu
    '''
    if user is None:
        user="anon"
    if data is None:
        data="no input"
    val={"action": name, "datetime": str(dt), "user": user, "input": data}
    insertOne(3, val)
