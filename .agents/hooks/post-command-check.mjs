import fs from "node:fs";

let input = "";
process.stdin.on("data", chunk => input += chunk);
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const error = payload?.error || "";
    if (error) {
      process.stdout.write(JSON.stringify({}));
      process.stderr.write(`Monovie: command failed: ${error}\n`);
      return;
    }
    process.stdout.write(JSON.stringify({}));
  } catch {
    process.stdout.write(JSON.stringify({}));
  }
});
