import React, { useEffect, useMemo, useRef, useState } from "react";

const DEMO_EMAIL = "avadhootsavle79@gmail.com";

const FILESYSTEM = {
  type: "dir",
  children: {
    about: {
      type: "dir",
      children: {
        "bio.txt": {
          type: "file",
          content: `Hi, I'm Avadhoot Savle — a full stack developer based in Mumbai, Maharashtra, India.
I build responsive web applications, full-stack products, and clean user experiences with modern tools.`,
        },
        "timeline.txt": {
          type: "file",
          content: `2025 - 2028 · Diploma in Software Development (Computer Science fundamentals + DBMS)
Feb 2025 - May 2025 · Freelance Full-Stack Developer`,
        },
        "education.txt": {
          type: "file",
          content: `ST. ARNOLD'S NIGHT DEGREE COLLEGE OF ARTS AND COMMERCE
Affiliated to University of Mumbai
2025 - 2028 · Diploma focused on software development, DBMS, and CS fundamentals.`,
        },
        "awards.txt": {
          type: "file",
          content: `Hackathon Winner — 1st Place (Team)
Inter collegiate fest: SHUBHARAMBH (AY 2025-26)
St. Arnold's Night Degree College of Arts and Commerce`,
        },
      },
    },
    work: {
      type: "dir",
      children: {
        "spotify-clone.txt": {
          type: "file",
          content: `Spotify Clone — Full Stack Project (May 2025)
Developed a full-stack web application replicating core Spotify features:
• Integrated Spotify Web API for real-time track, album, and artist data.
• Implemented user authentication and playlist management using Node.js + MongoDB.
• Built a responsive, high-fidelity UI with React.js.`,
        },
        "instagram-clone.txt": {
          type: "file",
          content: `Instagram Clone — Full Stack Project (Dec 2024)
Built a web app mimicking Instagram's core social features:
• Engineered file upload capabilities for posts and profile pictures.
• Developed a real-time feed + commenting system with React + Node.js backend.
• Designed a mobile-first, responsive UI.`,
        },
        "bloodlink.txt": {
          type: "file",
          content: `BloodLink — Hackathon Project (Dec 2025)
Built with Team Ignite Heros as 1st-year IT students.
BloodLink connects donors and recipients through location-based matching and emergency requests.
Highlights:
• Shipped a working MVP under time pressure with clear problem framing.
• Collaborated on feature ownership, integration, and final presentation.`,
        },
      },
    },
    skills: {
      type: "dir",
      children: {
        "stack.txt": {
          type: "file",
          content: `Certified Ethical Hacker (CEH)
React.js · Node.js · MongoDB · JavaScript
HTML/CSS · Git · C Programming`,
        },
      },
    },
    contact: {
      type: "dir",
      children: {
        "email.txt": {
          type: "file",
          content: `Email: ${DEMO_EMAIL}
Phone: 7738357979
Use: open email`,
        },
        "socials.txt": {
          type: "file",
          content: `LinkedIn: linkedin.com/in/yourname
GitHub: github.com/yourname
Portfolio: you're here`,
        },
        "form.txt": {
          type: "file",
          content: `Form: This terminal opens your mail client.
Command: contact`,
        },
      },
    },
    "readme.txt": {
      type: "file",
      content: `Welcome to Avadhoot Savle's terminal portfolio.
Type: help
Try: ls, cd about, cat bio.txt, cd .., clear` ,
    },
  },
};

const COMMANDS = [
  "help",
  "ls",
  "cd",
  "pwd",
  "cat",
  "open",
  "copy",
  "contact",
  "whoami",
  "clear",
  "reset",
  "exit",
];

const INTRO_LINES = [
  "Avadhoot Savle Terminal Portfolio v1.0",
  "Type 'help' to see available commands.",
];

const BOOT_LINES = [
  "[boot] initializing kernel...",
  "[boot] loading secure shell...",
  "[boot] mounting /portfolio ...",
  "[boot] verifying credentials...",
  "[boot] terminal unlocked.",
];

const ACCESS_LINES = ["[auth] access granted.", "[system] welcome, Avadhoot Savle."]; 

function getNode(path) {
  let node = FILESYSTEM;
  for (const segment of path) {
    if (!node.children || !node.children[segment]) return null;
    node = node.children[segment];
  }
  return node;
}

function pathToString(path) {
  if (path.length === 0) return "/";
  return `/${path.join("/")}`;
}

function resolvePath(input, cwd) {
  if (!input || input === ".") return [...cwd];
  if (input === "~" || input === "/") return [];
  const parts = input.split("/").filter(Boolean);
  const next = input.startsWith("/") ? [] : [...cwd];
  for (const part of parts) {
    if (part === "..") next.pop();
    else if (part !== ".") next.push(part);
  }
  return next;
}

function App() {
  const [cwd, setCwd] = useState([]);
  const [history, setHistory] = useState(() =>
    INTRO_LINES.map((text) => ({ id: crypto.randomUUID(), text }))
  );
  const [input, setInput] = useState("");
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showHints, setShowHints] = useState(true);
  const [preview, setPreview] = useState({
    title: "About",
    lines: [],
  });
  const [booting, setBooting] = useState(true);
  const [showPalette, setShowPalette] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [userName, setUserName] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);
  const [visitedSections, setVisitedSections] = useState(new Set());
  const [now, setNow] = useState(() => new Date());
  const [loading, setLoading] = useState(true);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const paletteRef = useRef(null);

  const prompt = useMemo(() => {
    const handle = userName.trim() ? userName.trim().toLowerCase().replace(/\s+/g, "") : "guest";
    return `${handle}@portfolio:${pathToString(cwd)}$`;
  }, [cwd, userName]);
  const currentNode = useMemo(() => getNode(cwd), [cwd]);
  const availableNames = useMemo(() => {
    if (!currentNode || currentNode.type !== "dir") return [];
    return Object.keys(currentNode.children || {});
  }, [currentNode]);

  const paletteItems = useMemo(() => {
    const base = [
      "help",
      "about",
      "work",
      "skills",
      "contact",
      "ls",
      "pwd",
      "clear",
      "whoami",
      "open email",
      "copy email",
      "copy phone",
    ];
    if (!paletteQuery.trim()) return base;
    const q = paletteQuery.toLowerCase();
    return base.filter((item) => item.toLowerCase().includes(q));
  }, [paletteQuery]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    if (loading) return;
    let idx = 0;
    setHistory([]);
    setPreview({ title: "Booting", lines: [] });
    const timer = setInterval(() => {
      if (idx < BOOT_LINES.length) {
        setPreview((prev) => ({
          title: "Booting",
          lines: [...prev.lines, BOOT_LINES[idx]],
        }));
        idx += 1;
      } else {
        clearInterval(timer);
        setPreview((prev) => ({
          title: "Booting",
          lines: [...prev.lines, ...ACCESS_LINES],
        }));
        setTimeout(() => {
          setHistory((prev) => [
            ...prev,
            ...INTRO_LINES.map((text) => ({ id: crypto.randomUUID(), text })),
          ]);
          setBooting(false);
          setPreviewFromPath(["about"]);
          inputRef.current?.focus();
        }, 500);
      }
    }, 320);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    const stored = localStorage.getItem("terminalUserName");
    if (stored && stored.trim()) {
      setUserName(stored);
      setShowWelcome(false);
    }
  }, []);

  useEffect(() => {
    if (!booting) {
      const aboutPath = ["about"];
      setPreviewFromPath(aboutPath);
    }
  }, [booting]);

  const pushLines = (lines) => {
    if (!lines.length) return;
    setHistory((prev) => [
      ...prev,
      ...lines.map((text) => ({ id: crypto.randomUUID(), text })),
    ]);
  };

  const levenshtein = (a, b) => {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i += 1) dp[i][0] = i;
    for (let j = 0; j <= n; j += 1) dp[0][j] = j;
    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[m][n];
  };

  const suggestClosest = (inputValue, list) => {
    if (!inputValue || !list.length) return null;
    const lower = inputValue.toLowerCase();
    let best = null;
    let bestScore = Infinity;
    list.forEach((item) => {
      const score = levenshtein(lower, item.toLowerCase());
      if (score < bestScore) {
        bestScore = score;
        best = item;
      }
    });
    return bestScore <= 3 ? best : null;
  };


  const buildPreviewFromNode = (node, title) => {
    if (!node) return { title, lines: ["No data found."] };
    if (node.type === "file") {
      return { title, lines: node.content.split("\n") };
    }
    const entries = Object.entries(node.children || {});
    if (!entries.length) return { title, lines: ["(empty)"] };
    const lines = [];
    for (const [name, child] of entries) {
      if (child.type === "file") {
        lines.push(`${name}`);
        lines.push(...child.content.split("\n"));
        lines.push("");
      }
    }
    return { title, lines: lines.filter((line, i, arr) => i !== arr.length - 1 || line !== "") };
  };

  const setPreviewFromPath = (path) => {
    const node = getNode(path);
    const title = path.length ? path[path.length - 1] : "root";
    setPreview(buildPreviewFromNode(node, title));
  };

  const getPreviewLineClass = (line) => {
    if (!line) return "preview-line";
    if (line.endsWith(".txt")) return "preview-line preview-heading";
    if (/^(Role|Scope|Highlights|Major features|Major features:|Major feature|Phone|Email|LinkedIn|GitHub|Education|Awards|Location|202[0-9])/.test(line)) {
      return "preview-line preview-key";
    }
    if (/^[A-Z].{0,40}$/.test(line)) {
      return "preview-line preview-heading";
    }
    return "preview-line";
  };

  const echoCommand = (command) => {
    pushLines([`${prompt} ${command}`]);
  };

  const handleCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const normalized = trimmed.startsWith("cdcd")
      ? trimmed.replace(/^cdcd/, "cd")
      : trimmed;

    const [cmd, ...args] = normalized.split(" ");
    const arg = args.join(" ").trim();

    echoCommand(trimmed);

    const tryDirectNavigation = (token) => {
      if (!token) return false;
      const directPath = resolvePath(token, cwd);
      const node = getNode(directPath);
      if (node?.type === "dir") {
        setCwd(directPath);
        setPreviewFromPath(directPath);
        setVisitedSections((prev) => new Set(prev).add(directPath.join("/") || "root"));
        return true;
      }
      if (node?.type === "file") {
        pushLines(node.content.split("\n"));
        setPreview(buildPreviewFromNode(node, token));
        return true;
      }
      return false;
    };

    switch (cmd) {
      case "help":
        pushLines([
          "Available commands:",
          COMMANDS.join("  "),
          "",
          "Navigation:",
          "ls, cd <dir>, cd .., cd /, pwd",
          "Files:",
          "cat <file>",
          "Contact:",
          "contact, open email",
          "Copy:",
          "copy email, copy phone",
          "Identity:",
          "reset user",
          "",
          "Shortcuts:",
          "type a folder name or file name directly",
        ]);
        break;
      case "ls": {
        const targetPath = resolvePath(arg, cwd);
        const node = getNode(targetPath);
        if (!node || node.type !== "dir") {
          pushLines(["Not a directory."]);
          break;
        }
        const list = Object.keys(node.children || {});
        pushLines([list.join("  ") || "(empty)"]);
        break;
      }
      case "pwd":
        pushLines([pathToString(cwd)]);
        break;
      case "cd": {
        if (!arg) {
          setCwd([]);
          setPreviewFromPath([]);
          setVisitedSections((prev) => new Set(prev).add("root"));
          break;
        }
        const next = resolvePath(arg, cwd);
        const node = getNode(next);
        if (!node || node.type !== "dir") {
          const suggestion = suggestClosest(arg, availableNames);
          pushLines([`Folder not found.${suggestion ? ` Did you mean: ${suggestion}?` : ""}`]);
          break;
        }
        setCwd(next);
        setPreviewFromPath(next);
        setVisitedSections((prev) => new Set(prev).add(next.join("/") || "root"));
        break;
      }
      case "cat": {
        if (!arg) {
          pushLines(["Usage: cat <file>"]);
          break;
        }
        const targetPath = resolvePath(arg, cwd);
        const node = getNode(targetPath);
        if (!node || node.type !== "file") {
          const suggestion = suggestClosest(arg, availableNames);
          pushLines([`File not found.${suggestion ? ` Did you mean: ${suggestion}?` : ""}`]);
          break;
        }
        pushLines(node.content.split("\n"));
        setPreview(buildPreviewFromNode(node, arg));
        break;
      }
      case "open": {
        if (!arg) {
          pushLines(["Usage: open <email|link>"]);
          break;
        }
        if (arg === "email") {
          window.location.href = `mailto:${DEMO_EMAIL}`;
          pushLines([`Opening mailto:${DEMO_EMAIL}`]);
          break;
        }
        if (arg.startsWith("http")) {
          window.open(arg, "_blank", "noopener,noreferrer");
          pushLines([`Opening ${arg}`]);
          break;
        }
        pushLines(["Unknown target. Try: open email"]);
        break;
      }
      case "copy": {
        if (!arg) {
          pushLines(["Usage: copy <email|phone>"]);
          break;
        }
        if (arg === "email") {
          navigator.clipboard?.writeText(DEMO_EMAIL);
          pushLines([`Copied: ${DEMO_EMAIL}`]);
          break;
        }
        if (arg === "phone") {
          navigator.clipboard?.writeText("7738357979");
          pushLines([`Copied: 7738357979`]);
          break;
        }
        pushLines(["Unknown target. Try: copy email"]);
        break;
      }
      case "contact": {
        window.location.href = `mailto:${DEMO_EMAIL}`;
        pushLines([
          `Launching contact via ${DEMO_EMAIL}`,
          "Tip: open email",
        ]);
        break;
      }
      case "whoami":
        pushLines(["avadhoot savle · full stack developer"]);
        break;
      case "reset": {
        if (arg !== "user") {
          pushLines(["Usage: reset user"]);
          break;
        }
        localStorage.removeItem("terminalUserName");
        setUserName("");
        setShowWelcome(true);
        pushLines(["[system] identity reset."]);
        break;
      }
      case "clear":
        setHistory([]);
        break;
      case "exit": {
        if (cwd.length === 0) {
          pushLines(["Already at root. Use 'help' or 'ls'."]);
        } else {
          const next = cwd.slice(0, -1);
          setCwd(next);
          setPreviewFromPath(next);
          setVisitedSections((prev) => new Set(prev).add(next.join("/") || "root"));
        }
        break;
      }
      default:
        if (!tryDirectNavigation(trimmed)) {
          const suggestion =
            suggestClosest(cmd, COMMANDS) || suggestClosest(cmd, availableNames);
          pushLines([
            suggestion
              ? `Command not found. Did you mean: ${suggestion}?`
              : "Command not found. Type 'help'.",
          ]);
        }
    }
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (booting) return;
    if (!input.trim()) return;
    setCommandHistory((prev) => [input, ...prev]);
    setHistoryIndex(-1);
    handleCommand(input);
    setInput("");
  };

  const onKeyDown = (event) => {
    if (booting) return;
    if ((event.key === "/" || event.key === "k") && event.metaKey) {
      event.preventDefault();
      setShowPalette(true);
      setPaletteQuery("");
      setTimeout(() => paletteRef.current?.focus(), 0);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const nextIndex = Math.min(historyIndex + 1, commandHistory.length - 1);
      if (nextIndex >= 0) {
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      }
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = historyIndex - 1;
      if (nextIndex >= 0) {
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const current = input.trim();
      const cmdMatches = COMMANDS.filter((cmd) => cmd.startsWith(current));
      const fileMatches = availableNames.filter((name) => name.startsWith(current));
      const matches = [...cmdMatches, ...fileMatches];
      if (matches.length === 1) setInput(matches[0] + " ");
    }
  };

  const runPaletteCommand = (command) => {
    setShowPalette(false);
    setPaletteQuery("");
    handleCommand(command);
    inputRef.current?.focus();
  };

  const onPaletteKeyDown = (event) => {
    if (event.key === "Escape") {
      setShowPalette(false);
      inputRef.current?.focus();
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (paletteItems.length) {
        runPaletteCommand(paletteItems[0]);
      }
    }
  };

  return (
    <div className="terminal-page" onClick={() => inputRef.current?.focus()}>
      {loading && (
        <div className="loading-overlay">
          <div className="loading-card">
            <div className="loading-orbit">
              <div className="loading-core" />
              <div className="loading-ring ring-a" />
              <div className="loading-ring ring-b" />
              <div className="loading-ring ring-c" />
            </div>
            <div className="loading-title">Initializing System</div>
            <div className="loading-bar">
              <div className="loading-fill" />
            </div>
            <div className="loading-sub">Decrypting interface · syncing modules · calibrating UI</div>
          </div>
        </div>
      )}
      {showWelcome && (
        <div className="welcome-overlay">
          <div className="welcome-card" onClick={(event) => event.stopPropagation()}>
            <h2>Identify Yourself</h2>
            <p>Enter your name to unlock a personalized greeting.</p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!userName.trim()) return;
                localStorage.setItem("terminalUserName", userName.trim());
                setShowWelcome(false);
                setHistory((prev) => [
                  ...prev,
                  { id: crypto.randomUUID(), text: `[system] welcome, ${userName.trim()}.` },
                ]);
                inputRef.current?.focus();
              }}
            >
              <input
                value={userName}
                onChange={(event) => setUserName(event.target.value)}
                placeholder="Your name"
                autoFocus
              />
              <button type="submit">Enter</button>
            </form>
          </div>
        </div>
      )}
      <header className="terminal-header">
        <div>
          <strong>Avadhoot Savle Portfolio Terminal</strong>
          <span>interactive mode</span>
        </div>
        <div className="terminal-status">
          <span>status: online</span>
          <span className="terminal-time">
            {now.toLocaleDateString()} {now.toLocaleTimeString()}
          </span>
        </div>
        <div className="terminal-actions">
          <button
            className="hint-toggle"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setShowHints((prev) => !prev);
            }}
          >
            {showHints ? "Hide Hints" : "Show Hints"}
          </button>
        </div>
      </header>

      <section className="terminal-shortcuts">
        <button type="button" onClick={() => handleCommand("about")}>
          About
        </button>
        <button type="button" onClick={() => handleCommand("work")}>
          Projects
        </button>
        <button type="button" onClick={() => handleCommand("contact")}>
          Contact
        </button>
        <button type="button" onClick={() => handleCommand("exit")}>
          Exit
        </button>
      </section>

      <section className="terminal-preview">
        <div className="preview-header">
          <span>Preview</span>
          <strong>{preview.title}</strong>
        </div>
        <div className="preview-body">
          {preview.lines.length === 0 ? (
            <div className="preview-line">(empty)</div>
          ) : (
            preview.lines.map((line, index) => (
              <div key={`${line}-${index}`} className={getPreviewLineClass(line)}>
                {line}
              </div>
            ))
          )}
        </div>
        <div className="progress-badges">
          <span>{visitedSections.size} sections explored</span>
          <span>Current: {pathToString(cwd)}</span>
        </div>
      </section>

      <main className="terminal-shell">
        <div className="terminal-output">
          {history.map((line) => (
            <div key={line.id} className="terminal-line">
              {line.text}
            </div>
          ))}
          {showHints && (
            <div className="terminal-hints">
              <div>
                <span className="hint-label">Quick start:</span> <span>help · ls · cd about · cat bio.txt</span>
              </div>
              <div>
                <span className="hint-label">Navigation:</span> <span>cd .. · pwd · exit</span>
              </div>
              <div>
                <span className="hint-label">Contact:</span> <span>contact · open email</span>
              </div>
            </div>
          )}
          {availableNames.length > 0 && (
            <div className="terminal-chips">
              {availableNames.map((name) => (
                <button key={name} type="button" onClick={() => handleCommand(name)}>
                  {name}
                </button>
              ))}
            </div>
          )}
          <form className="terminal-input" onSubmit={onSubmit}>
            <span className="prompt">{prompt}</span>
            <div className="input-wrap">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="off"
                spellCheck="false"
                disabled={booting}
                placeholder={booting ? "booting..." : "type here"}
              />
              <span className={`cursor ${booting ? "cursor-dim" : ""}`} />
            </div>
          </form>
          {input && !booting && (
            <div className="terminal-suggest">
              {availableNames
                .filter((name) => name.startsWith(input.trim()))
                .slice(0, 5)
                .map((name) => (
                  <span key={name}>{name}</span>
                ))}
            </div>
          )}
          <div ref={endRef} />
        </div>
      </main>

      <footer className="terminal-footer">
        <span>Commands: help · ls · cd · cat · open</span>
        <span>Press Tab to autocomplete · ⌘/ for command palette</span>
      </footer>

      {showPalette && (
        <div className="palette-overlay" onClick={() => setShowPalette(false)}>
          <div className="palette" onClick={(event) => event.stopPropagation()}>
            <div className="palette-header">Command Palette</div>
            <input
              ref={paletteRef}
              value={paletteQuery}
              onChange={(event) => setPaletteQuery(event.target.value)}
              onKeyDown={onPaletteKeyDown}
              placeholder="Type a command..."
              spellCheck="false"
            />
            <div className="palette-list">
              {paletteItems.map((item) => (
                <button key={item} type="button" onClick={() => runPaletteCommand(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
