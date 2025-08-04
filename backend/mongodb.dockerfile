FROM mongo:latest

RUN mkdir -p /var/log/mongodb && chmod -R 777 /var/log/mongodb

USER mongodb

CMD ["mongod", "--logpath", "/var/log/mongodb/mongod.log", "--logappend"]