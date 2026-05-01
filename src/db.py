from pymongo import MongoClient
from datetime import datetime, timedelta
import random

client = MongoClient("mongodb://yogarajansujeevan2002_db_user:IOTBDA81@ac-die1gpm-shard-00-00.1kws2ir.mongodb.net:27017,ac-die1gpm-shard-00-01.1kws2ir.mongodb.net:27017,ac-die1gpm-shard-00-02.1kws2ir.mongodb.net:27017/parkingDB?ssl=true&replicaSet=atlas-4j3m4l-shard-0&authSource=admin&appName=ParkingSystem")
db = client["parkingDB"]
collection = db["slot-history"]

data = []
start = datetime(2024, 1, 1)

for i in range(1500):
    data.append({
        "timestamp": start + timedelta(minutes=i),
        "status": random.choice(["FREE", "OCCUPIED"]),
        "distance": round(random.uniform(1, 10), 2),
        "slot_id": f"S{random.randint(1, 3)}"
    })

collection.insert_many(data)

print("✅ Basic dataset inserted")