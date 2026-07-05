import re

with open('src/components/dashboard/StudentsTab.tsx', 'r') as f:
    content = f.read()

content = re.sub(r"return `\$\{cls.subject\} \$\{cls.room \? \(` \+ cls.room \+ `\) : ''\}`;", "return cls.subject + (cls.room ? ' (' + cls.room + ')' : '');", content)

with open('src/components/dashboard/StudentsTab.tsx', 'w') as f:
    f.write(content)
