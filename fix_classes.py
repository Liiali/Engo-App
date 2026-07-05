import re

with open('src/components/dashboard/ClassesTab.tsx', 'r') as f:
    content = f.read()

# Replace the initial classes state with an empty array
new_state = "const [classes, setClasses] = useState<ClassItem[]>([]);"
content = re.sub(r"const \[classes, setClasses\] = useState<ClassItem\[\]>\(\[[\s\S]*?\}\n  \]\);", new_state, content)

with open('src/components/dashboard/ClassesTab.tsx', 'w') as f:
    f.write(content)
