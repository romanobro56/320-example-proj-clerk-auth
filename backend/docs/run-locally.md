1. Make sure you're in `bugbounty/back-end/`

2. If your Docker container is set up but currently stopped, it can be restarted using:
```bash
docker start bug-bounty-pg
```

3.  Update the Postgres instance based on your Prisma schema (note: this will overwrite all tables):
```bash
npm run updatedb
```

4. Start the server:
```bash
npm run build
npm run dev
```

5. Monitor database contents using:
```bash
npx prisma studio

```

6. When you're finished you can stop your container using:
```bash
docker stop bug-bounty-pg
```
