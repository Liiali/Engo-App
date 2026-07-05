with open('server.ts', 'r') as f:
    lines = f.readlines()

new_lines = []
for line in lines:
    if line.strip() == "import fs from 'fs';":
        pass
    else:
        new_lines.append(line)

new_lines.insert(0, "import fs from 'fs';\n")

with open('server.ts', 'w') as f:
    f.write(''.join(new_lines))
