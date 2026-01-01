"use client";

import { FormEvent, useMemo, useState } from "react";
import styles from "./page.module.css";

type PageSummary = {
  url: string;
  finalUrl: string;
  status: number | null;
  depth: number;
  title: string;
  description: string;
  snippet: string;
  linkCount: number;
  fetchedAt: string;
};

type ScrapeError = {
  url: string;
  depth: number;
  message: string;
};

type ScrapePayload = {
  pages: PageSummary[];
  errors: ScrapeError[];
};

const DEFAULT_SEEDS = ["https://example.com", "https://developer.mozilla.org"];

export default function Home() {
  const [seedInput, setSeedInput] = useState(DEFAULT_SEEDS.join("\n"));
  const [maxDepth, setMaxDepth] = useState(2);
  const [maxPages, setMaxPages] = useState(50);
  const [concurrency, setConcurrency] = useState(4);
  const [timeoutMs, setTimeoutMs] = useState(10_000);
  const [userAgent, setUserAgent] = useState(
    "Mozilla/5.0 (compatible; AgenticWildScraper/1.0; +https://example.com/bot)",
  );
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScrapePayload | null>(null);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [finishedAt, setFinishedAt] = useState<string | null>(null);

  const totalLinksDiscovered = useMemo(() => {
    if (!result) return 0;
    return result.pages.reduce((acc, page) => acc + page.linkCount, 0);
  }, [result]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsRunning(true);
    setError(null);
    setResult(null);
    setStartedAt(new Date().toISOString());
    setFinishedAt(null);

    try {
      const seeds = seedInput
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          seeds,
          maxDepth,
          maxPages,
          concurrency,
          requestTimeoutMs: timeoutMs,
          userAgent,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.error ?? `Request failed with status ${response.status}`,
        );
      }

      const payload = (await response.json()) as ScrapePayload;
      setResult(payload);
      setFinishedAt(new Date().toISOString());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unknown client error";
      setError(message);
      setFinishedAt(new Date().toISOString());
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Agentic Wild Web Scraper</h1>
        <p>
          Dispatch a fast, link-following crawler starting from any set of seed
          URLs. Configure depth, breadth, and concurrency to explore the open
          web.
        </p>
      </header>

      <main className={styles.main}>
        <section className={styles.panel}>
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.fieldGroup}>
              <label htmlFor="seedInput">Seed URLs (one per line)</label>
              <textarea
                id="seedInput"
                value={seedInput}
                onChange={(event) => setSeedInput(event.target.value)}
                rows={6}
                placeholder="https://example.com"
                required
              />
            </div>

            <div className={styles.columns}>
              <div className={styles.fieldGroup}>
                <label htmlFor="maxDepth">Max Depth</label>
                <input
                  type="number"
                  id="maxDepth"
                  min={0}
                  max={6}
                  value={maxDepth}
                  onChange={(event) => setMaxDepth(Number(event.target.value))}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="maxPages">Max Pages</label>
                <input
                  type="number"
                  id="maxPages"
                  min={1}
                  max={200}
                  value={maxPages}
                  onChange={(event) => setMaxPages(Number(event.target.value))}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="concurrency">Concurrency</label>
                <input
                  type="number"
                  id="concurrency"
                  min={1}
                  max={16}
                  value={concurrency}
                  onChange={(event) =>
                    setConcurrency(Number(event.target.value))
                  }
                />
              </div>
            </div>

            <div className={styles.columns}>
              <div className={styles.fieldGroup}>
                <label htmlFor="timeout">Request Timeout (ms)</label>
                <input
                  type="number"
                  id="timeout"
                  min={500}
                  max={30000}
                  step={500}
                  value={timeoutMs}
                  onChange={(event) =>
                    setTimeoutMs(Number(event.target.value))
                  }
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="userAgent">User Agent</label>
                <input
                  type="text"
                  id="userAgent"
                  value={userAgent}
                  onChange={(event) => setUserAgent(event.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className={styles.scrapeButton}
              disabled={isRunning}
            >
              {isRunning ? "Scraping…" : "Launch Scraper"}
            </button>

            <div className={styles.meta}>
              {startedAt && (
                <p>
                  <strong>Started</strong> {new Date(startedAt).toLocaleString()}
                </p>
              )}
              {finishedAt && (
                <p>
                  <strong>Finished</strong>{" "}
                  {new Date(finishedAt).toLocaleString()}
                </p>
              )}
            </div>
          </form>
        </section>

        <section className={styles.results}>
          <h2>Harvested Pages</h2>

          {error && <p className={styles.error}>{error}</p>}

          {result ? (
            <>
              <div className={styles.stats}>
                <p>
                  <strong>Pages fetched:</strong> {result.pages.length}
                </p>
                <p>
                  <strong>Outbound links mapped:</strong> {totalLinksDiscovered}
                </p>
                <p>
                  <strong>Errors captured:</strong> {result.errors.length}
                </p>
              </div>

              <div className={styles.tableWrapper}>
                <table>
                  <thead>
                    <tr>
                      <th>URL</th>
                      <th>Status</th>
                      <th>Depth</th>
                      <th>Title</th>
                      <th>Links</th>
                      <th>Snippet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.pages.map((page) => (
                      <tr key={`${page.url}-${page.depth}`}>
                        <td>
                          <a
                            href={page.finalUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {page.finalUrl}
                          </a>
                        </td>
                        <td>{page.status ?? "n/a"}</td>
                        <td>{page.depth}</td>
                        <td>{page.title || "—"}</td>
                        <td>{page.linkCount}</td>
                        <td>{page.snippet || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {result.errors.length > 0 && (
                <div className={styles.errorPanel}>
                  <h3>Errors</h3>
                  <ul>
                    {result.errors.map((item) => (
                      <li key={`${item.url}-${item.depth}`}>
                        <span>
                          <strong>{item.url}</strong> (depth {item.depth})
                        </span>
                        <span>{item.message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className={styles.placeholder}>
              Launch a crawl to populate URL intelligence here.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
