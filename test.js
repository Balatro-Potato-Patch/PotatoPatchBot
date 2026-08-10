import { readFile, readdir, mkdir, stat } from "node:fs/promises"
import { spawn } from "node:child_process"
import { join } from "node:path"

const pwd = join(process.cwd(), "repos")

function asyncExec(cmd, args = [], opts = {}) {
    return new Promise((resolve, reject) => {
        const git = spawn(cmd, args, opts);
        const mirror = !(opts.silent ?? process.env.NODE_ENV !== "development");
        if (mirror)
            console.log(">", cmd, args.join(' '))
        const data = {
            stdout: "",
            stderr: "",
        }
        git.stdout.on('data', (d) => {
            if (mirror)
                process.stdout.write("[git]: " + d.toString())
            data.stdout += d
        });

        git.stderr.on('data', (d) => {
            if (mirror)
                process.stderr.write("[git]: " + d.toString())
            data.stderr += d
        });

        git.on('close', (code) => {
            data.code = code
            if (mirror)
                console.log("git exited with status", code);
            if (!opts.throwOnNonZero || code === 0)
                resolve(data)
            else reject(data)
        });

        git.on("error", (e) => {
            reject(e)
        });
    });
}

function cloneRepo(url, path) {
    return asyncExec("git", ["clone", url, path], {
        cwd: pwd,
    });
}

async function updateRepo(path) {
    await asyncExec("git", ["pull"], {
        cwd: path,
    });
}

async function getCommitHash(path) {
    const res = await asyncExec("git", ["rev-parse", "--short", "HEAD",], {
        cwd: path,
        throwOnNonZero: true,
        silent: true,
    }) 
    return res.stdout.trim()
}

async function gitStatus(path) {
    const res = await asyncExec("git", ["status", "--porcelain", "-z"], {
        cwd: path,
        throwOnNonZero: true,
        silent: true,
    }) 
    const entries = res.stdout.split('\0')
    entries.pop();
    let renameNext = null
    const parsed = entries.map(l => {
        if (renameNext) {
            renameNext.from = l;
            renameNext = null;
            return null;
        }
        const x = l[0], y = l[1];
        const f = l.substring(3)
        const data = {}
        let staged, working;
        if (x === " ") staged = "unmodifed"
        else if (x === "M") staged = "modifed"
        else if (x === "A") staged = "added"
        else if (x === "D") staged = "deleted"
        else if (x === "R") {staged = "renamed"; renameNext = data}
        else if (x === "?") {staged = "untracked"}
        else if (x === "U") {staged = "unmerged"}
        else throw new Error("unknwon x: " + x);
        if (y === " ") working = "unmodifed"
        else if (y === "M") working = "modifed"
        else if (y === "A") working = "added"
        else if (y === "D") working = "deleted"
        else if (y === "?") {working = "untracked"}
        else if (y === "U") {working = "unmerged"}
        else throw new Error("unknwon y: " + y);

        data.name = f
        data.staged = staged
        data.working = working

        return data;
    }).filter(v => v);
    return parsed;
}

if (!await stat(pwd).catch(() => null))
    await mkdir(pwd)

console.log(await gitStatus("scratch/fac"))

export {
    getCommitHash,
    cloneRepo,
    updateRepo,
}
