// The files of the latest release, read from GitHub when the page opens:
// the newest release of the repository that has the downloads attached
// (the workflows attach them when a release tag is pushed).

const REPO = "alexmyczko/bubbros";
const REPO_URL = "https://github.com/" + REPO;

let VERSION = "";           // the release tag, e.g. "2.5"
let RELEASE_PAGE = REPO_URL + "/releases";
let RELEASE_FILES = {};     // name: size in bytes
let RELEASE_URLS = {};      // name: download address

// the source code of the release (GitHub's archives), for the Python version
function sourceFile(ext) { return "bubbros-" + VERSION + ext; }

function loadRelease() {
  return fetch("https://api.github.com/repos/" + REPO + "/releases?per_page=20")
    .then((r) => r.ok ? r.json() : [])
    .then((releases) => {
      for (const rel of releases) {
        if (rel.draft || rel.prerelease) continue;
        if (!rel.assets.some((a) => a.name.startsWith("bubbros-portable"))) continue;
        VERSION = rel.tag_name;
        RELEASE_PAGE = rel.html_url;
        for (const a of rel.assets) {
          RELEASE_FILES[a.name] = a.size;
          RELEASE_URLS[a.name] = a.browser_download_url;
        }
        for (const ext of [".tar.gz", ".zip"]) {
          RELEASE_URLS[sourceFile(ext)] = REPO_URL + "/archive/refs/tags/" + VERSION + ext;
        }
        return true;
      }
      return false;
    })
    .catch(() => false);
}

// the file of a release whose name starts with 'prefix' and ends with 'suffix'
function findFile(prefix, suffix) {
  return Object.keys(RELEASE_FILES).find((n) => n.startsWith(prefix) && n.endsWith(suffix)) || "";
}

// What each kind of file is, for the table.
const KINDS = {
  "portable": "Portable: the Rust client with the game server built in. One program, no Python needed. Plays alone or joins games.",
  "server-portable": "Portable server: the game server with its own Python inside, for hosting games others join. Linux packages also include the Rust client.",
  "python": "Python: the game for your own Python 3 (needs pygame). Server, web launcher and Python clients; these packages add the Rust client.",
  "web": "Web: the Rust client for web browsers, with the game server running in the page. Unzip and serve from any web server (it is also on this site: Play in your browser).",
  "debug": "Debugging information for the python package. Not needed to play.",
};

const SYSTEMS = {
  "windows": "Windows (64-bit)",
  "macos-arm": "macOS, Apple Silicon (M1 and newer)",
  "macos-intel": "macOS, Intel",
  "linux-generic": "Linux, any distribution (x86-64)",
  "fedora": "Fedora",
  "openmandriva": "OpenMandriva",
  "arch": "Arch Linux",
  "browser": "Web browsers (needs a web server)",
  "any": "Any system with Python 3 and pygame",
};

function describeFile(name) {
  let kind = "python";
  if (/-(dbgsym|debuginfo|debugsource)/.test(name)) kind = "debug";
  else if (name.startsWith("bubbros-web")) kind = "web";
  else if (name.startsWith("bubbros-server-portable")) kind = "server-portable";
  else if (name.startsWith("bubbros-portable")) kind = "portable";
  let system = "any", format = "";
  if (name.includes("windows")) { system = "windows"; format = "Zip archive"; }
  else if (name.includes("aarch64-apple-darwin")) { system = "macos-arm"; format = "tar.gz archive"; }
  else if (name.includes("x86_64-apple-darwin")) { system = "macos-intel"; format = "tar.gz archive"; }
  else if (name.includes("linux-gnu")) { system = "linux-generic"; format = "tar.gz archive"; }
  else if (name.includes("fedora")) { system = "fedora"; format = "RPM package"; }
  else if (name.includes("openmandriva")) { system = "openmandriva"; format = "RPM package"; }
  else if (name.endsWith(".pkg.tar.zst")) { system = "arch"; format = "Arch Linux package"; }
  else if (kind == "web") { system = "browser"; format = "Zip archive"; }
  else if (name.endsWith(".zip")) { format = "Zip archive (best for Windows)"; }
  else if (name.endsWith(".tar.gz")) { format = "tar.gz archive (macOS, Linux)"; }
  return { kind, system, format };
}

function humanSize(bytes) {
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(1) + " MB";
  return Math.max(1, Math.round(bytes / 1e3)) + " kB";
}
