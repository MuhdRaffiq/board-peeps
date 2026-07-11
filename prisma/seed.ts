import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {
  DAYS,
  SESSION_TIMES,
  TABLE_GM,
  GENERAL_PRICE_RM,
  HEAVY_PRICE_RM,
  HEAVY_BLOCKS,
  GAMES,
} from "./seed-data";
import { isImageMatch, normalize } from "./image-match";

const prisma = new PrismaClient();

const PROJECT_ROOT = path.join(__dirname, "..");
const IMAGES_SRC_DIR = path.join(PROJECT_ROOT, "game-images");
const IMAGES_OUT_DIR = path.join(PROJECT_ROOT, "public", "uploads", "games");
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

async function seedSlots() {
  const days = [DAYS.D17, DAYS.D18];
  let count = 0;

  for (const day of days) {
    for (let session = 1; session <= 6; session++) {
      for (const tableNumber of [1, 2, 3]) {
        const { start, end } = SESSION_TIMES[session];
        await prisma.slot.upsert({
          where: { day_tableNumber_startSession: { day, tableNumber, startSession: session } },
          update: {
            startTime: start,
            endTime: end,
            sessionSpan: 1,
            gm: TABLE_GM[tableNumber],
            isHeavy: false,
            gameTitle: null,
            minPlayers: 4,
            maxPlayers: 6,
            pricePerPersonRM: GENERAL_PRICE_RM,
          },
          create: {
            day,
            startSession: session,
            sessionSpan: 1,
            startTime: start,
            endTime: end,
            tableNumber,
            gm: TABLE_GM[tableNumber],
            isHeavy: false,
            minPlayers: 4,
            maxPlayers: 6,
            pricePerPersonRM: GENERAL_PRICE_RM,
          },
        });
        count++;
      }
    }
  }

  for (const block of HEAVY_BLOCKS) {
    const start = SESSION_TIMES[block.startSession].start;
    const end = SESSION_TIMES[block.startSession + 2].end;
    await prisma.slot.upsert({
      where: {
        day_tableNumber_startSession: { day: block.day, tableNumber: 4, startSession: block.startSession },
      },
      update: {
        startTime: start,
        endTime: end,
        sessionSpan: 3,
        gm: TABLE_GM[4],
        isHeavy: true,
        gameTitle: block.gameTitle,
        minPlayers: 1,
        maxPlayers: block.maxPlayers,
        pricePerPersonRM: HEAVY_PRICE_RM,
      },
      create: {
        day: block.day,
        startSession: block.startSession,
        sessionSpan: 3,
        startTime: start,
        endTime: end,
        tableNumber: 4,
        gm: TABLE_GM[4],
        isHeavy: true,
        gameTitle: block.gameTitle,
        minPlayers: 1,
        maxPlayers: block.maxPlayers,
        pricePerPersonRM: HEAVY_PRICE_RM,
      },
    });
    count++;
  }

  console.log(`Seeded ${count} slots (expected 40: 36 general + 4 heavy).`);
}

async function seedGames() {
  for (const game of GAMES) {
    await prisma.game.upsert({
      where: { title_owner: { title: game.title, owner: game.owner } },
      update: {
        complexity: game.complexity,
        type: game.type,
        maxPlayers: game.maxPlayers,
      },
      create: {
        title: game.title,
        owner: game.owner,
        complexity: game.complexity,
        type: game.type,
        maxPlayers: game.maxPlayers,
      },
    });
  }
  console.log(`Seeded ${GAMES.length} games.`);
}

async function matchAndImportImages() {
  if (!fs.existsSync(IMAGES_SRC_DIR)) {
    console.log("No game-images/ folder found — skipping image import.");
    return;
  }
  fs.mkdirSync(IMAGES_OUT_DIR, { recursive: true });

  const files = fs
    .readdirSync(IMAGES_SRC_DIR)
    .filter((f) => IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()));

  const games = await prisma.game.findMany();

  const matchedGameIds = new Set<string>();
  const unmatchedFiles: string[] = [];
  let matchedCount = 0;

  for (const file of files) {
    const baseName = path.basename(file, path.extname(file));
    const matches = games.filter((g) => isImageMatch(baseName, g.title));

    if (matches.length === 0) {
      unmatchedFiles.push(file);
      continue;
    }

    const outName = `${normalize(baseName).replace(/\s+/g, "-")}.jpg`;
    const outPath = path.join(IMAGES_OUT_DIR, outName);
    const publicUrl = `/uploads/games/${outName}`;

    if (!fs.existsSync(outPath)) {
      await sharp(path.join(IMAGES_SRC_DIR, file))
        .resize({ width: 800, withoutEnlargement: true })
        .jpeg({ quality: 82 })
        .toFile(outPath);
    }

    for (const game of matches) {
      await prisma.game.update({ where: { id: game.id }, data: { imageUrl: publicUrl } });
      matchedGameIds.add(game.id);
    }
    matchedCount++;
  }

  const unmatchedGames = games.filter((g) => !matchedGameIds.has(g.id));

  console.log("\n--- Bulk game image import report ---");
  console.log(`Image files found: ${files.length}`);
  console.log(`Matched to a game: ${matchedCount}`);
  console.log(`Games still missing an image: ${unmatchedGames.length}`);
  if (unmatchedGames.length) {
    for (const g of unmatchedGames) console.log(`  - ${g.title} (${g.owner})`);
  }
  console.log(`Image files matched to NO game: ${unmatchedFiles.length}`);
  if (unmatchedFiles.length) {
    for (const f of unmatchedFiles) console.log(`  - ${f}`);
  }
  console.log("--------------------------------------\n");
}

async function main() {
  await seedSlots();
  await seedGames();
  await matchAndImportImages();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
