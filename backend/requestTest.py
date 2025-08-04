''' This file exists to do all sorts of API test calls without using curl in a terminal '''

import datetime
import requests

#book detail testing

# url="http://localhost:8008/getData"
# data = {
#     "isbn13": "9781556434242"
# }
# response=requests.post(url, json=data)
# response.encoding="utf-8"

# print(str(response.status_code))
# print(response.json())

#comment post testing

# url="http://localhost:8008/postComment"
# data = {
#     "isbn13": "9781556434242",
#     "username": "johnDoe",
#     "datetime": str(datetime.datetime.now()),
#     "comment": "This book is amazing!"
# }
# response=requests.post(url, json=data)
# response.encoding="utf-8"

# print(str(response.status_code))
# print(response)

#data filter testing

# url="http://localhost:8008/filterData"
# params = {
#     "title": "the",
#     "minRating": 4,
#     "minPages": 200,
#     "minYear": 2000,
#     "categories": "History,Science",
#     "authors": "Preston Peet,Georg Wilhelm Friedrich Hegel,Mike Davis"
# }
# response=requests.get(url, params=params)
# response.encoding="utf-8"

# if response.status_code==200:
#     print(response.text)
#     try:
#         json_data=response.json()
#         print(json_data)
#     except ValueError:
#         print("json fuckup")
# else:
#     print(f"wrong response code {response.status_code}")

#user generation testing

url="http://localhost:8008/register"
data={
    "username": "johndoe4",
    "password": "password123",
    "email": "johndoe@example.com"
}

response=requests.post(url, json=data)

print("Status Code:", response.status_code)
print("response:", response.json())

#user login testing

url="http://localhost:8008/login"
data={
    "email": "johndoe@example.com",
    "password": "password123"
}

response=requests.post(url, json=data)

print("Status Code:", response.status_code)
if response.status_code==200:
    token=response.json()["accessToken"]
    print("JWT token: ", token)
else:
    print("login failed")

if token:
    url="http://localhost:8008/profile"
    headers={"Authorization": f"Bearer {token}"}

    response = requests.get(url, headers=headers)
    if response.status_code==200:
        print("profile data: ", response.json())
    else:
        print("something went wrong ", str(response.status_code))

    url="http://localhost:8008/getData"
    data = {
        "isbn13": "9781556434242"
    }
    response=requests.post(url, headers=headers, json=data)
    response.encoding="utf-8"

    print(str(response.status_code))
    print(response.json())

#     url="http://localhost:8008/addFav"
#     data={
#         "isbn13": "9781556434952"
#     }
#     response = requests.post(url, headers=headers, json=data)
#     print(response.json())

#     url="http://localhost:8008/removeFav"
#     data={
#         "isbn13": "9781556434952"
#     }
#     response = requests.post(url, headers=headers, json=data)
#     print(response.json())

#     url="http://localhost:8008/favBooks"
#     response = requests.get(url, headers=headers)
#     print(response.json())

    # url="http://localhost:8008/addRating"
    # data={
    #     "isbn13": "9781556434952",
    #     "rating": 4
    # }
    # response = requests.post(url, headers=headers, json=data)
    # print(response.json())

    # url="http://localhost:8008/updateRating"
    # data={
    #     "isbn13": "9781556434242",
    #     "rating": 3
    # }
    # response = requests.post(url, headers=headers, json=data)
    # print(response.json())

    # url="http://localhost:8008/deleteRating"
    # data={
    #     "isbn13": "9781556434952",
    # }
    # response = requests.post(url, headers=headers, json=data)
    # print(response.json())
