import re
with open('src/components/dashboard/ClassesTab.tsx', 'r') as f:
    content = f.read()

# Remove initial mock data
content = re.sub(r"const initialClasses: ClassItem\[\] = \[.*?\];", "const initialClasses: ClassItem[] = [];", content, flags=re.DOTALL)

# Add fetch logic in useEffect
content = content.replace("const [classes, setClasses] = useState<ClassItem[]>(initialClasses);", """const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/classes')
      .then(res => res.json())
      .then(data => {
        setClasses(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);""")

# Replace handleCreateClass to post to API
handle_create = """  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject) return;

    const selectedSchool = schools.find(s => s.id === schoolId);

    const classData = {
      subject,
      schoolId,
      schoolName: selectedSchool ? selectedSchool.name : undefined,
      room,
      lecturerName: 'Unassigned',
      time: 'TBD',
      date: new Date().toISOString().split('T')[0],
      capacity: 30,
      enrolled: 0,
      status: 'UPCOMING'
    };

    try {
      const res = await fetch('/api/admin/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(classData)
      });
      const newClass = await res.json();
      setClasses([newClass, ...classes]);
      setShowModal(false);
      setSubject('');
      setRoom('');
    } catch (error) {
      console.error(error);
    }
  };"""

content = re.sub(r"const handleCreateClass = \(e: React\.FormEvent\) => \{.*?\n  \};", handle_create, content, flags=re.DOTALL)

# Replace handleToggleStatus to put to API
handle_toggle = """  const handleToggleStatus = async (id: string, newStatus: 'ACTIVE' | 'UPCOMING' | 'COMPLETED') => {
    try {
      await fetch(`/api/admin/classes/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      setClasses(classes.map(c => 
        c.id === id ? { ...c, status: newStatus } : c
      ));
    } catch (error) {
      console.error(error);
    }
  };"""

content = re.sub(r"const handleToggleStatus = \(id: string, newStatus: 'ACTIVE' \| 'UPCOMING' \| 'COMPLETED'\) => \{.*?\n  \};", handle_toggle, content, flags=re.DOTALL)


# Translation
replacements = [
    ("Fasallo Toos Ah (Live Classes)", "Live Classes"),
    ("Abaabul oo maamul fasallada tooska ah ee ardayda.", "Organize and manage live classes for students."),
    ("Daji Jadwal Cusub", "Schedule New Class"),
    ("Fasallada Soo Socda", "Upcoming Classes"),
    ("Fasallada Hada Socda", "Active Classes"),
    ("Fasalladii Dhamaaday", "Completed Classes"),
    ("Ma jiraan fasallo soo socda.", "No upcoming classes."),
    ("Ma jiraan fasallo socda.", "No active classes."),
    ("Ma jiraan fasallo dhamaaday.", "No completed classes."),
    ("Waa la Dhameeyay", "Completed"),
    ("Soo Socda", "Upcoming"),
    ("LIVE AH", "LIVE"),
    ("Start Now", "Start Now"),
    ("Cancel", "Cancel"),
    ("Daji Jadwal Fasal Live ah", "Schedule Live Class"),
    ("Burki", "Cancel"),
    ("Boos oo buuxsamay", "spots filled")
]

for somali, english in replacements:
    content = content.replace(somali, english)

# Write back
with open('src/components/dashboard/ClassesTab.tsx', 'w') as f:
    f.write(content)

