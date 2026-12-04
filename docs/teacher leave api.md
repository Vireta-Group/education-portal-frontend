# EPS API: Teacher Leave

Module: **Teacher Management > Leave** (leave types, teacher leave balances, leave applications and their review).

- All paths below are relative to the base URL (set in `.env`).
- All endpoints require a bearer token: `Authorization: Bearer <token>`
- Requests and responses are `application/json`.

---

## Endpoints

### Leave types

| # | Method | Path | Purpose |
|---|--------|------|---------|
| 1 | `GET` | `/leaves/types` | List leave types |
| 2 | `POST` | `/leaves/types` | Create a leave type |
| 3 | `POST` | `/leaves/types/{leaveType}/update` | Update a leave type |
| 4 | `POST` | `/leaves/types/{leaveType}/delete` | Delete a leave type |

### Leave balances

| # | Method | Path | Purpose |
|---|--------|------|---------|
| 5 | `GET` | `/leaves/balances` | List leave balances |
| 6 | `POST` | `/leaves/balances` | Create a leave balance |

### Leave applications

| # | Method | Path | Purpose |
|---|--------|------|---------|
| 7 | `GET` | `/leaves/applications` | List leave applications |
| 8 | `POST` | `/leaves/apply` | Submit a leave application |
| 9 | `POST` | `/leaves/applications/{application}/review` | Approve or reject an application |
| 10 | `POST` | `/leaves/applications/{application}/cancel` | Cancel an application |

Path parameters are all uuid: `{leaveType}` is the leave type `id`, `{application}` is the application `id`.

Note: only list endpoints use `GET`. Every action uses `POST`. There is no update or delete endpoint for balances or applications, and no show endpoint for any resource.

---

## Response format

Success:

```json
{
  "status": "success",
  "message": "...",
  "data": {}
}
```

- `status` is always `"success"`.
- `message` is present on POST endpoints only.
- `data` is an array for list endpoints and an object for the others. The delete leave type endpoint returns no `data`.
- On create leave type (#2), update leave type (#3) and cancel application (#10), `data` can also be `null` (spec allows `object | null`), so handle it.

Errors:

| Status | Meaning | Body |
|--------|---------|------|
| `401` | Unauthenticated | `{ "message": string }` |
| `404` | Record not found | `{ "message": string }` |
| `422` | Validation error | `{ "message": string, "errors": { "<field>": [string, ...] } }` |

`404` applies only to endpoints with a path parameter (#3, #4, #9, #10). `422` applies only to #2, #3, #6, #8, #9 and #10. List endpoints and delete return `401` (and `404` for delete) only.

**Exception: cancel application (#10) returns a different 422 body.** It is not the validation shape above:

```json
{
  "status": "error",
  "message": "Only pending or approved applications can be cancelled."
}
```

This one has `status: "error"` and no `errors` object.

---

## 1. List leave types

`GET /leaves/types`

- Response `200`: `data` is an array of [LeaveType](#leavetype).
- Errors: `401`

## 2. Create leave type

`POST /leaves/types`

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `leave_type_name` | string | Yes | max 100 |
| `default_days` | integer | Yes | min 1, max 365 |
| `leave_type_name_bn` | string or null | No | max 200 |
| `description` | string or null | No | |
| `is_paid` | boolean or null | No | |
| `is_active` | boolean or null | No | |

- Response `201`: message `Leave type created successfully.`, `data` is a [LeaveType](#leavetype) or `null`.
- Errors: `401`, `422`

## 3. Update leave type

`POST /leaves/types/{leaveType}/update`

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `leave_type_name` | string | No | max 100 |
| `default_days` | integer | No | min 1, max 365 |
| `leave_type_name_bn` | string or null | No | max 200 |
| `description` | string or null | No | |
| `is_paid` | boolean or null | No | |
| `is_active` | boolean or null | No | |

- All fields are optional.
- Response `200`: message `Leave type updated successfully.`, `data` is a [LeaveType](#leavetype) or `null`.
- Errors: `401`, `404`, `422`

## 4. Delete leave type

`POST /leaves/types/{leaveType}/delete`

- No request body.
- Response `200`: message `Leave type deleted successfully.` (no `data`).
- Errors: `401`, `404`

---

## 5. List leave balances

`GET /leaves/balances`

- Response `200`: `data` is an array of [TeacherLeaveBalance](#teacherleavebalance).
- Errors: `401`

## 6. Create leave balance

`POST /leaves/balances`

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `teacher_id` | string | Yes | uuid |
| `academic_year_id` | string | Yes | uuid |
| `leave_type_id` | string | Yes | uuid |
| `total_days` | integer | Yes | min 1, max 365 |
| `used_days` | integer or null | No | min 0 |

- `remaining_days` is not in the request body, it comes back in the response.
- Response `201`: message `Leave balance created successfully.`, `data` is a [TeacherLeaveBalance](#teacherleavebalance).
- Errors: `401`, `422`

---

## 7. List leave applications

`GET /leaves/applications`

- Response `200`: `data` is an array of [TeacherLeaveApplication](#teacherleaveapplication).
- Errors: `401`

## 8. Apply for leave

`POST /leaves/apply`

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `teacher_id` | string | Yes | uuid |
| `leave_type_id` | string | Yes | uuid |
| `start_date` | string | Yes | `date-time` |
| `end_date` | string | Yes | `date-time` |
| `reason` | string | Yes | max 2000 |
| `academic_year_id` | string or null | No | uuid |

- `total_days` is not in the request body, it comes back in the response.
- Response `201`: message `Leave application submitted successfully.`, `data` is a [TeacherLeaveApplication](#teacherleaveapplication).
- Errors: `401`, `422`

## 9. Review leave application

`POST /leaves/applications/{application}/review`

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `status` | string | Yes | `approved` or `rejected` |
| `review_remarks` | string or null | No | max 500 |

- Response `200`: message `Leave application reviewed successfully.`, `data` is a [TeacherLeaveApplication](#teacherleaveapplication).
- Errors: `401`, `404`, `422`

## 10. Cancel leave application

`POST /leaves/applications/{application}/cancel`

- No request body.
- Only **pending or approved** applications can be cancelled.
- Response `200`: message `Leave application cancelled successfully.`, `data` is a [TeacherLeaveApplication](#teacherleaveapplication) or `null`.
- Errors: `401`, `404`, `422` (special shape, see [Response format](#response-format))

---

## Schemas

### LeaveType

| Field | Type | Nullable |
|-------|------|----------|
| `id` | string | No |
| `tenant_id` | string | No |
| `leave_type_name` | string | No |
| `leave_type_name_bn` | string | Yes |
| `description` | string | Yes |
| `default_days` | integer | No |
| `is_paid` | boolean | No |
| `is_active` | boolean | No |
| `created_at` | string (`date-time`) | Yes |

### TeacherLeaveBalance

| Field | Type | Nullable |
|-------|------|----------|
| `id` | string | No |
| `tenant_id` | string | No |
| `teacher_id` | string | No |
| `academic_year_id` | string | No |
| `leave_type_id` | string | No |
| `total_days` | integer | No |
| `used_days` | integer | No |
| `remaining_days` | integer | No |
| `created_at` | string (`date-time`) | Yes |

### TeacherLeaveApplication

| Field | Type | Nullable |
|-------|------|----------|
| `id` | string | No |
| `tenant_id` | string | No |
| `teacher_id` | string | No |
| `leave_type_id` | string | No |
| `academic_year_id` | string | Yes |
| `start_date` | string (`date`) | No |
| `end_date` | string (`date`) | No |
| `total_days` | integer | No |
| `reason` | string | No |
| `status` | string | No |
| `reviewed_by` | string | Yes |
| `review_remarks` | string | Yes |
| `reviewed_at` | string (`date-time`) | Yes |
| `created_at` | string (`date-time`) | Yes |

---

## Important notes

- **Date format differs on applications:** `start_date` and `end_date` are `date-time` in the apply request but `date` in the response.
- `is_paid` and `is_active` are nullable in requests but always boolean in responses.
- `total_days` (application) and `remaining_days` (balance) are returned by the server, never sent in requests.
- Application `status` values seen in the spec: `approved` and `rejected` (review), and `pending` is implied by the cancel rule. Cancel is allowed only from pending or approved.
- A leave balance is per teacher, per academic year and per leave type. It is created manually through #6.
- Not defined in the spec: filters on list endpoints, the initial application `status` value, whether applying checks the balance, whether approval or cancellation changes `used_days` and `remaining_days`, whether a leave type that is in use can be deleted, and whether an already reviewed application can be reviewed again.