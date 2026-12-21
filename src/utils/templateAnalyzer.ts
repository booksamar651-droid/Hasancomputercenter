import {
  CalendarTemplateTheme,
  SideAlignment,
  TemplateBorderStyle,
  TemplateFontStyle,
  TemplateHeaderStyle,
} from '../types/calendar';

export interface TemplateAnalysisResult {
  theme: CalendarTemplateTheme;
  summaryBn: string;
  summaryEn: string;
  palette: string[];
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance({ r, g, b }: RGB): number {
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastTextColor(bgHex: string): string {
  const lum = relativeLuminance(hexToRgb(bgHex));
  return lum < 0.48 ? '#FFFFFF' : '#0F172A';
}

function rgbToHsl({ r, g, b }: RGB): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return { h: h * 360, s, l };
}

function colorDistance(a: RGB, b: RGB): number {
  return Math.sqrt(
    (a.r - b.r) * (a.r - b.r) + (a.g - b.g) * (a.g - b.g) + (a.b - b.b) * (a.b - b.b)
  );
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex({
    r: a.r * (1 - w) + b.r * w,
    g: a.g * (1 - w) + b.g * w,
    b: a.b * (1 - w) + b.b * w,
  });
}

function quantizeBuckets(
  data: Uint8ClampedArray,
  width: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  bucket = 20
): Array<{ rgb: RGB; count: number; hex: string }> {
  const map = new Map<string, { rSum: number; gSum: number; bSum: number; count: number }>();
  for (let y = Math.max(0, y0); y < y1; y++) {
    for (let x = Math.max(0, x0); x < x1; x++) {
      const i = (y * width + x) * 4;
      const a = data[i + 3];
      if (a < 180) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = `${Math.floor(r / bucket)}-${Math.floor(g / bucket)}-${Math.floor(b / bucket)}`;
      const entry = map.get(key);
      if (entry) {
        entry.rSum += r;
        entry.gSum += g;
        entry.bSum += b;
        entry.count += 1;
      } else {
        map.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
      }
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .map((e) => {
      const rgb = {
        r: Math.round(e.rSum / e.count),
        g: Math.round(e.gSum / e.count),
        b: Math.round(e.bSum / e.count),
      };
      return { rgb, count: e.count, hex: rgbToHex(rgb) };
    });
}

function pickDistinctPalette(
  buckets: Array<{ rgb: RGB; count: number; hex: string }>,
  limit = 5
): string[] {
  const picked: Array<{ rgb: RGB; hex: string }> = [];
  for (const b of buckets) {
    if (picked.length >= limit) break;
    if (picked.every((p) => colorDistance(p.rgb, b.rgb) >= 34)) {
      picked.push({ rgb: b.rgb, hex: b.hex });
    }
  }
  return picked.map((p) => p.hex);
}

function readFileAsDataUrl(file: File, isBn: boolean): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error(isBn ? 'ছবি পড়া যায়নি।' : 'Could not read image file.'));
    };
    reader.onerror = () =>
      reject(new Error(isBn ? 'ছবি ফাইলটি লোড করতে সমস্যা হয়েছে।' : 'Failed to load image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string, isBn: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error(isBn ? 'সমর্থিত JPG বা PNG ছবি আপলোড করুন।' : 'Please upload a valid JPG or PNG image.'));
    img.src = src;
  });
}

/**
 * Pure client-side HTML5 Canvas analyzer that extracts colors, border thickness/style,
 * header style, font hint, and alignment suggestion from a reference calendar image.
 */
export async function analyzeTemplateImage(
  file: File,
  lang: 'en' | 'bn' | 'ur' | 'ar' = 'en'
): Promise<TemplateAnalysisResult> {
  const isBn = lang === 'bn';
  if (!file.type.startsWith('image/')) {
    throw new Error(
      isBn ? 'অনুগ্রহ করে একটি JPG, PNG বা WebP ছবি নির্বাচন করুন।' : 'Please select a JPG, PNG, or WebP image.'
    );
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error(
      isBn ? 'ছবির সাইজ সর্বোচ্চ 12 MB এর মধ্যে হতে হবে।' : 'Image size must be 12 MB or smaller.'
    );
  }

  const rawDataUrl = await readFileAsDataUrl(file, isBn);
  const img = await loadImage(rawDataUrl, isBn);

  // 1. Create compressed background data URL safe for localStorage (max width 900px)
  const bgCanvas = document.createElement('canvas');
  const maxBgW = 900;
  const maxBgH = 900;
  const bgScale = Math.min(1, maxBgW / Math.max(1, img.naturalWidth), maxBgH / Math.max(1, img.naturalHeight));
  bgCanvas.width = Math.max(1, Math.round(img.naturalWidth * bgScale));
  bgCanvas.height = Math.max(1, Math.round(img.naturalHeight * bgScale));
  const bgCtx = bgCanvas.getContext('2d');
  if (!bgCtx) {
    throw new Error(isBn ? 'ব্রাউজারে ক্যানভাস সাপোর্ট পাওয়া যায়নি।' : 'Canvas support is unavailable in this browser.');
  }
  bgCtx.fillStyle = '#FFFFFF';
  bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
  bgCtx.drawImage(img, 0, 0, bgCanvas.width, bgCanvas.height);
  const compressedDataUrl = bgCanvas.toDataURL('image/jpeg', 0.72);

  // 2. Create compact analysis canvas (width <= 180px)
  const sampleW = Math.min(180, Math.max(80, img.naturalWidth));
  const sampleH = Math.max(
    80,
    Math.min(220, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * sampleW))
  );
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = sampleW;
  sampleCanvas.height = sampleH;
  const sCtx = sampleCanvas.getContext('2d');
  if (!sCtx) {
    throw new Error(isBn ? 'ছবি বিশ্লেষণ শুরু করা যায়নি।' : 'Could not start image analysis.');
  }
  sCtx.fillStyle = '#FFFFFF';
  sCtx.fillRect(0, 0, sampleW, sampleH);
  sCtx.drawImage(img, 0, 0, sampleW, sampleH);
  const imageData = sCtx.getImageData(0, 0, sampleW, sampleH);
  const { data } = imageData;

  // Region sampling
  const headerY1 = Math.max(12, Math.floor(sampleH * 0.2));
  const wdY1 = Math.max(headerY1 + 8, Math.floor(sampleH * 0.3));
  const bodyY1 = Math.floor(sampleH * 0.88);
  const bodyX0 = Math.floor(sampleW * 0.06);
  const bodyX1 = Math.floor(sampleW * 0.94);

  const allBuckets = quantizeBuckets(data, sampleW, 0, 0, sampleW, sampleH, 22);
  const headerBuckets = quantizeBuckets(data, sampleW, 0, 0, sampleW, headerY1, 20);
  const wdBuckets = quantizeBuckets(data, sampleW, bodyX0, headerY1, bodyX1, wdY1, 22);
  const bodyBuckets = quantizeBuckets(data, sampleW, bodyX0, wdY1, bodyX1, bodyY1, 18);

  // Grid background: lightest frequent color inside body
  const lightBody = bodyBuckets.find((b) => relativeLuminance(b.rgb) > 0.65);
  const gridBgRgb: RGB = lightBody ? lightBody.rgb : { r: 255, g: 255, b: 255 };
  const gridBgLum = relativeLuminance(gridBgRgb);
  // Keep grid background light enough for sharp print readability
  const gridBg =
    gridBgLum >= 0.72
      ? rgbToHex(gridBgRgb)
      : mixHex(rgbToHex(gridBgRgb), '#FFFFFF', 0.7);

  // Header background: prefer prominent non-white color from top band
  const nonWhiteHeader = headerBuckets.filter((b) => {
    const lum = relativeLuminance(b.rgb);
    const hsl = rgbToHsl(b.rgb);
    return lum < 0.86 || hsl.s > 0.22;
  });
  const headerBgCandidate = nonWhiteHeader[0] ?? headerBuckets[0] ?? allBuckets[0];
  let headerBg = headerBgCandidate ? headerBgCandidate.hex : '#0F172A';
  const headerLum = relativeLuminance(hexToRgb(headerBg));

  // If header is almost identical to body light white, look for most prominent rich color overall
  if (Math.abs(headerLum - gridBgLum) < 0.09) {
    const richestGlobal = allBuckets.find((b) => {
      const lum = relativeLuminance(b.rgb);
      const hsl = rgbToHsl(b.rgb);
      return lum < 0.62 || hsl.s > 0.28;
    });
    if (richestGlobal) headerBg = richestGlobal.hex;
  }

  const finalHeaderLum = relativeLuminance(hexToRgb(headerBg));
  const headerText = contrastTextColor(headerBg);

  // Header style detection
  let headerStyle: TemplateHeaderStyle = 'solid';
  const lumDelta = Math.abs(finalHeaderLum - relativeLuminance(hexToRgb(gridBg)));
  if (lumDelta > 0.3) headerStyle = 'solid';
  else if (lumDelta > 0.12) headerStyle = 'tinted';
  else headerStyle = 'minimal';

  // Accent color: highest saturation mid-tone across all buckets
  const scoredAccents = allBuckets
    .map((b) => {
      const hsl = rgbToHsl(b.rgb);
      const distFromHeader = colorDistance(b.rgb, hexToRgb(headerBg));
      const satScore = hsl.s * (hsl.l > 0.15 && hsl.l < 0.78 ? 1.5 : 0.4);
      const distBonus = distFromHeader > 38 ? 0.35 : 0;
      return { hex: b.hex, rgb: b.rgb, score: satScore + distBonus + Math.min(0.25, b.count / 1200) };
    })
    .sort((a, b) => b.score - a.score);

  const headerAccent =
    scoredAccents[0] && rgbToHsl(scoredAccents[0].rgb).s > 0.18
      ? scoredAccents[0].hex
      : mixHex(headerBg, '#047857', 0.45);

  // Weekday bar background & text
  const wdCandidate = wdBuckets.find((b) => colorDistance(b.rgb, hexToRgb(gridBg)) > 16);
  const weekdayBg = wdCandidate
    ? mixHex(wdCandidate.hex, headerBg, 0.2)
    : mixHex(headerBg, '#FFFFFF', 0.86);
  const weekdayText = contrastTextColor(weekdayBg);

  // Primary ink color (darkest frequent bucket)
  const darkInk = bodyBuckets.find((b) => relativeLuminance(b.rgb) < 0.26) ??
    allBuckets.find((b) => relativeLuminance(b.rgb) < 0.22);
  const primaryText = darkInk ? darkInk.hex : '#0F172A';

  // Detect grid border color & estimated border width by inspecting horizontal line transitions
  let lineRSum = 0;
  let lineGSum = 0;
  let lineBSum = 0;
  let lineCount = 0;
  const runWidths: number[] = [];
  const bgTarget = hexToRgb(gridBg);
  let leftDarkMass = 0;
  let rightDarkMass = 0;

  for (let y = wdY1; y < bodyY1; y += 2) {
    let run = 0;
    for (let x = bodyX0; x < bodyX1; x++) {
      const i = (y * sampleW + x) * 4;
      const px = { r: data[i], g: data[i + 1], b: data[i + 2] };
      const dist = colorDistance(px, bgTarget);
      const lum = relativeLuminance(px);

      if (lum < 0.45) {
        if (x < sampleW / 2) leftDarkMass += 1;
        else rightDarkMass += 1;
      }

      if (dist > 22 && dist < 130 && lum > 0.35 && lum < 0.88) {
        lineRSum += px.r;
        lineGSum += px.g;
        lineBSum += px.b;
        lineCount += 1;
        run += 1;
      } else {
        if (run >= 1 && run <= 4) runWidths.push(run);
        run = 0;
      }
    }
  }

  const avgBorderRgb: RGB =
    lineCount > 25
      ? {
          r: Math.round(lineRSum / lineCount),
          g: Math.round(lineGSum / lineCount),
          b: Math.round(lineBSum / lineCount),
        }
      : hexToRgb(mixHex(headerBg, '#CBD5E1', 0.68));
  const rawBorderHex = rgbToHex(avgBorderRgb);
  // Keep border subtle and distinct from gridBg
  const gridBorder =
    relativeLuminance(avgBorderRgb) > 0.86
      ? mixHex(rawBorderHex, headerBg, 0.28)
      : relativeLuminance(avgBorderRgb) < 0.35
        ? mixHex(rawBorderHex, '#FFFFFF', 0.45)
        : rawBorderHex;

  const avgRun =
    runWidths.length > 0 ? runWidths.reduce((s, n) => s + n, 0) / runWidths.length : 1.1;
  const borderWidth = avgRun > 1.75 ? 2 : avgRun > 1.32 ? 1.5 : 1;

  // Border / box style heuristic using corner contrast vs center edge
  const cornerIdx = (2 * sampleW + 2) * 4;
  const cornerRgb = { r: data[cornerIdx], g: data[cornerIdx + 1], b: data[cornerIdx + 2] };
  const topMidIdx = (2 * sampleW + Math.floor(sampleW / 2)) * 4;
  const topMidRgb = { r: data[topMidIdx], g: data[topMidIdx + 1], b: data[topMidIdx + 2] };
  const cornerDiff = colorDistance(cornerRgb, topMidRgb);
  let borderStyle: TemplateBorderStyle = 'rounded';
  if (cornerDiff > 42) borderStyle = 'rounded';
  else if (borderWidth >= 1.5) borderStyle = 'card';
  else borderStyle = 'sharp';

  // Font style hint from color warmth / saturation
  const headerHsl = rgbToHsl(hexToRgb(headerBg));
  let fontStyle: TemplateFontStyle = 'sans';
  if (headerHsl.h >= 12 && headerHsl.h <= 56 && headerHsl.s > 0.22) {
    fontStyle = 'serif';
  } else if (headerHsl.h >= 320 || headerHsl.h <= 15) {
    fontStyle = headerHsl.s > 0.45 ? 'display' : 'serif';
  } else if (headerHsl.s > 0.55) {
    fontStyle = 'display';
  }

  // Subtle alignment suggestion based on horizontal ink weight
  const ratio = leftDarkMass / Math.max(1, rightDarkMass);
  const suggestedAlignment: SideAlignment = ratio < 0.78 ? 'right' : 'left';

  const palette = pickDistinctPalette([
    { rgb: hexToRgb(headerBg), count: 9999, hex: headerBg },
    { rgb: hexToRgb(headerAccent), count: 8000, hex: headerAccent },
    { rgb: hexToRgb(weekdayBg), count: 6000, hex: weekdayBg },
    { rgb: hexToRgb(gridBorder), count: 5000, hex: gridBorder },
    ...allBuckets,
  ], 5);

  const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 48) || 'Custom Template';

  const theme: CalendarTemplateTheme = {
    active: true,
    name: cleanName,
    imageDataUrl: compressedDataUrl,
    bgOpacity: 0.14,
    headerBg,
    headerText,
    headerAccent,
    gridBg,
    gridBorder,
    borderWidth,
    borderStyle,
    headerStyle,
    fontStyle,
    primaryText,
    weekdayBg,
    weekdayText,
    suggestedAlignment,
    palette,
  };

  const styleLabelBn =
    borderStyle === 'rounded'
      ? 'রাউন্ডেড বক্স'
      : borderStyle === 'card'
        ? 'বোল্ড কার্ড'
        : 'শার্প গ্রিড';
  const fontLabelBn =
    fontStyle === 'serif' ? 'ক্লাসিক সেরিফ' : fontStyle === 'display' ? 'ডিসপ্লে স্টাইল' : 'মডার্ন সান্স';
  const styleLabelEn =
    borderStyle === 'rounded'
      ? 'Rounded Box'
      : borderStyle === 'card'
        ? 'Bold Card'
        : 'Sharp Grid';
  const fontLabelEn =
    fontStyle === 'serif' ? 'Classic Serif' : fontStyle === 'display' ? 'Display Style' : 'Modern Sans';

  return {
    theme,
    palette,
    summaryBn: `${styleLabelBn} · ${fontLabelBn} · বর্ডার ${borderWidth}px`,
    summaryEn: `${styleLabelEn} · ${fontLabelEn} · Border ${borderWidth}px`,
  };
}
