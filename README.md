# Ημερολόγιο Ελληνικής Προεδρίας (Ιούλ–Δεκ 2027)

## Deploy στο Render
1. Ανέβασε τον φάκελο σε GitHub repo.
2. Render → New → Blueprint (διαβάζει το render.yaml) ή New → Web Service (Build: `npm install`, Start: `npm start`).
3. Environment: όρισε `EDIT_PASSWORD` (ο κωδικός για να προσθέτεις/αλλάζεις events).
4. Για να μην χάνονται τα events: πρόσθεσε Disk (mount path `/var/data`) και `DATA_DIR=/var/data`.
   Το δωρεάν plan ΔΕΝ έχει δίσκο: τα δεδομένα σβήνουν σε κάθε redeploy/restart. Χρησιμοποίησε το κουμπί «Εξαγωγή» για backup.

Όλοι με το link βλέπουν το ημερολόγιο· μόνο όποιος έχει τον κωδικό μπορεί να επεξεργαστεί.
Τύποι/χρώματα events: πάνω στο public/index.html (const TYPES).
