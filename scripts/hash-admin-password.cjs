const crypto = require("node:crypto");

if (!process.stdin.isTTY || !process.stdin.setRawMode) {
  console.error("Ejecuta este comando en una terminal interactiva para ocultar la contraseña al escribirla.");
  process.exit(1);
}

process.stdout.write("Nueva contraseña administrativa (no se mostrará): ");
process.stdin.setEncoding("utf8");
process.stdin.setRawMode(true);
process.stdin.resume();
let password = "";

process.stdin.on("data", (key) => {
  if (key === "\u0003") {
    process.stdout.write("\nCancelado.\n");
    process.exit(130);
  }
  if (key === "\r" || key === "\n") {
    process.stdin.setRawMode(false);
    process.stdin.pause();
    if (password.length < 14) {
      process.stderr.write("\nUsa una contraseña única de al menos 14 caracteres.\n");
      process.exit(1);
    }
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    password = "";
    process.stdout.write(`\nADMIN_PASSWORD_SCRYPT=${salt}:${hash}\n`);
    return;
  }
  if (key === "\u007f" || key === "\b") {
    password = password.slice(0, -1);
    return;
  }
  if (!key.startsWith("\u001b") && key.length === 1) password += key;
});
