# RightsGuard front end (React + Vite)

    npm install
    npm run dev        # opens at http://localhost:5173

The back end must be running at http://localhost:8000 (change with VITE_API_URL in a .env file).

## Structure
- src/App.jsx                      page layout and state
- src/api.js                       talks to the back end (/analyze)
- src/highlight.js                 finds each clause quote in the document
- src/components/UploadPanel.jsx   paste text / load .txt, pick language
- src/components/DocumentViewer.jsx  original text with risk highlights
- src/components/ClauseList.jsx    ranked clauses, filter by risk

## Next tasks
1. PDF upload (needs a back end /extract endpoint)
2. Side-by-side translated document view
3. Chat panel for rights questions (shows source link + date + "not sure" state)
