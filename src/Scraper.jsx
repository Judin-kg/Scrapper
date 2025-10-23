// import React, { useState } from "react";
// import "./Scraper.css";
// import * as XLSX from "xlsx";

// const Scraper = () => {
//   const [links, setLinks] = useState("");
//   const [data, setData] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const handleScrape = async () => {
//     const urls = links
//       .split("\n")
//       .map((u) => u.trim())
//       .filter((u) => u !== "");

//     if (urls.length === 0) {
//       alert("Please enter at least one URL!");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await fetch("http://localhost:5000/scrape", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ urls }),
//       });

//       const result = await response.json();
//       setData(result);
//     } catch (error) {
//       console.error("Error scraping:", error);
//       alert("Something went wrong while scraping!");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const exportToExcel = () => {
//     const worksheet = XLSX.utils.json_to_sheet(data);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Scraped Data");
//     XLSX.writeFile(workbook, "scraped_data.xlsx");
//   };

//   return (
//     <div className="scraper-container">
//       <h1>🔍 Website Section Scraper</h1>
//       <textarea
//         placeholder="Paste website URLs (one per line)..."
//         value={links}
//         onChange={(e) => setLinks(e.target.value)}
//       />
//       <button onClick={handleScrape} disabled={loading}>
//         {loading ? "Scraping..." : "Start Scraping"}
//       </button>

//       {loading && <div className="spinner"></div>}

//       {data.length > 0 && (
//         <>
//           <h2>Scraped Results</h2>
//           <button className="export-btn" onClick={exportToExcel}>
//             Export to Excel
//           </button>
//           <table>
//             <thead>
//               <tr>
//                 <th>URL</th>
//                 <th>Scraped Section Text</th>
//               </tr>
//             </thead>
//             <tbody>
//               {data.map((item, index) => (
//                 <tr key={index}>
//                   <td>{item.url}</td>
//                   <td>{item.details}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </>
//       )}
//     </div>
//   );
// };

// export default Scraper;



import React, { useState } from "react";
import "./Scraper.css";
import * as XLSX from "xlsx";

const Scraper = () => {
  const [links, setLinks] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleScrape = async () => {
    const urls = links
      .split("\n")
      .map((u) => u.trim())
      .filter((u) => u !== "");

    if (urls.length === 0) {
      alert("Please enter at least one URL!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("https://backend-scraper.vercel.app/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls }),
      });

      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error scraping:", error);
      alert("Something went wrong while scraping!");
    } finally {
      setLoading(false);
    }
  };

  // --- EXPORT FUNCTION (Each line → separate column) ---
  const exportToExcel = () => {
    const formattedData = [];

    data.forEach((item) => {
      const lines = item.details
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== "");

      // Build an object where URL = first column, each line = separate column
      const row = { URL: item.url };
      lines.forEach((line, i) => {
        row[`Detail_${i + 1}`] = line;
      });

      formattedData.push(row);
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();

    // Auto column width
    const maxCols = Math.max(
      ...formattedData.map((r) => Object.keys(r).length)
    );
    const colWidths = Array(maxCols).fill({ wch: 40 });
    worksheet["!cols"] = colWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, "Scraped Data");
    XLSX.writeFile(workbook, "scraped_data_columns.xlsx");
  };

  return (
    <div className="scraper-container">
      <h1>🔍 Website Section Scraper</h1>
      <textarea
        placeholder="Paste website URLs (one per line)..."
        value={links}
        onChange={(e) => setLinks(e.target.value)}
      />
      <button onClick={handleScrape} disabled={loading}>
        {loading ? "Scraping..." : "Start Scraping"}
      </button>

      {loading && <div className="spinner"></div>}

      {data.length > 0 && (
        <>
          <h2>Scraped Results</h2>
          <button className="export-btn" onClick={exportToExcel}>
            Export to Excel
          </button>
          <table>
            <thead>
              <tr>
                <th>URL</th>
                <th>Scraped Section Text</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={index}>
                  <td>{item.url}</td>
                  <td style={{ whiteSpace: "pre-wrap" }}>{item.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default Scraper;

