# CSV viewer

Upload a CSV and filter it column by column, right in the browser.

## Setup

```
npm create vite@latest csv-viewer -- --template react
cd csv-viewer
npm install
npm install papaparse
```

Copy `CsvViewer.jsx` into `src/`, then in `src/App.jsx`:

```jsx
import CsvViewer from "./CsvViewer";

function App() {
  return <CsvViewer />;
}

export default App;
```

Run it:

```
npm run dev
```

## What it does

- Upload or drag-drop a `.csv` file
- Parses it with Papaparse (handles quoted commas, blank lines, etc.)
- Shows every row in a table with a filter input under each column header
- Filters are case-insensitive substring matches, combined with AND across columns
- Built and tested for 1,000-1,500 rows — no pagination or virtualization needed at that scale

## Limits

- No sorting yet
- No persistence — refresh clears the data
- Not built for 5,000+ rows or 50+ columns (different approach needed at that scale)
