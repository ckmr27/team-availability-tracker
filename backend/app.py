from flask import Flask, jsonify, request
import sqlite3
import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
FRONTEND_DIR = os.path.normpath(os.path.join(BASE_DIR, '..', 'frontend'))
DEFAULT_DB_DIR = os.path.normpath(os.path.join(BASE_DIR, '..', 'database'))
DATABASE = os.getenv('DATABASE', os.path.join(DEFAULT_DB_DIR, 'team.db'))

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path='')


def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    os.makedirs(os.path.dirname(DATABASE), exist_ok=True)
    if os.path.exists(DATABASE):
        return

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        '''
        CREATE TABLE team (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            is_available INTEGER NOT NULL DEFAULT 1
        )
        '''
    )

    initial_members = [
        ('Alex Rivers', 'Senior Developer', 1),
        ('Samantha Chen', 'UX Designer', 0),
        ('Jordan Taylor', 'Project Manager', 1),
        ('Maria Garcia', 'Marketing Lead', 0)
    ]
    cursor.executemany(
        'INSERT INTO team (name, role, is_available) VALUES (?, ?, ?)',
        initial_members
    )
    conn.commit()
    conn.close()


def setup_database():
    init_db()

setup_database()


@app.route('/')
def index():
    return app.send_static_file('index.html')


@app.route('/api/team', methods=['GET'])
def get_team():
    conn = get_db_connection()
    rows = conn.execute('SELECT id, name, role, is_available FROM team').fetchall()
    conn.close()

    team = [
        {
            'id': row['id'],
            'name': row['name'],
            'role': row['role'],
            'is_available': bool(row['is_available'])
        }
        for row in rows
    ]

    return jsonify(team)


@app.route('/api/team', methods=['POST'])
def add_team_member():
    data = request.get_json()
    if not data or 'name' not in data or 'role' not in data:
        return jsonify({'success': False, 'message': 'Missing name or role'}), 400

    name = data['name'].strip()
    role = data['role'].strip()
    is_available = bool(data.get('is_available', True))

    if not name or not role:
        return jsonify({'success': False, 'message': 'Name and role cannot be empty'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO team (name, role, is_available) VALUES (?, ?, ?)',
        (name, role, int(is_available))
    )
    conn.commit()
    member_id = cursor.lastrowid
    conn.close()

    return jsonify({
        'success': True,
        'member': {
            'id': member_id,
            'name': name,
            'role': role,
            'is_available': is_available
        }
    })


@app.route('/api/team/<int:user_id>', methods=['DELETE'])
def remove_team_member(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM team WHERE id = ?', (user_id,))
    row = cursor.fetchone()
    if row is None:
        conn.close()
        return jsonify({'success': False, 'message': 'User not found'}), 404

    cursor.execute('DELETE FROM team WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()

    return jsonify({'success': True, 'id': user_id})


@app.route('/api/toggle-status', methods=['POST'])
def toggle_status():
    data = request.get_json()
    if not data or 'id' not in data:
        return jsonify({'success': False, 'message': 'Missing user id'}), 400

    try:
        user_id = int(data['id'])
    except (TypeError, ValueError):
        return jsonify({'success': False, 'message': 'Invalid user id'}), 400

    conn = get_db_connection()
    row = conn.execute('SELECT is_available FROM team WHERE id = ?', (user_id,)).fetchone()
    if row is None:
        conn.close()
        return jsonify({'success': False, 'message': 'User not found'}), 404

    new_value = 0 if row['is_available'] else 1
    conn.execute('UPDATE team SET is_available = ? WHERE id = ?', (new_value, user_id))
    conn.commit()
    conn.close()

    return jsonify({'success': True, 'id': user_id, 'is_available': bool(new_value)})


if __name__ == '__main__':
    host = os.getenv('FLASK_HOST', '127.0.0.1')
    port = int(os.getenv('FLASK_PORT', '5000'))
    debug = os.getenv('FLASK_DEBUG', 'true').lower() in ('1', 'true', 'yes')
    app.run(host=host, port=port, debug=debug)
