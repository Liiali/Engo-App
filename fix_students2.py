import re

with open('src/components/dashboard/StudentsTab.tsx', 'r') as f:
    content = f.read()

# Fix getClassName
old_func = r"const getClassName = \(id: string\) => \{[\s\S]*?\n  \};"
new_func = """const getClassName = (id: string) => {
    const cls = classes.find((c: any) => c.id === id);
    if (!cls) return 'Fasal aan la aqoon';
    return cls.name;
  };"""

content = re.sub(old_func, new_func, content)

with open('src/components/dashboard/StudentsTab.tsx', 'w') as f:
    f.write(content)

