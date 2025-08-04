''' Controller file for managing things that aren't books or users '''

import csv
import random
from datetime import datetime
from flask import Blueprint
from logger import getLogger
from databaseHandler import deactivateBooks, findOne, updateOne, insertOne, addAudit

#očividně potřebuju blueprinty pro víc souborů
rest_bp = Blueprint("rest_bp", __name__)
logger = getLogger()

#Deafultní Hello World funkce, spouští mockovaní pokud není mockovací řádek zakomentovaný
@rest_bp.route("/")
def hello_world():
    '''
    Funkce pro zobrazení Hello World

    Funkce spouští mockování databáze
    '''
    logger.info('Hello World endpoint was accessed')
    #Zatím takové "temporary" řešení jak namockovat databázi. Do produkce se tento řádek zakomentuje
    initMock()
    addAudit("Mock DB", datetime.now(), "Mock DB", "data_mock.csv")
    return "Hello Docker World"

def initMock():
    '''
    Funkce pro vytvoření mockové databáze knih.

    Bere data z data_mock.csv a postupně je vkládá do databáze.
    Funkce kontroluje, zda knížka již existuje v databázi.
    '''
    #Data vkládám jako Python dict, ale csv data jsou v listech. Musím převádět na dict.
    logger.info("======================INITIATING MOCKING======================")
    #deactivate all entries
    deactivateBooks("Mock DB")
    dict_keys=["isbn13", "isbn10", "title", "subtitle", "authors", "categories",
               "thumbnail", "description", "published_year", "average_rating",
               "num_pages", "ratings_count"]
    with open("data_mock.csv", mode="r", encoding='ISO-8859-1')as file:
        csvFile = csv.reader(file)
        for line in csvFile:
            dataDict={}
            #Převod listu na dict
            for i in range(0,len(line)):
                if i==4:
                    authors=[{"author": author.strip()} for author in line[i].split(";")]
                    dataDict[dict_keys[i]]=authors
                elif i==5:
                    categories=[{"category": category.strip()} for category in line[i].split(",")]
                    dataDict[dict_keys[i]]=categories
                elif i<8:
                    dataDict[dict_keys[i]]=line[i]
                elif i==9:
                    try:
                        dataDict[dict_keys[i]]=float(line[i])
                    except ValueError:
                        dataDict[dict_keys[i]]=0.1
                else:
                    try:
                        dataDict[dict_keys[i]]=int(line[i])
                    except ValueError:
                        dataDict[dict_keys[i]]=0
            price=round(random.random()*250, 2)
            if price<20:
                price=0.00
            dataDict.update({"active": True, "comments": [],
                "user_ratings": {"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}, "user_count": 0,
                "user_avg": 0.0, "total_ratings_count": dataDict["ratings_count"],
                "total_average_rating": dataDict["average_rating"], "price": price})
            #Vrací None pokud záznm neexistuje. Hledám podle ISBN13, protože je unikátní.
            exists=findOne(1, {"isbn13": dataDict["isbn13"]})
            if exists:
                updateOne(1, {"_id": exists["_id"]}, {"$set": {"active": True, "price": price}})
                addAudit("Aktivace knihy", str(datetime.now()), "Mock DB", {"isbn13": dataDict["isbn13"], "price": price})
                logger.info("book exists")
            else:
                insertOne(1, dataDict)
                addAudit("Přidání knihy", str(datetime.now()), "Mock DB", {"isbn13": dataDict["isbn13"], "price": price})
                logger.info("added new book")
    logger.info("======================MOCKING COMPLETED======================")
