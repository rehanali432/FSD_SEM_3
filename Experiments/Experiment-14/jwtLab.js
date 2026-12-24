/*
====================================================
EXPERIMENT 14
TITLE: Password Hashing & JWT Verification Lab
Run: node Experiments/Experiment-14/jwtLab.js
====================================================
*/

const path = require("path");

function loadBackendPackage(pkgName) {
  try {
    return require(pkgName);
  } catch {
    return require(path.resolve(__dirname, "../../campushub/backend/node_modules", pkgName));
  }
}

const bcrypt = loadBackendPackage("bcryptjs");
const jwt = loadBackendPackage("jsonwebtoken");

async function runAuthLab() {
  const plainPassword = "StudentPassword@123";
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(plainPassword, salt);

  console.log("Hashed Password:", hash);
  console.log("Matches valid password:", await bcrypt.compare(plainPassword, hash));
  console.log("Matches wrong password:", await bcrypt.compare("WrongPass", hash));

  const secret = "lab-demo-secret-key";
  const token = jwt.sign({ sub: "user_101", role: "student" }, secret, {
    expiresIn: "1h",
  });

  console.log("Generated JWT:", token);
  console.log("Decoded Payload:", jwt.verify(token, secret));
}

runAuthLab();
