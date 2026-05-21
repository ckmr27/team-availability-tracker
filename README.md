# Team Availability Tracker

A beginner-friendly web application built with HTML, CSS, vanilla JavaScript, and Python Flask.

## Overview

This project shows a team dashboard with member names, roles, and availability status badges. Users can click a badge to toggle a member between `AVAILABLE` and `BUSY`. Status changes are saved to a local SQLite database.

## Project Structure

- `backend/app.py` - Flask backend server and API endpoints.
- `frontend/index.html` - Frontend page structure and layout.
- `frontend/style.css` - Visual styling for the dashboard.
- `frontend/script.js` - Frontend logic for loading data and toggling status.
- `database/team.db` - Local SQLite database file created automatically.
- `.gitignore` - Files and folders excluded from version control.
- `.env.example` - Example environment variables for local configuration.
- `requirements.txt` - Python dependencies.

## Features

- Clean dashboard card design inspired by the reference image.
- Conditional status badge colors:
  - `AVAILABLE` → green badge with green dot.
  - `BUSY` → orange badge with orange dot.
- Click a badge to toggle status instantly.
- Backend API updates persisted in SQLite.
- Floating `Watch Tutorial` button in the page corner.

## Setup

1. Create and activate a Python virtual environment:

   ```powershell
   python -m venv venv
   .\venv\Scripts\activate
   ```

2. Install dependencies:

   ```powershell
   pip install -r requirements.txt
   ```

3. Copy the sample environment file if needed:

   ```powershell
   copy .env.example .env
   ```

   Note: No API key is required for this project.

4. Run the Flask app from the project root:

   ```powershell
   python backend/app.py
   ```

5. Open your browser to:

   ```text
   http://127.0.0.1:5000
   ```

## API Endpoints

- `GET /api/team`
  - Returns the current team list and availability state.

- `POST /api/team`
  - Adds a new employee.
  - Accepts JSON with `name`, `role`, and optional `is_available`.

- `POST /api/toggle-status`
  - Accepts JSON with `id`.
  - Toggles that member's `is_available` state.

- `DELETE /api/team/<id>`
  - Removes the employee with the given ID.

### Example add request body

```json
{
  "name": "Taylor Morgan",
  "role": "Support Lead",
  "is_available": true
}
```

### Example toggle request body

```json
{
  "id": 2
}
```

## Notes

- The project uses a local SQLite file stored at `database/team.db` by default.
- If you want to store the database in another location, set `DATABASE` in `.env`.
- There is no API key or external service required.
