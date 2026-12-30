# Self-Service Virtual Labs Portal — Backend API & Postman Guide

> Base URL: `http://127.0.0.1:8000/api`
>
> This guide is assembled from the project's shared URL configurations, previously discussed models, and the endpoint behavior already tested in Postman. Where the exact serializer contract or permission class was not available in the shared context, the request is marked **VERIFY**. Check the corresponding serializer/view before treating that example as definitive.

## 1. Postman setup

Create a Postman environment variable:

| Variable | Value |
|---|---|
| `base_url` | `http://127.0.0.1:8000/api` |
| `access_token` | Access token returned by login |
| `refresh_token` | Refresh token returned by login |
| `user_id` | UUID of a user |
| `admin_id` | UUID of an Admin |
| `lab_id` | UUID of a lab |
| `category_id` | UUID of a category |
| `template_id` | UUID of a lab template |

For protected requests, select **Authorization → Bearer Token** and set `{{access_token}}`.
For JSON requests, select **Body → raw → JSON** and use:

```http
Content-Type: application/json
```

Replace example IDs and credentials with values from your own database. Never share real access or refresh tokens.

## 2. Roles

| Role | Intended scope |
|---|---|
| `USER` | Own account and own labs; read the catalog |
| `ADMIN` | Manage assigned users and their labs; manage catalog |
| `SUPER_ADMIN` | Global user, Admin, quota and lab management |

The role matrix below describes the intended project rules. A URL pattern alone does not prove authorization; verify each view's `permission_classes` and object-level checks.

---

# 3. Accounts app

Base path: `/api/accounts/`

## 3.1 Authentication

### Login

- **POST** `/login/`
- Access: Public
- Body:

```json
{
  "email": "user2@test.com",
  "password": "YOUR_PASSWORD"
}
```

- Expected: `200 OK`; response contains access and refresh tokens.

### Refresh access token

- **POST** `/refresh/`
- Access: Refresh token
- Body:

```json
{
  "refresh": "{{refresh_token}}"
}
```

- Expected: `200 OK`; response contains a new access token (exact response depends on SimpleJWT configuration).

### Logout

- **POST** `/logout/`
- Access: Authenticated user
- Body:

```json
{
  "refresh": "{{refresh_token}}"
}
```

- Expected: success response; refresh token is blacklisted if token blacklisting is configured.

### Register

- **POST** `/register/`
- Access: Public
- Body (**VERIFY serializer-required fields**):

```json
{
  "email": "newuser@example.com",
  "password": "StrongTestPassword123!",
  "first_name": "New",
  "last_name": "User"
}
```

- Expected: account created. In this project, a newly registered user is inactive until an Admin or Super Admin activates/assigns them.

## 3.2 User assignment and status

### Assign a user to an Admin

- **POST** `/users/{{user_id}}/assign-admin/`
- Intended access: `SUPER_ADMIN`
- Body (**VERIFY exact field name in AssignUserView**):

```json
{
  "admin_id": "{{admin_id}}"
}
```

- Expected: user is assigned to the selected Admin.

### Change a user's global status

- **PATCH** `/users/{{user_id}}/status/`
- Intended access: `SUPER_ADMIN`
- Body:

```json
{
  "is_active": true
}
```

- To deactivate, use `false`.

## 3.3 Managed users

### List managed users

- **GET** `/managed-users/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body: none
- Admin should see assigned users; Super Admin should see the scope implemented by the view.

### Change managed user's status

- **PATCH** `/managed-users/{{user_id}}/status/`
- Intended access: `ADMIN` for assigned users; `SUPER_ADMIN` according to view policy
- Body:

```json
{
  "is_active": false
}
```

- Previously tested success response:

```json
{
  "message": "User status updated successfully.",
  "email": "newuser@test.com",
  "is_active": false
}
```

### Retrieve managed user

- **GET** `/managed-users/{{user_id}}/`
- Intended access: `ADMIN` for assigned users; `SUPER_ADMIN` according to view policy
- Body: none

### Create managed user

- **POST** `/managed-users/create/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body (**VERIFY serializer-required fields**):

```json
{
  "email": "manageduser@example.com",
  "password": "StrongTestPassword123!",
  "first_name": "Managed",
  "last_name": "User"
}
```

### Update managed user

- **PUT/PATCH** `/managed-users/{{user_id}}/update/`
- Intended access: `ADMIN` for assigned users; `SUPER_ADMIN` according to view policy
- Example body (**VERIFY allowed update fields**):

```json
{
  "first_name": "Updated",
  "last_name": "User",
  "email": "updateduser@example.com"
}
```

### Delete managed user

- **DELETE** `/managed-users/{{user_id}}/delete/`
- Intended access: `ADMIN` for assigned users; `SUPER_ADMIN` according to view policy
- Body: none

## 3.4 Global users and Admin accounts

### List all users

- **GET** `/all-users/`
- Intended access: `SUPER_ADMIN`
- Body: none

### Create Admin

- **POST** `/admins/create/`
- Intended access: `SUPER_ADMIN`
- Body (**VERIFY serializer-required fields**):

```json
{
  "email": "newadmin@example.com",
  "password": "StrongTestPassword123!",
  "first_name": "New",
  "last_name": "Admin"
}
```

### Update Admin

- **PUT/PATCH** `/admins/{{admin_id}}/update/`
- Intended access: `SUPER_ADMIN`
- Example body (**VERIFY allowed update fields**):

```json
{
  "first_name": "Updated",
  "last_name": "Admin"
}
```

### Delete Admin

- **DELETE** `/admins/{{admin_id}}/delete/`
- Intended access: `SUPER_ADMIN`
- Body: none

### Change user role

- **PATCH** `/users/{{user_id}}/role/`
- Intended access: `SUPER_ADMIN`
- Body (**VERIFY exact role field name**):

```json
{
  "role": "ADMIN"
}
```

Valid project roles: `USER`, `ADMIN`, `SUPER_ADMIN`. Follow any safeguards implemented in the view (for example, preventing changes to the last Super Admin).

## 3.5 Quotas

### List role quota defaults

- **GET** `/quotas/roles/`
- Intended access: `SUPER_ADMIN`
- Body: none

### Create/update role quota defaults

- **POST** `/quotas/roles/`
- Intended access: `SUPER_ADMIN`
- Body (**VERIFY whether this view accepts POST and its exact fields**):

```json
{
  "role": "USER",
  "max_labs": 3,
  "max_cpu": 2,
  "max_ram": 4096
}
```

### Retrieve/update one role quota

- **GET/PUT/PATCH** `/quotas/roles/USER/`
- Intended access: `SUPER_ADMIN`
- Example PATCH body:

```json
{
  "max_labs": 5,
  "max_cpu": 4,
  "max_ram": 8192
}
```

Repeat with `ADMIN` or `SUPER_ADMIN` as appropriate.

### Retrieve/update one user's quota

- **GET/PATCH** `/users/{{user_id}}/quota/`
- Intended access: `SUPER_ADMIN`
- Example PATCH body:

```json
{
  "max_labs": 5,
  "max_cpu": 3,
  "max_ram": 6144
}
```

## 3.6 Change password and search

### Change password

- **POST** `/change-password/`
- Intended access: Authenticated user
- Body (**VERIFY exact serializer field names**):

```json
{
  "old_password": "CURRENT_PASSWORD",
  "new_password": "NewStrongPassword123!",
  "confirm_password": "NewStrongPassword123!"
}
```

### Search users

- **GET** `/users/search/?search=user`
- Intended access: `ADMIN`, `SUPER_ADMIN` (verify view permissions)
- Body: none
- Query string examples:

```text
/users/search/?search=ahmed
/users/search/?search=user2@test.com
/users/search/?search=48adfdaa-24cb-4802-8597-24903de2d216
```

---

# 4. Catalog app

Base path: `/api/catalog/`

The URL configuration registers `categories` and `templates` with a DRF `DefaultRouter`. Standard ModelViewSet routes are therefore expected, subject to the actual ViewSet implementation.

## 4.1 Categories

### List categories

- **GET** `/categories/`
- Intended access: all authenticated roles
- Body: none

### Create category

- **POST** `/categories/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body (**VERIFY serializer fields**):

```json
{
  "name": "Programming",
  "description": "Programming and software development labs"
}
```

### Retrieve category

- **GET** `/categories/{{category_id}}/`
- Intended access: all authenticated roles
- Body: none

### Replace/update category

- **PUT** `/categories/{{category_id}}/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body:

```json
{
  "name": "Programming",
  "description": "Programming and software development labs"
}
```

### Partially update category

- **PATCH** `/categories/{{category_id}}/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body:

```json
{
  "description": "Updated category description"
}
```

### Delete category

- **DELETE** `/categories/{{category_id}}/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body: none

## 4.2 Lab templates

### List templates

- **GET** `/templates/`
- Intended access: all authenticated roles
- Body: none

### Create template

- **POST** `/templates/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body (**VERIFY serializer-required fields and category relationship format**):

```json
{
  "name": "Python Development",
  "description": "Python development environment",
  "configuration": {},
  "provider": "DOCKER",
  "image_name": "python:3.12",
  "is_active": true,
  "category": "{{category_id}}"
}
```

### Retrieve template

- **GET** `/templates/{{template_id}}/`
- Intended access: all authenticated roles
- Body: none

### Replace/update template

- **PUT** `/templates/{{template_id}}/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body:

```json
{
  "name": "Python Development",
  "description": "Python development environment",
  "configuration": {},
  "provider": "DOCKER",
  "image_name": "python:3.12",
  "is_active": true,
  "category": "{{category_id}}"
}
```

### Partially update template

- **PATCH** `/templates/{{template_id}}/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body:

```json
{
  "is_active": false
}
```

### Delete template

- **DELETE** `/templates/{{template_id}}/`
- Intended access: `ADMIN`, `SUPER_ADMIN`
- Body: none

---

# 5. Labs app

Base path: `/api/labs/`

The examples below reflect the Labs API behavior already tested in this project. Lab start/stop currently changes the database status only; it does not provision or stop a Docker container.

## 5.1 List labs

- **GET** `/`
- Access:
  - `USER`: own labs
  - `ADMIN`: own labs and labs of assigned users
  - `SUPER_ADMIN`: all labs
- Body: none

Optional query parameters:

```text
/?search=Python
/?status=RUNNING
/?template={{template_id}}
/?owner=user2@test.com
```

## 5.2 Create lab

- **POST** `/`
- Access: authenticated `USER`, `ADMIN`, `SUPER_ADMIN`
- Body:

```json
{
  "template": "{{template_id}}",
  "cpu_limit": 1,
  "ram_limit": 2048
}
```

Example with the project's Python Development template:

```json
{
  "template": "6e0be17a-e517-4108-a2f6-da4ec512bb22",
  "cpu_limit": 1,
  "ram_limit": 2048
}
```

- Expected: `201 Created`.
- The authenticated user becomes the lab owner.
- Storage is initialized by the backend with its model defaults.

## 5.3 Retrieve lab

- **GET** `/{{lab_id}}/`
- Access: owner, Admin managing the owner, or Super Admin
- Body: none

## 5.4 Update lab

- **PATCH** `/{{lab_id}}/`
- Access: owner, Admin managing the owner, or Super Admin
- Example body:

```json
{
  "cpu_limit": 1,
  "ram_limit": 2048,
  "storage_limit": 10,
  "mount_path": "/workspace"
}
```

Only send fields you want to change. CPU and RAM updates are checked against the user's quota.

### Full update

- **PUT** `/{{lab_id}}/`
- Same access as PATCH.
- The current update serializer treats the listed fields as optional; confirm this behavior in the current serializer.

## 5.5 Start lab

- **POST** `/{{lab_id}}/start/`
- Access: owner, Admin managing the owner, or Super Admin
- Body: none
- Expected: `200 OK` when the transition is allowed; status becomes `RUNNING`.

## 5.6 Stop lab

- **POST** `/{{lab_id}}/stop/`
- Access: owner, Admin managing the owner, or Super Admin
- Body: none
- Expected: `200 OK` when the lab is currently `RUNNING`; status becomes `STOPPED`.

## 5.7 List lab events

- **GET** `/{{lab_id}}/events/`
- Access: owner, Admin managing the owner, or Super Admin
- Body: none
- Returns event history for that lab, newest first.

## 5.8 Delete lab

- **DELETE** `/{{lab_id}}/`
- Access: owner, Admin managing the owner, or Super Admin
- Body: none
- Expected: `204 No Content`.
- A DELETE event is recorded before the lab is removed.

---

# 6. Suggested Postman test order

1. Register a test USER.
2. Log in as Super Admin and activate/assign the user.
3. Log in as the USER and verify login, refresh and logout.
4. Log in as Admin and test managed-user listing, details, status and updates.
5. As Super Admin, test Admin creation, role management and quotas.
6. As Admin/Super Admin, create a category and a template.
7. As USER, list catalog categories and templates.
8. As USER, create a lab within quota.
9. Test lab retrieve, update, events, start and stop.
10. Test ownership restrictions using a different USER account.
11. Test Admin access to assigned versus unassigned users.
12. Test Super Admin global access.
13. Test deletion last, after all other lab tests.

# 7. Important expected errors to test

| Scenario | Expected status (typical) |
|---|---:|
| Missing/invalid access token | 401 |
| Authenticated but forbidden role | 403 |
| Object outside user's permitted scope | 403 or 404, depending on queryset/permission implementation |
| Invalid JSON or serializer validation | 400 |
| Lab CPU/RAM quota exceeded | 400 |
| Maximum lab count exceeded | 400 |
| Lab not found | 404 |
| Successful creation | 201 |
| Successful deletion | 204 |

Exact status codes and response messages are determined by the corresponding views and exception handling.

# 8. Implementation notes / items to verify

- Confirm exact request fields in `accounts/serializers.py` and `catalog/serializers.py`. The marked **VERIFY** payloads are examples based on the project's known model fields and prior endpoint behavior, not guaranteed serializer contracts.
- Confirm HTTP methods and permission classes in each Accounts view. The URL configuration does not define them.
- Confirm whether `AssignUserView` accepts POST or PATCH. The current URL pattern does not specify the method.
- Confirm whether the role-quota collection endpoint accepts POST, and which methods are implemented by `RoleQuotaView`.
- Confirm whether category/template list endpoints expose inactive records to regular users.
- Do not expose `LabCredential.password_hash` in API responses.
- Do not use real passwords or tokens in a committed README. Use environment variables or placeholders.
- Docker/Proxmox provisioning is outside the current CRUD scope.
