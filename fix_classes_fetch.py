import re

with open('src/components/dashboard/ClassesTab.tsx', 'r') as f:
    content = f.read()

# Fix the useEffect to also fetch classes
use_effect_pattern = r"useEffect\(\(\) => \{[\s\S]*?fetch\('/api/admin/schools'\)[\s\S]*?\.catch\(err => console\.error\(err\)\);\n  \}, \[\]\);"
new_use_effect = """useEffect(() => {
    // Fetch users
    fetch('/api/admin/users')
      .then(res => res.json())
      .then((data: UserType[]) => {
        const filtered = data.filter(u => u.role === 'LECTURER');
        setLecturers(filtered);
        if (filtered.length > 0) {
          setLecturerId(filtered[0].name || filtered[0].email);
        }
      })
      .catch(err => console.error(err));

    // Fetch schools
    fetch('/api/admin/schools')
      .then(res => res.json())
      .then(data => {
        setSchools(data);
        if (data.length > 0) {
          setSchoolId(data[0].id);
        }
      })
      .catch(err => console.error(err));

    // Fetch classes
    fetch('/api/admin/classes')
      .then(res => res.json())
      .then(data => setClasses(data))
      .catch(err => console.error(err));
  }, []);"""
content = re.sub(use_effect_pattern, new_use_effect, content)


# Fix handleCreateClass to save to backend
handle_create_pattern = r"const handleCreateClass = \(e: FormEvent\) => \{[\s\S]*?setSubject\(''\);\n    setRoom\(''\);\n  \};"
new_handle_create = """const handleCreateClass = async (e: FormEvent) => {
    e.preventDefault();
    if (!subject) return;

    const assignedLecturer = lecturerId || 'Aqoonyahan Platform-ka';
    const selectedSchool = schools.find(s => s.id === schoolId);

    const payload = {
      subject,
      schoolId,
      room,
      lecturerName: assignedLecturer,
      time: classTime,
      date: classDate
    };

    try {
      const res = await fetch('/api/admin/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const newClass = await res.json();
        // The returned newClass may not have schoolName depending on backend logic, so we might append it for UI
        if (selectedSchool) newClass.schoolName = selectedSchool.name;
        setClasses([newClass, ...classes]);
        setShowModal(false);
        setSubject('');
        setRoom('');
      }
    } catch (err) {
      console.error(err);
    }
  };"""
content = re.sub(handle_create_pattern, new_handle_create, content)

with open('src/components/dashboard/ClassesTab.tsx', 'w') as f:
    f.write(content)

