import path from "node:path";

const API_DIR = "api";

/**
 * Builds a quoted argument list of staged files, relative to a sub-project.
 * lint-staged hands us absolute paths, but each tool must run from inside the
 * sub-project so it picks up that project's own .oxlintrc.json, .prettierrc
 * and .prettierignore.
 *
 * @param {string} projectDir - Sub-project folder, relative to the repo root.
 * @param {readonly string[]} files - Absolute paths of the staged files.
 * @returns {string} Space-separated, quoted paths relative to the sub-project.
 */
function toProjectArgs(projectDir, files) {
  const projectRoot = path.resolve(projectDir);
  return files
    .map((file) => JSON.stringify(path.relative(projectRoot, file)))
    .join(" ");
}

/**
 * Wraps a command so it runs from inside a sub-project folder.
 *
 * @param {string} projectDir - Sub-project folder, relative to the repo root.
 * @param {string} command - The command to run there.
 * @returns {string} A `sh -c` invocation that lint-staged can execute.
 */
function inProject(projectDir, command) {
  return `sh -c 'cd ${projectDir} && ${command}'`;
}

export default {
  "api/**/*.ts": (files) => {
    const args = toProjectArgs(API_DIR, files);
    
    return [
      inProject(API_DIR, `npx oxlint ${args}`),
      inProject(API_DIR, `npx prettier --write ${args}`),
    ];
  },
  "api/**/*.{js,mjs,cjs,json,md,yml,yaml}": (files) => [
    inProject(
      API_DIR,
      `npx prettier --write --ignore-unknown ${toProjectArgs(API_DIR, files)}`,
    ),
  ],
};