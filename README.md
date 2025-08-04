# NTI/WEA skupina 9

Martin Čížek a Jan Reisiegel

## Porty a endpointy

React frontend: port 3008

Flask backend: port 8008, spustí mockování databáze pokud se nezakomentuje řádek volájící funkci initMock()

Mongo Express: port 10008, username: admin09, password: admin09

MongoDB: port 50008

Dokumentace endpointů se nachází na Swaggeru (port 8008/swagger).

## Lokální spuštění a testování

Pro lokální spuštění máme docker-compose.local.yaml. Příkaz pro spuštění je "docker-compose -f docker-compose.local.yaml up --build"

Pro produkční nasazení máme docker-compose.prod.yaml.

Pro vytvoření mockové databáze stačí dojít na localhost:8008. (Musí být povolený řádek initMock() ve funkci hello_world v restController.py)

Pro kontrolu kvality kódu byl použit pylint. Jakmile běží kontejner s backendem je potřeba použít příkaz "docker-compose -f docker-compose.local.yaml exec sk09-web pylint --rcfile=/app/.pylintrc /app > pylint_report.txt" pro vygenerování souboru "pylint_report.txt" v hlavním adresáři projektu.

Testovat API cally se dá i pomocí souboru backend/requestTest.py (musí se vždy přepsat soubor).

Testování curl ve VS Code:

$headers = @{
"accept" = "_/_"
"Content-Type" = "application/json"
}

$body = @'
[
{
"isbn13": "9780099449867",
"isbn10": "0099449862",
"title": "Elephant",
"categories": "Short stories, American",
"subtitle": "And Other Stories",
"authors": "Douglas Stone;Bruce Patton;Sheila Heen",
"thumbnail": "http://books.google.com/books/content?id=QfNgQfTKcg0C&printsec=frontcover&img=1&zoom=1&source=gbs_api",
"description": "...",
"published_year": 2004,
"average_rating": 3.6,
"num_pages": 306,
"ratings_count": 327
},
{
"isbn13": "9780140449136",
"isbn10": "0140449132",
"subtitle": "Classical Literature",
"authors": "Homer;Robert Fagles",
"thumbnail": "http://books.google.com/books/content?id=abcd&printsec=frontcover&img=1&zoom=1&source=gbs_api",
"description": "...",
"published_year": 1998,
"average_rating": 4.0,
"num_pages": 683,
}
]
'@

Invoke-RestMethod -Uri "http://localhost:8008/data" -Method Post -Headers $headers -Body $body

## Docker konfigurace

backend.dockerfile: Stáhne potřebné Python doplňky vypsané v requirements.txt a spustí main.py.

frontend.dockerfile:

docker-compose: Backend běží pod jménem sk09-web na portu 8008. Frontend se jmenuje frontend a běží na portu 3008. Mongo_db zařizuje chod mongoDB na portu 50008. Mongo-express se stará o funkci databázového klienta Mongo Express na portu 10008.
