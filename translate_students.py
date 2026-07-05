import re

with open('src/components/dashboard/StudentsTab.tsx', 'r') as f:
    content = f.read()

replacements = {
    "Student Management": "Maamulka Ardayda",
    "Register and organize student records": "Diiwaangeli oo maamul xogta ardayda",
    "Add Student": "Arday Cusub",
    "Search students by name, ID, or email...": "Ka raadi ardayda magac, ID ama iimayl...",
    "Loading students...": "Xogta ardayda ayaa la soo dabinayaa...",
    "No students found": "Wax arday ah lama helin",
    "Try adjusting your search criteria": "Fadlan isku day raadin kale",
    "Unknown School": "Iskuul aan la aqoon",
    "Unknown Class": "Fasal aan la aqoon",
    '"Student"': '"Ardayga"',
    '"ID / Contact"': '"ID / Xiriir"',
    '"School & Class"': '"Iskuulka & Fasalka"',
    '"Actions"': '"Tallaabo"',
    "Edit Student": "Tafatir Ardayga",
    "Register Student": "Diiwaangeli Arday",
    '"School"': '"Iskuul"',
    '"Class"': '"Fasal"',
    '"Student ID"': '"Aqoonsiga (ID)"',
    '"Full Name"': '"Magaca"',
    '"Phone"': '"Telefoon"',
    '"Email"': '"Iimayl"',
    "-- Select School --": "-- Dooro Iskuul --",
    "-- Select Class --": "-- Dooro Fasal --",
    "Cancel": "Burki",
    "Save Changes": "Keydi Isbedelka",
    "Register": "Diiwaangeli"
}

for eng, som in replacements.items():
    content = content.replace(eng, som)

with open('src/components/dashboard/StudentsTab.tsx', 'w') as f:
    f.write(content)
