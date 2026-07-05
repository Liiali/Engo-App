import re

with open('src/components/AdminDashboard.tsx', 'r') as f:
    content = f.read()

content = content.replace("{id: 'users', name: 'Users', icon: Users},", "{id: 'users', name: 'Users', icon: ShieldCheck},\n    {id: 'students', name: 'Students', icon: GraduationCap},")

content = content.replace("case 'users':\n        return <UsersTab />;", "case 'users':\n        return <UsersTab />;\n      case 'students':\n        return <StudentsTab />;")

with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(content)
