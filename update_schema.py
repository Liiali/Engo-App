import re

with open('prisma/schema.prisma', 'r') as f:
    content = f.read()

new_class_model = """model Class {
  id           String   @id @default(uuid())
  name         String
  schoolId     String
  capacity     Int      @default(50)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Course {
  id           String   @id @default(uuid())
  title        String
  description  String?
  classId      String
  lecturerId   String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
"""

content = re.sub(r"model Class \{[\s\S]*?updatedAt    DateTime @updatedAt\n\}", new_class_model, content)

with open('prisma/schema.prisma', 'w') as f:
    f.write(content)
