import re

with open('server.ts', 'r') as f:
    content = f.read()

content = content.replace('db.getFallbackDb()', 'db')
content = content.replace('getFallbackDb().getFallbackDb()', 'getFallbackDb()')

with open('server.ts', 'w') as f:
    f.write(content)
