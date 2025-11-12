## How To Set Up The Backend

1. Download and set up [Docker](https://www.docker.com/)

2. Install dependecies:
```bash
cd ./back-end
npm install
```
4. Create a `.env` file in `back-end/` containing:
```
DATABASE_URL="postgresql://admin:secret@localhost:5432/mydb"
```

5. Initialize a dockerized Postgres instance:
```bash
docker run --name bug-bounty-pg -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=mydb -p 5432:5432 -d postgres
```

6.  Update the Postgres instance based on your Prisma schema:
```bash
npm run updatedb
```