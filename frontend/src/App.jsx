import { useState } from "react";
import UploadResume from "./components/UploadResume";
import ScoreCard from "./components/ScoreCard";
import ResumeTips from "./components/ResumeTips";
import { SITE } from "./config/site";

const API_URL = import.meta.env.VITE_API_URL || "";

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [fileName, setFileName] = useState("");

  const handleUpload = async (file) => {
    if (!/\.pdf$/i.test(file.name) || !file.size) {
      setError("Choose a non-empty PDF with selectable text.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Select a PDF up to 4 MB.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    setFileName(file.name);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to analyze resume.");
      }

      setResult(data.data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          {/* <p className="author-name">{SITE.authorName}</p> */}
          <h1>{SITE.title}</h1>
          <p className="header-subtitle">{SITE.subtitle}</p>
        </div>
      </header>

      <main className="main">
        <p>Upload a text PDF up to 4 MB. Gemini processes its contents. Remove private information first.</p>
        <UploadResume onUpload={handleUpload} loading={loading} />

        {error && <div role="alert" className="error-banner">{error}</div>}

        {loading && (
          <div className="loading-card">
            <div className="spinner" />
            <p>Analyzing your resume...</p>
            <span>This may take a moment. Please wait.</span>
          </div>
        )}

        {!result && !loading && <ResumeTips title="Tips for a Stronger Resume" />}

        {result && !loading && (
          <>
            <div className="report-actions">
              <button type="button" onClick={() => window.print()}>Print or save PDF</button>
              <button type="button" onClick={() => { setResult(null); setFileName(""); setError(""); document.querySelector(".upload-zone")?.focus(); }}>Clear results</button>
            </div>
            <ScoreCard result={result} fileName={fileName} />
          </>
        )}
      </main>

      <footer className="footer">
        <p className="footer-copy">
          © {SITE.copyrightYear} . All rights reserved.
        </p>
        <p className="footer-note">
          Built to help job seekers improve resume visibility with ATS-friendly formatting and content.
        </p>
      </footer>
    </div>
  );
}

export default App;
