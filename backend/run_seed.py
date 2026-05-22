import asyncio

from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import PyMongoError

from config import DB_NAME, MONGO_URL
from seed import seed_curriculum


async def main() -> None:
    client = AsyncIOMotorClient(MONGO_URL, serverSelectionTimeoutMS=3000)
    try:
        await client.admin.command("ping")
        await seed_curriculum(client[DB_NAME])
    finally:
        client.close()


if __name__ == "__main__":
    try:
        asyncio.run(main())
        print("Seed complete.")
    except PyMongoError as exc:
        print(f"Seed failed: MongoDB is not connected. {exc}")
        raise SystemExit(1)
