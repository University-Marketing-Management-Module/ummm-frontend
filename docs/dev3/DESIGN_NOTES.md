# Dev3 Frontend Design Notes

## 1. Reminder Rules

### Purpose
Allow authorized staff to configure waiting periods for automated reminders.

### Frontend screen
- Display existing reminder rules.
- Show the configured waiting period.
- Allow authorized staff to update reminder settings.
- Display loading, success and error states.

### API
- GET /api/v1/admin/reminder-rules
- PUT /api/v1/admin/reminder-rules

### Permission
TEMPLATE_MANAGE

### Notes
The exact reminder rule fields and reminder scheduling behaviour must follow the backend implementation.

---

## 2. Chatbot Handover

### Purpose
Allow applicants to interact with the FAQ chatbot and request assistance from staff when necessary.

### Applicant chatbot widget
- Display the conversation.
- Allow applicants to enter messages.
- Display chatbot responses.
- Support handover requests with a reason.
- Show a clear indication when a handover is requested.

### Staff chatbot review
- Display chatbot sessions.
- Allow authorized staff to review conversations.
- Provide access to the related enquiry.

### API
- POST /api/v1/chatbot/sessions
- POST /api/v1/chatbot/sessions/{id}/messages
- GET /api/v1/chatbot/sessions

### Permission
CHAT_REVIEW for staff review.

### Notes
The exact handover request fields, session statuses and staff assignment workflow require confirmation with the backend implementation.

---

## 3. Engagement Reports

### Purpose
Allow authorized staff to view applicant engagement and communication reports.

### Frontend screen
- Provide a date range selection.
- Request engagement report data.
- Display available report information.
- Support JSON, XLSX and PDF formats.
- Display loading and error states.

### API
GET /api/v1/reports/engagement

Query parameters:
- from
- to
- format (json, xlsx or pdf)

### Permission
REPORT_VIEW

### Notes
The exact report metrics and response structure must follow the backend implementation.

---

## 4. General Frontend Notes

- Use the shared API client at src/shared/lib/api-client.ts.
- Keep Dev3 code inside src/dev3/communication, src/dev3/lead and src/dev3/offer.
- Do not modify other developers' module folders.
- Use the shared API contract as the source of truth for endpoint paths and permissions.
- Display appropriate loading, empty and error states when functionality is implemented.
- Do not expose staff-only screens or actions to applicants.
