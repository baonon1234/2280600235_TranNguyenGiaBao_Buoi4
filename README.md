# CRUD API using data2.js

Instructions:

1. Install dependencies:

```bash
npm install
```

2. Start server:

```bash
npm start
```

3. API endpoints (base http://localhost:3000):

- `GET /roles` - list roles
- `GET /roles/:id` - get role
- `POST /roles` - create role (body: `{ name, description }`)
- `PUT /roles/:id` - update role
- `DELETE /roles/:id` - delete role
- `GET /roles/:id/users` - get users for role id

- `GET /users` - list users
- `GET /users/:username` - get user by username
- `POST /users` - create user (body: `{ username, password, email, fullName, avatarUrl, status, loginCount, role }`)
- `PUT /users/:username` - update user
- `DELETE /users/:username` - delete user

Use `curl` / Postman / file `requests.http` to test.


