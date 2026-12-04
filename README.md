# Student Management System

A simple student roster built with HTML, CSS, and JavaScript. The dashboard shows the total number of students and counts for active and inactive students.

## Run locally

Open `index.html` in your browser. If Python is installed, you can also run this command from the project folder and open [http://localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000
```

## Manage the roster

- Choose **Add student** to create a record. Each student needs a name, a unique student ID, a class, and a status. Email is optional.
- Use **Edit** to update a student's details or **Delete** to remove a record after confirming.
- Search the roster or filter by **Active** and **Inactive**.

The first visit shows fictional example records. The app saves changes to your browser's `localStorage`. Use the same browser profile and site address to return to your saved roster. Clearing site data removes saved changes.
