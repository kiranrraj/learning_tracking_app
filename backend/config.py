import os

MONGO_URL = os.getenv(
    "MONGO_URL",
    "mongodb://mongoAdmin:H3110%40W0r1d%40V3RY%40Str0ng%40@localhost:27017/?authSource=admin",
)
DB_NAME = "learntrack"
