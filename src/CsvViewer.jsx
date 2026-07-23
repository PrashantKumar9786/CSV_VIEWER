import { useState, useMemo, useCallback } from "react";
import Papa from "papaparse";

export default function CsvViewer() {
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [filters, setFilters] = useState({});
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [isParsing, setIsParsing] = useState(false);

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("That file isn't a CSV. Choose a .csv file.");
      return;
    }
    setError("");
    setIsParsing(true);
    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: (results) => {
        const data = results.data;
        const cols = results.meta.fields || [];
        setColumns(cols);
        setRows(data);
        setFilters({});
        setIsParsing(false);
      },
      error: (err) => {
        setError("Couldn't parse that file: " + err.message);
        setIsParsing(false);
      },
    });
  }, []);

  const onInputChange = (e) => handleFile(e.target.files[0]);

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  const updateFilter = (col, value) => {
    setFilters((prev) => ({ ...prev, [col]: value }));
  };

  const clearFilters = () => setFilters({});

  const filteredRows = useMemo(() => {
    const activeFilters = Object.entries(filters).filter(
      ([, v]) => v && v.trim() !== "",
    );
    if (activeFilters.length === 0) return rows;
    return rows.filter((row) =>
      activeFilters.every(([col, val]) =>
        String(row[col] ?? "")
          .toLowerCase()
          .includes(val.toLowerCase()),
      ),
    );
  }, [rows, filters]);

  const activeFilterCount = Object.values(filters).filter(
    (v) => v && v.trim() !== "",
  ).length;

  return (
    <div
      style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "24px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#1a1a1a",
      }}
    >
      <h1
        style={{
          fontSize: "50px",
          fontWeight: "bold",
          marginBottom: 4,
          textAlign: "center",
        }}
      >
        CSV viewer
      </h1>
      <p
        style={{
          fontSize: "20px",
          color: "#666",
          marginBottom: 25,
          textAlign: "center",
          marginTop: -7,
        }}
      >
        Upload your documents
      </p>

      {/* Upload zone */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        style={{
          border: "1.5px ridge rgb(124 124 124)",
          borderRadius: "37px",
          padding: "10px",
          textAlign: "center",
          marginBottom: 16,
          background: "#f3f3f3",
        }}
      >
        <input
          id="csv-input"
          type="file"
          accept=".csv"
          onChange={onInputChange}
          style={{ display: "none" }}
        />
        <label
          htmlFor="csv-input"
          style={{
            display: "inline-block",
            padding: "23px 145px",
            border: "1px solid #333",
            borderRadius: 15,
            cursor: "pointer",
            fontSize: 18,
            fontWeight: 500,
            background: "#fff",
            marginTop: 40,
          }}
        >
          Drag & drop your file here, or click to select
        </label>
        <p style={{ fontSize: 17, color: "#888", marginTop: 6 }}>
          Supported formats: CSV{fileName && ` — loaded: ${fileName}`}
        </p>
      </div>

      {error && (
        <div
          style={{
            background: "#fdecec",
            border: "1px solid #f2b8b8",
            color: "#a02020",
            padding: "8px 12px",
            borderRadius: 6,
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {isParsing && (
        <p style={{ fontSize: 13, color: "#666" }}>Parsing file…</p>
      )}

      {columns.length > 0 && (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 14, color: "#444" }}>
              Showing <strong>{filteredRows.length.toLocaleString()}</strong> of{" "}
              <strong>{rows.length.toLocaleString()}</strong> rows
              {activeFilterCount > 0
                ? ` (${activeFilterCount} filter${activeFilterCount > 1 ? "s" : ""} active)`
                : ""}
            </span>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                style={{
                  fontSize: 12,
                  padding: "4px 10px",
                  border: "1px solid #ccc",
                  borderRadius: 6,
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                Clear filters
              </button>
            )}
          </div>

          <div
            style={{
              overflowX: "auto",
              border: "1px solid #131111",
              borderRadius: 3,
              maxHeight: 600,
              overflowY: "auto",
            }}
          >
            <table
              style={{
                borderCollapse: "collapse",
                width: "100%",
                fontSize: 13,
              }}
            >
              <thead
                style={{
                  position: "sticky",
                  top: 0,
                  background: "#fff",
                  zIndex: 2,
                }}
              >
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col}
                      style={{
                        textAlign: "left",
                        padding: "8px 10px",
                        borderBottom: "1px solid #0c0505ff",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        background: "#cfd8dc",
                        borderRight: "1px solid #0c0505ff",
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col}
                      style={{
                        padding: "4px 6px",
                        borderBottom: "1px solid #181111ff",
                        background: "#fff",
                        borderRight: "1px solid #181111ff",
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Filter…"
                        value={filters[col] || ""}
                        onChange={(e) => updateFilter(col, e.target.value)}
                        style={{
                          width: "100%",
                          boxSizing: "border-box",
                          fontSize: 12,
                          padding: "4px 6px",
                          border: "1px solid #424242",
                          borderRadius: 4,
                        }}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, i) => (
                  <tr
                    key={i}
                    style={{
                      background: i % 2 === 0 ? "#e1efff" : "#fafafa",
                    }}
                  >
                    {columns.map((col) => (
                      <td
                        key={col}
                        style={{
                          padding: "6px 10px",
                          borderBottom: "1px solid #dcffffff",
                          whiteSpace: "nowrap",
                          borderRight: "1px solid #181111ff",
                        }}
                      >
                        {row[col]}
                      </td>
                    ))}
                  </tr>
                ))}
                {filteredRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={columns.length}
                      style={{
                        padding: "20px",
                        textAlign: "center",
                        color: "#181111ff",
                      }}
                    >
                      No rows match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
