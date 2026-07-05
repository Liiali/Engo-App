import re

with open('src/components/AdminDashboard.tsx', 'r') as f:
    content = f.read()

# Add import
import_statement = "import StudentsTab from './dashboard/StudentsTab';"
if import_statement not in content:
    content = content.replace("import SchoolsTab from './dashboard/SchoolsTab';", "import SchoolsTab from './dashboard/SchoolsTab';\n" + import_statement)

# Add to navItems
nav_items_pattern = r"const navItems = \[(.*?)\];"
nav_items_match = re.search(nav_items_pattern, content, re.DOTALL)
if nav_items_match:
    nav_items_inner = nav_items_match.group(1)
    if "id: 'students'" not in nav_items_inner:
        new_nav_item = ",\n    { id: 'students', name: 'Students', icon: Users }"
        
        # find the index where to insert. Right after Users or Schools
        content = content.replace("{ id: 'users', name: 'Users', icon: ShieldCheck },", "{ id: 'users', name: 'Users', icon: ShieldCheck },\n    { id: 'students', name: 'Students', icon: Users },")

# Add to renderActiveTab
render_active_tab_pattern = r"const renderActiveTab = \(\) => \{[\s\S]*?switch \(activeTab\) \{([\s\S]*?)\}\n  \};"
render_active_tab_match = re.search(render_active_tab_pattern, content)
if render_active_tab_match:
    switch_body = render_active_tab_match.group(1)
    if "case 'students':" not in switch_body:
        content = content.replace("case 'users':\n        return <UsersTab />;", "case 'users':\n        return <UsersTab />;\n      case 'students':\n        return <StudentsTab />;")

with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(content)
