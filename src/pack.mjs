// Packs the theme with its pictures, fonts and licenses into dist/DiscordPlus.zip: the file the
// one-step install link serves (README) and each release attaches as DiscordPlus-<version>.zip.
// No dependencies: a ZIP is a checksum and three tables. The same files always give the same
// bytes (a fixed date, no extra fields), so a release and the link can be checked against each
// other. Usage: node src/pack.mjs
import { deflateRawSync } from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(root, "dist", "DiscordPlus.zip");

// Out of a ZIP, Sunbird copies the theme and the fonts and pictures beside it into a new folder
// in the themes directory; it leaves everything else out. The licenses are in for people who
// unpack the ZIP by hand. The theme goes first.
const FILES = [
  "DiscordPlus.theme.css",
  "discordplus-dusk.jpg",
  "discordplus-dawn.jpg",
  "discordplus-fonts/Poppins-Regular.ttf",
  "discordplus-fonts/Poppins-Bold.ttf",
  "discordplus-fonts/Poppins-OFL.txt",
  "LICENSE",
];

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes) => {
  let c = 0xffffffff;
  for (const b of bytes) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

// 1980-01-01, the first date a ZIP can hold.
const DATE = (1 << 5) | 1;
const TIME = 0;

const entries = [];
const local = [];
let offset = 0;
for (const name of FILES) {
  const data = fs.readFileSync(path.join(root, name));
  const deflated = deflateRawSync(data, { level: 9 });
  const method = deflated.length < data.length ? 8 : 0; // deflate, or stored when that gains nothing
  const bytes = method === 8 ? deflated : data;
  const fileName = Buffer.from(name, "latin1");
  const crc = crc32(data);
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50, 0); // local file header
  header.writeUInt16LE(20, 4); // version needed to extract
  header.writeUInt16LE(0, 6); // flags
  header.writeUInt16LE(method, 8);
  header.writeUInt16LE(TIME, 10);
  header.writeUInt16LE(DATE, 12);
  header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(bytes.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(fileName.length, 26);
  header.writeUInt16LE(0, 28); // extra field
  local.push(header, fileName, bytes);
  entries.push({ fileName, crc, method, packed: bytes.length, size: data.length, offset });
  offset += header.length + fileName.length + bytes.length;
}

const central = [];
for (const e of entries) {
  const head = Buffer.alloc(46);
  head.writeUInt32LE(0x02014b50, 0); // central directory header
  head.writeUInt16LE(20, 4); // version made by: MS-DOS, ZIP 2.0
  head.writeUInt16LE(20, 6); // version needed to extract
  head.writeUInt16LE(0, 8); // flags
  head.writeUInt16LE(e.method, 10);
  head.writeUInt16LE(TIME, 12);
  head.writeUInt16LE(DATE, 14);
  head.writeUInt32LE(e.crc, 16);
  head.writeUInt32LE(e.packed, 20);
  head.writeUInt32LE(e.size, 24);
  head.writeUInt16LE(e.fileName.length, 28);
  head.writeUInt16LE(0, 30); // extra field
  head.writeUInt16LE(0, 32); // comment
  head.writeUInt16LE(0, 34); // disk number
  head.writeUInt16LE(0, 36); // internal attributes
  head.writeUInt32LE(0, 38); // external attributes
  head.writeUInt32LE(e.offset, 42);
  central.push(head, e.fileName);
}
const centralSize = central.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); // end of central directory
end.writeUInt16LE(0, 4); // this disk
end.writeUInt16LE(0, 6); // the disk the directory is on
end.writeUInt16LE(entries.length, 8);
end.writeUInt16LE(entries.length, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);
end.writeUInt16LE(0, 20); // comment

const zip = Buffer.concat([...local, ...central, end]);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, zip);
const theme = fs.readFileSync(path.join(root, FILES[0]), "utf8");
const version = /^ \* @version (.+)$/m.exec(theme)?.[1];
console.log(`wrote ${path.relative(root, OUT)}: ${entries.length} files, theme ${version}, ${zip.length} bytes`);
