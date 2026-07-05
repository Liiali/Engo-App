import re

with open('src/components/AdminDashboard.tsx', 'r') as f:
    content = f.read()

content = content.replace("  School as SchoolIcon", "  School as SchoolIcon,\n  GraduationCap")

with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(content)
