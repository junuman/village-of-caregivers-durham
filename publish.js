#!/usr/bin/env node
/*
 * Publish the website to villageofcaregiversdurham.com.
 *
 * Builds the site, then pushes the contents of site/ to the gh-pages branch,
 * which GitHub Pages serves. Run it after you have made and saved your changes:
 *
 *   node publish.js
 *
 * (This replaces the automatic GitHub Actions deploy while Actions is unavailable
 * on the account. Remember to also commit and push your source changes to main.)
 */
const { execSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const DOMAIN = "villageofcaregiversdurham.com";
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: "inherit" });
const read = (cmd, cwd) => execSync(cmd, { cwd }).toString().trim();

const repo = __dirname;
const remote = read("git remote get-url origin", repo);

console.log("1/3 Building the site...");
run("node build.js", repo);

console.log("2/3 Preparing the published copy...");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "voc-publish-"));
fs.cpSync(path.join(repo, "site"), tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, "CNAME"), DOMAIN + "\n");
fs.writeFileSync(path.join(tmp, ".nojekyll"), "");

console.log("3/3 Publishing to GitHub Pages...");
run("git init -q -b gh-pages", tmp);
run("git add -A", tmp);
run(`git commit -q -m "Publish site ${new Date().toISOString()}"`, tmp);
run(`git push -q -f "${remote}" gh-pages`, tmp);
fs.rmSync(tmp, { recursive: true, force: true });

console.log(`\nPublished. The live site updates in about a minute: https://${DOMAIN}`);
