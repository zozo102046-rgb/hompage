import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { build as viteBuild, createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = 3000;

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.aistudio',
  '.next',
  '.cache',
]);

const IGNORED_FILES = new Set(['.DS_Store', 'Thumbs.db']);

let activeBuild: Promise<void> | null = null;

async function ensureFreshDist(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    try {
      await fs.access(path.join(DIST_DIR, 'index.html'));
      return;
    } catch {
      // dist가 없으면 새로 빌드합니다.
    }
  }

  if (!activeBuild) {
    activeBuild = (async () => {
      await viteBuild({
        root: ROOT_DIR,
        logLevel: 'silent',
      });
    })().finally(() => {
      activeBuild = null;
    });
  }

  await activeBuild;
}

async function addDirectoryToZip(
  zip: JSZip,
  currentDir: string,
  baseDir: string,
  skipIgnored: boolean,
): Promise<void> {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relativePath = path.relative(baseDir, fullPath).split(path.sep).join('/');

    if (entry.isDirectory()) {
      if (skipIgnored && IGNORED_DIRS.has(entry.name)) {
        continue;
      }
      await addDirectoryToZip(zip, fullPath, baseDir, skipIgnored);
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    if (skipIgnored) {
      if (IGNORED_FILES.has(entry.name)) {
        continue;
      }
      if (
        entry.name === '.env' ||
        (entry.name.startsWith('.env.') && entry.name !== '.env.example')
      ) {
        continue;
      }
    }

    const fileBuffer = await fs.readFile(fullPath);
    zip.file(relativePath, fileBuffer);
  }
}

async function createServer() {
  const app = express();

  app.get('/api/download-project', async (req: Request, res: Response) => {
    const downloadType = req.query.type === 'source' ? 'source' : req.query.type === 'dist' ? 'dist' : null;

    if (!downloadType) {
      res.status(400).json({ error: '올바른 내려받기 형식을 선택해 주세요.' });
      return;
    }

    try {
      const zip = new JSZip();

      if (downloadType === 'dist') {
        await ensureFreshDist();
        await addDirectoryToZip(zip, DIST_DIR, DIST_DIR, false);

        const guideText = [
          '권미 소개 페이지 - 웹서버 업로드 안내',
          '====================================',
          '',
          '1. 압축을 푼 폴더 안에 있는 index.html, assets 폴더, src 폴더를',
          '   사용하시는 웹서버(아파치, 엔진엑스, 카페24, 가비아, 네틀리파이 등)의',
          '   웹 루트(public_html 또는 www 등)에 그대로 올려 주세요.',
          '2. 별도의 프로그램 설치 없이 index.html이 열리면 바로 동작합니다.',
          '',
        ].join('\n');
        zip.file('웹서버_업로드_안내.txt', guideText);
      } else {
        await addDirectoryToZip(zip, ROOT_DIR, ROOT_DIR, true);

        const sourceGuideText = [
          '권미 소개 페이지 - 전체 소스 코드 실행 및 빌드 안내',
          '================================================',
          '',
          '1. Node.js(버전 20 이상 권장)가 설치된 환경에서 압축을 풀어 주세요.',
          '2. 터미널에서 아래 순서대로 명령어를 입력합니다.',
          '   - 의존성 설치: npm install',
          '   - 개발 화면 실행: npm run dev',
          '   - 웹서버 배포용 빌드: npm run build',
          '3. 빌드가 끝나면 생성된 dist 폴더 안의 파일을 웹서버에 올리시면 됩니다.',
          '',
        ].join('\n');
        zip.file('배포_및_실행_안내.txt', sourceGuideText);
      }

      const archiveBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      const filename =
        downloadType === 'dist'
          ? 'kwonmi-web-dist.zip'
          : 'kwonmi-project-source.zip';

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'no-store');
      res.send(archiveBuffer);
    } catch (error) {
      console.error('Archive generation error:', error);
      res.status(500).json({ error: '압축파일을 만드는 중 문제가 발생했어요.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      root: ROOT_DIR,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
