const fs = require('fs-extra');
const path = require('path');
require('dotenv').config();

const filePath = path.resolve(process.env.DB_FILE);

async function readDB() {
  return fs.readJson(filePath);
}

async function writeDB(data) {
  await fs.writeJson(filePath, data, { spaces: 2 });
}

module.exports = {
  readDB,
  writeDB
};
