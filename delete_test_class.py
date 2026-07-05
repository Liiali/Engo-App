import json

with open('fallback_db.json', 'r') as f:
    data = json.load(f)

if 'classes' in data:
    data['classes'] = []

with open('fallback_db.json', 'w') as f:
    json.dump(data, f, indent=2)

