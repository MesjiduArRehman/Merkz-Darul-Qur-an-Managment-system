# Merkez Darul Qur'an Management — v1.4.0 update

## Included changes

- Direct printer-dialog actions for printing all currently filtered student, teacher, and property records.
- Direct printer-dialog action for an individual student, teacher, or property record from its row and detail view.
- Direct printing for the yearly fee ledger and exam register.
- Password confirmation before deleting student, teacher, property, or administrator records. The currently logged-in administrator's password is checked.
- Teacher age is optional in both add and edit forms.
- New dedicated Exams section:
  - Create an exam by name (for example, "5 Juz Hifz").
  - Assign it to University, Boarding, Daily, Weekend, or Ladies.
  - The exam list filters students to the selected programme.
  - Enter and save an individual exam value for each student.
  - Each result stores the student ID/name, value, timestamp, and administrator who entered it.
- Existing databases are migrated in memory with an empty exams list when no exam data exists. Existing students, teachers, fees, property, and users are retained.

## Build

Back up the local database before installing the updated app.

```bash
npm install
npm run build
npm run dist:win
```

For Linux:

```bash
npm run dist:deb
```

The app stores data in the existing Electron user-data database location. The update does not intentionally reset or replace existing user data.
