import re

with open('src/components/dashboard/StudentsTab.tsx', 'r') as f:
    content = f.read()

# Replace c.subject and c.room with c.name
content = re.sub(r"c\.subject\s*\+?\s*\(c\.room \? ' \(' \+ c\.room \+ '\)' : ''\)", "c.name", content)
content = re.sub(r"\{c\.subject\} \{c\.room \? `\(\$\{c\.room\}\)` : ''\}", "{c.name}", content)

with open('src/components/dashboard/StudentsTab.tsx', 'w') as f:
    f.write(content)

