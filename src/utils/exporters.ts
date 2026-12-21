import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import { CalendarEvent, CalendarSettings, EnrichedDay } from '../types/calendar';
import {
  buildActiveMonthDaysOnly,
  buildActiveMonthGrid,
  formatNum,
  formatShortDateWithDay,
  getActiveMonthHeader,
  getActiveMonthList,
  getEffectiveLang,
  getEventTitle,
  getOrderedWeekdays,
  getPrimaryDayNumber,
  getWeekdayLabel,
  resolveEffectiveSideAlignment,
} from './calendarEngine';

function fitCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}…`;
}

export type ExportScope = 'monthly' | 'annual';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isWeekdayWeekend(wdIndex: number, settings: CalendarSettings): boolean {
  if (settings.weekendPreset === 'fri-sat') return wdIndex === 5 || wdIndex === 6;
  if (settings.weekendPreset === 'sat-sun') return wdIndex === 0 || wdIndex === 6;
  return wdIndex === 5;
}

function getFooterHeading(settings: CalendarSettings): string {
  const lang = getEffectiveLang(settings);
  if (lang === 'bn') return 'উল্লেখযোগ্য দিবস ও সরকারি ছুটি';
  if (lang === 'ar') return 'المناسبات والأعياد الرسمية';
  return 'Notable Observances & Public Holidays';
}

function getNoEventsText(settings: CalendarSettings): string {
  const lang = getEffectiveLang(settings);
  if (lang === 'bn') return 'এই মাসে কোনো নির্ধারিত দিবস নেই।';
  if (lang === 'ar') return 'لا توجد مناسبات مسجلة في هذا الشهر.';
  return 'No scheduled observances in this month.';
}

function getModeBadgeText(settings: CalendarSettings): string {
  if (settings.calendarMode === 'english') return 'ENGLISH GREGORIAN CALENDAR';
  if (settings.calendarMode === 'bengali') return 'বাংলা পঞ্জিকা ক্যালেন্ডার';
  if (settings.calendarMode === 'arabic') return 'التقويم الهجري العربي';
  return 'PANJIKA & HIJRI CALENDAR';
}

function toArgb(hex: string, fallback = 'FFCBD5E1'): string {
  const clean = hex.replace('#', '').trim();
  if (/^[0-9A-Fa-f]{6}$/.test(clean)) return `FF${clean.toUpperCase()}`;
  return fallback;
}

function getEffectiveExportColors(settings: CalendarSettings) {
  const tpl = settings.templateTheme;
  const useTpl = Boolean(tpl?.active);
  return {
    useTpl,
    headerBg: useTpl ? tpl.headerBg : '#0F172A',
    headerText: useTpl ? tpl.headerText : '#FFFFFF',
    headerSub: useTpl
      ? tpl.headerStyle === 'solid'
        ? tpl.headerText
        : tpl.primaryText
      : '#A7F3D0',
    headerAccent: useTpl ? tpl.headerAccent : '#047857',
    headerStyle: useTpl ? tpl.headerStyle : 'solid',
    gridBg: useTpl ? tpl.gridBg : '#FFFFFF',
    gridBorder: useTpl ? tpl.gridBorder : '#CBD5E1',
    borderWidth: useTpl ? tpl.borderWidth : 1,
    borderStyle: useTpl ? tpl.borderStyle : 'rounded',
    fontStyle: useTpl ? tpl.fontStyle : 'sans',
    primaryText: useTpl ? tpl.primaryText : '#0F172A',
    weekdayBg: useTpl ? tpl.weekdayBg : '#F1F5F9',
    weekdayText: useTpl ? tpl.weekdayText : '#334155',
    bgOpacity: useTpl ? Math.max(0, Math.min(0.45, tpl.bgOpacity)) : 0,
    imageDataUrl: useTpl ? tpl.imageDataUrl : undefined,
  };
}

function getExportFontStack(settings: CalendarSettings): string {
  const tpl = settings.templateTheme;
  if (tpl?.active && tpl.fontStyle === 'serif') {
    return 'Georgia, "Noto Serif Bengali", "Noto Sans Bengali", "Noto Sans Arabic", serif';
  }
  return '"Plus Jakarta Sans", "Noto Sans Bengali", "Noto Sans Arabic", system-ui, sans-serif';
}

function getExcelFontName(settings: CalendarSettings): string {
  if (settings.templateTheme?.active && settings.templateTheme.fontStyle === 'serif') {
    return 'Georgia';
  }
  const lang = getEffectiveLang(settings);
  if (lang === 'bn') return 'Nirmala UI';
  if (lang === 'ar') return 'Arial';
  return 'Calibri';
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  alpha: number
): void {
  if (alpha <= 0) return;
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = dw / Math.max(1, dh);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(0.45, alpha));
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

function loadTemplateImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function hexToRgbaCanvas(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const n = parseInt(clean, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
};

const HEADER_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF94A3B8' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'medium', color: { argb: 'FF64748B' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
};

/**
 * Adds a styled 7-column wall-calendar sheet for a single month (Gregorian, Bengali, Arabic/Hijri, or Combined)
 */
function addMonthlyCalendarSheet(
  wb: ExcelJS.Workbook,
  sheetName: string,
  year: number,
  month: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): void {
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';
  const isWeekdaySide = settings.weekdayPosition === 'side';
  const ws = wb.addWorksheet(sheetName, {
    views: [{ showGridLines: false }],
    pageSetup: {
      paperSize: 9,
      orientation: isPortrait ? 'portrait' : 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 1,
      margins: { left: 0.35, right: 0.35, top: 0.35, bottom: 0.35, header: 0.15, footer: 0.15 },
    },
  });

  const lang = getEffectiveLang(settings);
  const fontName = getExcelFontName(settings);
  const colors = getEffectiveExportColors(settings);
  const fs = settings.fontSizes;
  const header = getActiveMonthHeader(year, month, settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const grid = buildActiveMonthGrid(year, month, settings, events);
  const numWeeks = grid.length / 7;
  const isAll = settings.calendarMode === 'all';
  const totalCols = isWeekdaySide ? numWeeks + 1 : 7;

  const cellBorderStyle: ExcelJS.BorderStyle = colors.borderWidth >= 1.75 ? 'medium' : 'thin';
  const borderArgb = toArgb(colors.gridBorder);
  const dynamicCellBorder: Partial<ExcelJS.Borders> = {
    top: { style: cellBorderStyle, color: { argb: borderArgb } },
    left: { style: cellBorderStyle, color: { argb: borderArgb } },
    bottom: { style: cellBorderStyle, color: { argb: borderArgb } },
    right: { style: cellBorderStyle, color: { argb: borderArgb } },
  };
  const dynamicHeaderBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: borderArgb } },
    left: { style: 'thin', color: { argb: borderArgb } },
    bottom: { style: 'medium', color: { argb: toArgb(colors.headerAccent, 'FF047857') } },
    right: { style: 'thin', color: { argb: borderArgb } },
  };

  const primaryPt = Math.max(
    10,
    Math.round(
      (settings.calendarMode === 'bengali'
        ? fs.bengali + 5
        : settings.calendarMode === 'arabic'
          ? fs.hijri + 6
          : isAll
            ? fs.gregorian
            : fs.gregorian + 2) *
        0.95 *
        2
    ) / 2
  );
  const bnPt = Math.max(7.5, Math.round(fs.bengali * 0.88 * 2) / 2);
  const hjPt = Math.max(7.5, Math.round(fs.hijri * 0.88 * 2) / 2);
  const wdPt = Math.max(8.5, Math.round(fs.weekday * 0.92 * 2) / 2);
  const holPt = Math.max(7, Math.round(fs.holiday * 0.85 * 2) / 2);
  const dynamicRowH = Math.max(
    isWeekdaySide ? (isPortrait ? 60 : 54) : numWeeks === 6 ? 66 : 76,
    Math.ceil(primaryPt * 1.45 + (isAll ? (bnPt + hjPt) * 1.4 : 0) + holPt * 3.1 + 14)
  );

  if (isWeekdaySide) {
    const wdColIdx = isRight ? totalCols : 1;
    for (let c = 1; c <= totalCols; c++) {
      ws.getColumn(c).width = c === wdColIdx ? Math.max(15, Math.round(wdPt * 1.4)) : isPortrait ? 19 : 25;
    }
  } else {
    for (let c = 1; c <= 7; c++) {
      ws.getColumn(c).width = isPortrait ? 19 : 24;
    }
  }

  const bannerBgArgb = toArgb(
    colors.headerStyle === 'solid' ? colors.headerBg : colors.gridBg,
    'FF0F172A'
  );
  const bannerFgArgb = toArgb(
    colors.headerStyle === 'solid' ? colors.headerText : colors.primaryText,
    'FFFFFFFF'
  );
  const bannerSubArgb = toArgb(colors.headerSub, 'FFA7F3D0');

  // Row 1: Title Banner
  ws.mergeCells(1, 1, 1, totalCols);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = header.title;
  titleCell.font = { name: fontName, size: 22, bold: true, color: { argb: bannerFgArgb } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bannerBgArgb } };
  ws.getRow(1).height = 38;

  // Row 2: Subtitle Banner
  ws.mergeCells(2, 1, 2, totalCols);
  const subCell = ws.getCell(2, 1);
  subCell.value = header.subtitle;
  subCell.font = { name: fontName, size: 11, bold: true, color: { argb: bannerSubArgb } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bannerBgArgb } };
  subCell.border = { bottom: { style: 'medium', color: { argb: toArgb(colors.headerAccent, 'FF047857') } } };
  ws.getRow(2).height = 24;

  ws.getRow(3).height = 8;

  const gridRows = isWeekdaySide ? 7 : numWeeks;
  const gridFirstRow = isWeekdaySide ? 4 : 5;
  const wdBgArgb = toArgb(colors.weekdayBg, 'FFF1F5F9');
  const wdTextArgb = toArgb(colors.weekdayText, 'FF334155');

  if (!isWeekdaySide) {
    // Row 4: Top Weekday Headers
    const wdRow = ws.getRow(4);
    wdRow.height = Math.max(26, Math.ceil(wdPt * 2.1));
    weekdays.forEach((wd, idx) => {
      const cell = wdRow.getCell(idx + 1);
      const isWknd = isWeekdayWeekend(wd.index, settings);
      cell.value = getWeekdayLabel(wd.index, settings, false);
      cell.font = {
        name: fontName,
        size: wdPt,
        bold: true,
        color: { argb: isWknd ? 'FFDC2626' : wdTextArgb },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isWknd ? 'FFFEF2F2' : wdBgArgb },
      };
      cell.border = dynamicHeaderBorder;
    });
  } else {
    // Side Weekday Column (Left or Right)
    const wdColIdx = isRight ? totalCols : 1;
    weekdays.forEach((wd, wdRowIdx) => {
      const excelRow = ws.getRow(gridFirstRow + wdRowIdx);
      excelRow.height = dynamicRowH;
      const cell = excelRow.getCell(wdColIdx);
      const isWknd = isWeekdayWeekend(wd.index, settings);
      cell.value = getWeekdayLabel(wd.index, settings, false);
      cell.font = {
        name: fontName,
        size: wdPt,
        bold: true,
        color: { argb: isWknd ? 'FFDC2626' : wdTextArgb },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isWknd ? 'FFFEF2F2' : wdBgArgb },
      };
      cell.border = dynamicHeaderBorder;
    });
  }

  // Day Cells
  for (let r = 0; r < gridRows; r++) {
    const excelRow = ws.getRow(gridFirstRow + r);
    if (!isWeekdaySide) {
      excelRow.height = dynamicRowH;
    }

    const colCount = isWeekdaySide ? numWeeks : 7;
    for (let c = 0; c < colCount; c++) {
      const day: EnrichedDay = isWeekdaySide ? grid[c * 7 + r] : grid[r * 7 + c];
      const excelCol = isWeekdaySide ? (isRight ? c + 1 : c + 2) : c + 1;
      const cell = excelRow.getCell(excelCol);

      const bgArgb = !day.isCurrentMonth
        ? 'FFF8FAFC'
        : day.hasNonIslamicHoliday
          ? 'FFFEF2F2'
          : day.hasIslamicHoliday
            ? 'FFECFDF5'
            : day.isWeekend
              ? 'FFFFFBEB'
              : toArgb(colors.gridBg, 'FFFFFFFF');

      const primaryColor = !day.isCurrentMonth
        ? 'FF94A3B8'
        : day.hasNonIslamicHoliday
          ? 'FFDC2626'
          : day.hasIslamicHoliday
            ? 'FF047857'
            : day.isWeekend
              ? 'FFDC2626'
              : toArgb(colors.primaryText, 'FF0F172A');

      const primaryDay = formatNum(getPrimaryDayNumber(day, settings), lang);

      const richText: ExcelJS.RichText[] = [
        {
          text: primaryDay,
          font: {
            name: fontName,
            size: primaryPt,
            bold: true,
            color: { argb: primaryColor },
          },
        },
      ];

      if (isAll) {
        const bnColor = !day.isCurrentMonth ? 'FFCBD5E1' : 'FF047857';
        const hjColor = !day.isCurrentMonth ? 'FFCBD5E1' : 'FFB45309';
        const bnText = `${formatNum(day.bengali.day, lang)} ${
          lang === 'bn' ? day.bengali.monthNameBn : day.bengali.monthNameEn
        }`;
        const hjText = `${formatNum(day.hijri.day, lang)} ${
          lang === 'bn'
            ? day.hijri.monthNameBn
            : lang === 'ar'
              ? day.hijri.monthNameAr
              : day.hijri.monthNameEn
        }`;
        richText.push(
          {
            text: `\n${bnText}`,
            font: {
              name: fontName,
              size: bnPt,
              bold: day.bengali.day === 1,
              color: { argb: bnColor },
            },
          },
          {
            text: `\n${hjText}`,
            font: {
              name: fontName,
              size: hjPt,
              bold: day.hijri.day === 1,
              color: { argb: hjColor },
            },
          }
        );
      }

      if (day.isCurrentMonth && day.events.length > 0) {
        day.events.slice(0, 2).forEach((ev) => {
          const isIsl = ev.category === 'islamic';
          const isNonIslHol = ev.isPublicHoliday && !isIsl;
          richText.push({
            text: `\n${getEventTitle(ev, settings)}`,
            font: {
              name: fontName,
              size: holPt,
              bold: true,
              color: { argb: isIsl ? 'FF047857' : isNonIslHol ? 'FFB91C1C' : 'FF334155' },
            },
          });
        });
        if (day.events.length > 2) {
          richText.push({
            text: `\n(+${day.events.length - 2} more)`,
            font: { name: fontName, size: Math.max(6.5, holPt - 1), color: { argb: 'FF64748B' } },
          });
        }
      }

      cell.value = { richText };
      cell.alignment = {
        vertical: 'top',
        horizontal: effectiveSide,
        wrapText: true,
      };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
      cell.border = dynamicCellBorder;
    }
  }

  // Footer: Notable Observances
  const footerStart = gridFirstRow + gridRows + 1;
  ws.getRow(footerStart - 1).height = 10;

  ws.mergeCells(footerStart, 1, footerStart, totalCols);
  const footHeader = ws.getCell(footerStart, 1);
  footHeader.value = `${header.title} — ${getFooterHeading(settings)}`;
  footHeader.font = { name: fontName, size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
  footHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
  footHeader.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  footHeader.border = THIN_BORDER;
  ws.getRow(footerStart).height = 22;

  const monthEvents = grid
    .filter((d) => d.isCurrentMonth && d.events.length > 0)
    .flatMap((d) =>
      d.events.map((ev) => ({
        dayLabel: formatShortDateWithDay(d.gregorian, d.dayOfWeek, 'en'),
        title: getEventTitle(ev, settings),
        isIslamic: ev.category === 'islamic',
        holiday: ev.isPublicHoliday,
      }))
    );

  if (monthEvents.length === 0) {
    ws.mergeCells(footerStart + 1, 1, footerStart + 1, totalCols);
    const emptyCell = ws.getCell(footerStart + 1, 1);
    emptyCell.value = getNoEventsText(settings);
    emptyCell.font = { name: fontName, size: 9.5, italic: true, color: { argb: 'FF64748B' } };
    emptyCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(footerStart + 1).height = 20;
  } else {
    monthEvents.forEach((ev, idx) => {
      const r = footerStart + 1 + idx;
      ws.mergeCells(r, 1, r, totalCols);
      const cell = ws.getCell(r, 1);
      const catTag = ev.isIslamic ? 'Islamic' : ev.holiday ? 'Non-Islamic' : 'Observance';
      cell.value = `${ev.dayLabel}  |  ${ev.title}  [${catTag}]`;
      cell.font = {
        name: fontName,
        size: 9.5,
        bold: ev.holiday || ev.isIslamic,
        color: { argb: ev.isIslamic ? 'FF047857' : ev.holiday ? 'FFDC2626' : 'FF334155' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      ws.getRow(r).height = 19;
    });
  }
}

/**
 * Adds Sheet 1 for Annual Excel: a 3x4 12-Month Wall Calendar Overview for the active calendar mode
 */
function addAnnualWallCalendarSheet(
  wb: ExcelJS.Workbook,
  year: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): void {
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const cols = isPortrait ? 3 : 4;
  const totalCols = cols * 7 + (cols - 1);

  const ws = wb.addWorksheet(`Calendar ${year}`, {
    views: [{ showGridLines: false }],
    pageSetup: {
      paperSize: 9,
      orientation: isPortrait ? 'portrait' : 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 1,
      margins: { left: 0.25, right: 0.25, top: 0.25, bottom: 0.25, header: 0.1, footer: 0.1 },
    },
  });

  const lang = getEffectiveLang(settings);
  const fontName = getExcelFontName(settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const isAll = settings.calendarMode === 'all';
  const topHeader = getActiveMonthHeader(year, 1, settings);

  for (let col = 1; col <= totalCols; col++) {
    ws.getColumn(col).width = col % 8 === 0 ? 2.5 : isPortrait ? 8.2 : 6.4;
  }

  ws.mergeCells(1, 1, 1, totalCols);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = `${topHeader.annualTitle}  ·  ${topHeader.annualSubtitle}`;
  titleCell.font = { name: fontName, size: 17, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  ws.getRow(1).height = 34;
  ws.getRow(2).height = 8;

  const BLOCK_HEIGHT = 10;
  for (let m = 1; m <= 12; m++) {
    const blockRow = Math.floor((m - 1) / cols);
    const blockCol = (m - 1) % cols;
    const startRow = 3 + blockRow * BLOCK_HEIGHT;
    const startCol = 1 + blockCol * 8;

    const mHeader = getActiveMonthHeader(year, m, settings);
    const grid = buildActiveMonthGrid(year, m, settings, events);

    ws.mergeCells(startRow, startCol, startRow, startCol + 6);
    const mTitle = ws.getCell(startRow, startCol);
    mTitle.value = mHeader.monthOnly;
    mTitle.font = { name: fontName, size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
    mTitle.alignment = { vertical: 'middle', horizontal: 'center' };
    mTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF047857' } };
    ws.getRow(startRow).height = 22;

    ws.mergeCells(startRow + 1, startCol, startRow + 1, startCol + 6);
    const mSub = ws.getCell(startRow + 1, startCol);
    mSub.value = mHeader.subtitle;
    mSub.font = { name: fontName, size: 8, color: { argb: 'FF334155' } };
    mSub.alignment = { vertical: 'middle', horizontal: 'center' };
    mSub.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } };
    ws.getRow(startRow + 1).height = 17;

    ws.getRow(startRow + 2).height = 18;
    weekdays.forEach((wd, i) => {
      const c = ws.getCell(startRow + 2, startCol + i);
      const isWknd = isWeekdayWeekend(wd.index, settings);
      c.value = getWeekdayLabel(wd.index, settings, true);
      c.font = {
        name: fontName,
        size: 8.5,
        bold: true,
        color: { argb: isWknd ? 'FFDC2626' : 'FF475569' },
      };
      c.alignment = { vertical: 'middle', horizontal: 'center' };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      c.border = HEADER_BORDER;
    });

    for (let w = 0; w < 6; w++) {
      const rIdx = startRow + 3 + w;
      ws.getRow(rIdx).height = isAll ? 28 : 22;
      for (let c = 0; c < 7; c++) {
        const cell = ws.getCell(rIdx, startCol + c);
        const day = grid[w * 7 + c];
        cell.border = THIN_BORDER;

        if (!day || !day.isCurrentMonth) {
          cell.value = '';
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
          continue;
        }

        const bgArgb = day.hasPublicHoliday
          ? 'FFFEF2F2'
          : day.isWeekend
            ? 'FFFFFBEB'
            : 'FFFFFFFF';
        const primaryColor = day.hasPublicHoliday || day.isWeekend ? 'FFDC2626' : 'FF0F172A';
        const pDay = formatNum(getPrimaryDayNumber(day, settings), lang);

        if (isAll) {
          cell.value = {
            richText: [
              {
                text: `${pDay}\n`,
                font: { name: fontName, size: 10, bold: true, color: { argb: primaryColor } },
              },
              {
                text: `${formatNum(day.bengali.day, lang)}`,
                font: { name: fontName, size: 7.5, color: { argb: 'FF047857' } },
              },
              { text: '/', font: { name: fontName, size: 7, color: { argb: 'FF94A3B8' } } },
              {
                text: `${formatNum(day.hijri.day, lang)}`,
                font: { name: fontName, size: 7.5, color: { argb: 'FFB45309' } },
              },
            ],
          };
        } else {
          cell.value = pDay;
          cell.font = { name: fontName, size: 10.5, bold: true, color: { argb: primaryColor } };
        }

        cell.alignment = {
          vertical: 'top',
          horizontal: effectiveSide,
          wrapText: true,
        };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
      }
    }

    ws.getRow(startRow + 9).height = 10;
  }
}

export async function exportCalendarToExcel(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = brandName?.trim() || 'Panjika & Hijri Calendar';
  wb.created = new Date();

  const header = getActiveMonthHeader(year, month, settings);

  if (scope === 'monthly') {
    addMonthlyCalendarSheet(wb, header.sheetName, year, month, settings, events);
    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    downloadBlob(blob, `Calendar-${header.fileTag}.xlsx`);
    return;
  }

  // Annual 12-Month Excel
  addAnnualWallCalendarSheet(wb, year, settings, events);

  const monthList = getActiveMonthList(settings);
  for (let m = 1; m <= 12; m++) {
    const mHeader = getActiveMonthHeader(year, m, settings);
    addMonthlyCalendarSheet(wb, `${monthList[m - 1].sheetShort} ${year}`, year, m, settings, events);
    void mHeader;
  }

  // Annual Holidays Reference Sheet
  const holSheet = wb.addWorksheet(`Holidays ${year}`, {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  const lang = getEffectiveLang(settings);
  holSheet.columns = [
    { header: 'Date', key: 'date', width: 24 },
    { header: 'ISO (Gregorian)', key: 'iso', width: 16 },
    { header: 'Event / Observance', key: 'title', width: 38 },
    { header: 'Category', key: 'cat', width: 14 },
    { header: 'Public Holiday', key: 'holiday', width: 15 },
  ];
  const hRow = holSheet.getRow(1);
  hRow.height = 26;
  hRow.eachCell((cell) => {
    cell.font = { name: getExcelFontName(settings), size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  for (let m = 1; m <= 12; m++) {
    const mHeader = getActiveMonthHeader(year, m, settings);
    const days = buildActiveMonthDaysOnly(year, m, settings, events);
    for (const d of days) {
      for (const ev of d.events) {
        const row = holSheet.addRow({
          date: `${formatNum(getPrimaryDayNumber(d, settings), lang)} ${mHeader.monthOnly} ${formatNum(year, lang)}`,
          iso: d.iso,
          title: getEventTitle(ev, settings),
          cat: ev.category,
          holiday: ev.isPublicHoliday ? 'Yes' : 'No',
        });
        row.height = 20;
        if (ev.isPublicHoliday) {
          row.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF2F2' } };
            cell.font = { name: getExcelFontName(settings), size: 10, bold: true, color: { argb: 'FFB91C1C' } };
          });
        }
      }
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, `Calendar-12-Month-${settings.calendarMode}-${year}.xlsx`);
}

/**
 * Generates clean print-grade vector SVG for Monthly wall calendar (all 4 modes)
 */
export function buildMonthlySvgMarkup(
  year: number,
  month: number,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): string {
  const cleanBrand = brandName?.trim() || '';
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';
  const isWeekdaySide = settings.weekdayPosition === 'side';

  const W = isPortrait ? 920 : 1280;
  const padX = isPortrait ? 40 : 48;
  const gridTop = 168;
  const headerRowH = 42;
  const grid = buildActiveMonthGrid(year, month, settings, events);
  const numWeeks = grid.length / 7;
  const gridH = isPortrait ? 840 : 556;
  const headerColW = isPortrait ? 102 : 128;
  const cellW = isWeekdaySide ? (W - padX * 2 - headerColW) / numWeeks : (W - padX * 2) / 7;
  const cellH = isWeekdaySide ? gridH / 7 : (gridH - headerRowH) / numWeeks;

  const lang = getEffectiveLang(settings);
  const isAll = settings.calendarMode === 'all';
  const colors = getEffectiveExportColors(settings);
  const fs = settings.fontSizes;
  const fontStack = getExportFontStack(settings);
  const svgPrimarySize = Math.round(
    (settings.calendarMode === 'bengali'
      ? fs.bengali + 5
      : settings.calendarMode === 'arabic'
        ? fs.hijri + 6
        : isAll
          ? fs.gregorian
          : fs.gregorian + 2) *
      1.18 *
      10
  ) / 10;
  const svgBnSize = Math.max(7.5, Math.round(fs.bengali * 0.88 * 10) / 10);
  const svgHjSize = Math.max(7.5, Math.round(fs.hijri * 0.86 * 10) / 10);
  const svgWdSize = Math.max(9.5, Math.round(fs.weekday * 1.08 * 10) / 10);
  const svgHolSize = Math.max(7.5, Math.round(fs.holiday * 0.94 * 10) / 10);

  const cellRadius = colors.borderStyle === 'sharp' ? 0 : colors.borderStyle === 'card' ? 6 : 2;
  const header = getActiveMonthHeader(year, month, settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const monthEvents = grid.filter((d) => d.isCurrentMonth && d.events.length > 0);
  const flatEvents = monthEvents.flatMap((d) =>
    d.events.map((e) => ({
      date: formatShortDateWithDay(d.gregorian, d.dayOfWeek, 'en'),
      title: getEventTitle(e, settings),
      isIslamic: e.category === 'islamic',
      holiday: e.isPublicHoliday,
    }))
  );
  const minCellNeedH = Math.ceil(
    Math.max(svgPrimarySize + 10, isAll ? svgBnSize + svgHjSize + 20 : 28) + svgHolSize * 2.5 + 22
  );
  const effectiveGridH = Math.max(
    gridH,
    isWeekdaySide ? minCellNeedH * 7 : headerRowH + minCellNeedH * numWeeks
  );
  const adjCellH = isWeekdaySide
    ? effectiveGridH / 7
    : (effectiveGridH - headerRowH) / numWeeks;
  const footerRows = Math.max(1, Math.ceil(flatEvents.length / 2));
  const minH = isPortrait ? 1280 : 920;
  const H = Math.max(minH, gridTop + effectiveGridH + 100 + footerRows * 26 + 36);

  const bannerBg = colors.headerStyle === 'solid' ? colors.headerBg : colors.gridBg;
  const bannerFg = colors.headerStyle === 'solid' ? colors.headerText : colors.primaryText;
  const hasBgImg = Boolean(colors.imageDataUrl && colors.bgOpacity > 0);

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>
    .txt { font-family: ${fontStack}; }
  </style>
  <rect width="${W}" height="${H}" fill="${colors.gridBg}" />
  <rect x="0" y="0" width="${W}" height="128" fill="${bannerBg}" />
  <rect x="0" y="128" width="${W}" height="5" fill="${colors.headerAccent}" />
  <text x="${padX}" y="58" fill="${bannerFg}" font-size="36" font-weight="700" class="txt">${escapeXml(header.title)}</text>
  <text x="${padX}" y="96" fill="${colors.headerSub}" font-size="16" font-weight="500" class="txt">${escapeXml(header.subtitle)}</text>
  <text x="${W - padX}" y="58" text-anchor="end" fill="${bannerFg}" opacity="0.72" font-size="13" font-weight="600" class="txt">${escapeXml(
    getModeBadgeText(settings)
  )}</text>
  ${
    cleanBrand
      ? `<text x="${W - padX}" y="94" text-anchor="end" fill="${bannerFg}" opacity="0.92" font-size="14" font-weight="700" class="txt">${escapeXml(cleanBrand)}</text>`
      : ''
  }
`;

  if (hasBgImg && colors.imageDataUrl) {
    svg += `  <image href="${escapeXml(colors.imageDataUrl)}" x="${padX}" y="${gridTop}" width="${W - padX * 2}" height="${effectiveGridH}" preserveAspectRatio="xMidYMid slice" opacity="${colors.bgOpacity}" />\n`;
  }

  if (isWeekdaySide) {
    const wdX = isRight ? W - padX - headerColW : padX;
    weekdays.forEach((wd, r) => {
      const y = gridTop + r * adjCellH;
      const isWknd = isWeekdayWeekend(wd.index, settings);
      svg += `  <rect x="${wdX}" y="${y}" width="${headerColW}" height="${adjCellH}" rx="${cellRadius}" fill="${
        isWknd ? '#FEF2F2' : colors.weekdayBg
      }" ${hasBgImg ? 'fill-opacity="0.86"' : ''} stroke="${colors.gridBorder}" stroke-width="${colors.borderWidth}" />
  <text x="${wdX + headerColW / 2}" y="${y + adjCellH / 2 + svgWdSize * 0.35}" text-anchor="middle" fill="${
        isWknd ? '#DC2626' : colors.weekdayText
      }" font-size="${svgWdSize}" font-weight="700" class="txt">${escapeXml(
        getWeekdayLabel(wd.index, settings, false)
      )}</text>\n`;
    });
  } else {
    weekdays.forEach((wd, i) => {
      const x = padX + i * cellW;
      const isWknd = isWeekdayWeekend(wd.index, settings);
      svg += `  <rect x="${x}" y="${gridTop}" width="${cellW}" height="${headerRowH}" fill="${
        isWknd ? '#FEF2F2' : colors.weekdayBg
      }" ${hasBgImg ? 'fill-opacity="0.88"' : ''} stroke="${colors.gridBorder}" stroke-width="${colors.borderWidth}" />
  <text x="${x + cellW / 2}" y="${gridTop + headerRowH / 2 + svgWdSize * 0.35}" text-anchor="middle" fill="${
        isWknd ? '#DC2626' : colors.weekdayText
      }" font-size="${svgWdSize}" font-weight="700" class="txt">${escapeXml(
        getWeekdayLabel(wd.index, settings, false)
      )}</text>\n`;
    });
  }

  const maxEventChars = Math.max(8, Math.floor((cellW - 20) / (svgHolSize * 0.62)));

  grid.forEach((day, idx) => {
    const weekIdx = Math.floor(idx / 7);
    const wdIdx = idx % 7;
    const x = isWeekdaySide
      ? isRight
        ? padX + weekIdx * cellW
        : padX + headerColW + weekIdx * cellW
      : padX + wdIdx * cellW;
    const y = isWeekdaySide ? gridTop + wdIdx * adjCellH : gridTop + headerRowH + weekIdx * adjCellH;
    const isPlainDay =
      day.isCurrentMonth && !day.hasNonIslamicHoliday && !day.hasIslamicHoliday && !day.isWeekend;
    const bg = !day.isCurrentMonth
      ? '#F8FAFC'
      : day.hasNonIslamicHoliday
        ? '#FEF2F2'
        : day.hasIslamicHoliday
          ? '#ECFDF5'
          : day.isWeekend
            ? '#FFFBEB'
            : colors.gridBg;
    const fillOpAttr = hasBgImg
      ? isPlainDay
        ? ' fill-opacity="0.18"'
        : !day.isCurrentMonth
          ? ' fill-opacity="0.45"'
          : ' fill-opacity="0.8"'
      : '';
    const primaryColor = !day.isCurrentMonth
      ? '#CBD5E1'
      : day.hasNonIslamicHoliday
        ? '#DC2626'
        : day.hasIslamicHoliday
          ? '#047857'
          : day.isWeekend
            ? '#DC2626'
            : colors.primaryText;
    const primaryNum = formatNum(getPrimaryDayNumber(day, settings), lang);

    svg += `  <rect x="${x}" y="${y}" width="${cellW}" height="${adjCellH}" rx="${cellRadius}" fill="${bg}"${fillOpAttr} stroke="${colors.gridBorder}" stroke-width="${colors.borderWidth}" />\n`;

    const bnColor = !day.isCurrentMonth ? '#CBD5E1' : '#047857';
    const hjColor = !day.isCurrentMonth ? '#CBD5E1' : '#B45309';
    const bnLabel = `${formatNum(day.bengali.day, lang)} ${
      lang === 'bn' ? day.bengali.monthNameBn : day.bengali.monthNameEn
    }`;
    const hjLabel = `${formatNum(day.hijri.day, lang)} ${
      lang === 'bn'
        ? day.hijri.monthNameBn
        : lang === 'ar'
          ? day.hijri.monthNameAr
          : day.hijri.monthNameEn
    }`;
    const maxSecChars = Math.max(4, Math.floor((cellW * 0.56) / (Math.max(svgBnSize, svgHjSize) * 0.6)));
    const bnClipped = bnLabel.length > maxSecChars ? `${bnLabel.slice(0, maxSecChars - 1)}…` : bnLabel;
    const hjClipped = hjLabel.length > maxSecChars ? `${hjLabel.slice(0, maxSecChars - 1)}…` : hjLabel;

    const primaryX = isRight ? x + cellW - 10 : x + 10;
    const primaryAnchor = isRight ? 'end' : 'start';
    const secondaryX = isRight ? x + 10 : x + cellW - 10;
    const secondaryAnchor = isRight ? 'start' : 'end';

    svg += `  <text x="${primaryX}" y="${y + 8 + svgPrimarySize * 0.88}" text-anchor="${primaryAnchor}" fill="${primaryColor}" font-size="${svgPrimarySize}" font-weight="700" class="txt">${escapeXml(primaryNum)}</text>\n`;

    if (isAll) {
      svg += `  <text x="${secondaryX}" y="${y + 8 + svgBnSize}" text-anchor="${secondaryAnchor}" fill="${bnColor}" font-size="${svgBnSize}" font-weight="600" class="txt">${escapeXml(bnClipped)}</text>\n`;
      svg += `  <text x="${secondaryX}" y="${y + 12 + svgBnSize + svgHjSize}" text-anchor="${secondaryAnchor}" fill="${hjColor}" font-size="${svgHjSize}" font-weight="500" class="txt">${escapeXml(hjClipped)}</text>\n`;
    }

    if (day.events.length > 0 && day.isCurrentMonth) {
      const shown = day.events.slice(0, 2);
      shown.forEach((ev, eIdx) => {
        const title = getEventTitle(ev, settings);
        const truncated = title.length > maxEventChars ? title.slice(0, maxEventChars - 1) + '…' : title;
        const evY =
          shown.length === 1
            ? y + adjCellH - 10
            : eIdx === 0
              ? y + adjCellH - 10 - (svgHolSize + 4)
              : y + adjCellH - 10;
        const evFill =
          ev.category === 'islamic'
            ? '#047857'
            : ev.isPublicHoliday
              ? '#B91C1C'
              : '#334155';
        const suffix =
          eIdx === shown.length - 1 && day.events.length > 2 ? ` +${day.events.length - 2}` : '';
        svg += `  <text x="${primaryX}" y="${evY}" text-anchor="${primaryAnchor}" fill="${evFill}" font-size="${svgHolSize}" font-weight="600" class="txt">${escapeXml(
          truncated + suffix
        )}</text>\n`;
      });
    }
  });

  const footerY = gridTop + effectiveGridH + 24;
  svg += `  <line x1="${padX}" y1="${footerY}" x2="${W - padX}" y2="${footerY}" stroke="${colors.gridBorder}" stroke-width="1" />\n`;
  svg += `  <text x="${padX}" y="${footerY + 24}" fill="${colors.primaryText}" font-size="13" font-weight="700" class="txt">${escapeXml(
    `${getFooterHeading(settings)} (${flatEvents.length})`
  )}</text>\n`;
  svg += `  <text x="${W - padX}" y="${footerY + 24}" text-anchor="end" fill="#64748B" font-size="11" font-weight="600" class="txt">Green = Islamic · Red = Non-Islamic Holiday</text>\n`;

  if (flatEvents.length === 0) {
    svg += `  <text x="${padX}" y="${footerY + 52}" fill="#64748B" font-size="12" class="txt">${escapeXml(
      getNoEventsText(settings)
    )}</text>\n`;
  } else {
    const colW = (W - padX * 2) / 2;
    const maxTitleChars = isPortrait ? 26 : 38;
    flatEvents.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ex = padX + col * colW;
      const ey = footerY + 52 + row * 24;
      const t =
        item.title.length > maxTitleChars
          ? item.title.slice(0, maxTitleChars - 1) + '…'
          : item.title;
      const dateFill = item.isIslamic ? '#047857' : item.holiday ? '#DC2626' : '#334155';
      const catTag = item.isIslamic ? 'Islamic' : item.holiday ? 'Holiday' : 'Event';
      svg += `  <text x="${ex}" y="${ey}" fill="${dateFill}" font-size="11.5" font-weight="700" class="txt">${escapeXml(item.date)}</text>\n`;
      svg += `  <text x="${ex + 104}" y="${ey}" fill="${colors.primaryText}" font-size="11.5" font-weight="500" class="txt">${escapeXml(t)} <tspan fill="${dateFill}" font-size="10">[${catTag}]</tspan></text>\n`;
    });
  }

  svg += `</svg>`;
  return svg;
}

export function buildAnnualSvgMarkup(
  year: number,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): string {
  const cleanBrand = brandName?.trim() || '';
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';

  const W = isPortrait ? 1680 : 2160;
  const H = isPortrait ? 2160 : 1680;
  const padX = 48;
  const topH = 132;
  const cols = isPortrait ? 3 : 4;
  const rows = 12 / cols;
  const gapX = 24;
  const gapY = 22;
  const cardW = (W - padX * 2 - gapX * (cols - 1)) / cols;
  const cardH = Math.floor((H - topH - 170 - gapY * (rows - 1)) / rows);
  const lang = getEffectiveLang(settings);
  const isAll = settings.calendarMode === 'all';
  const colors = getEffectiveExportColors(settings);
  const fontStack = getExportFontStack(settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const topHeader = getActiveMonthHeader(year, 1, settings);
  const bannerBg = colors.headerStyle === 'solid' ? colors.headerBg : colors.gridBg;
  const bannerFg = colors.headerStyle === 'solid' ? colors.headerText : colors.primaryText;

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>
    .txt { font-family: ${fontStack}; }
  </style>
  <rect width="${W}" height="${H}" fill="${colors.gridBg}" />
  <rect x="0" y="0" width="${W}" height="${topH}" fill="${bannerBg}" />
  <rect x="0" y="${topH}" width="${W}" height="6" fill="${colors.headerAccent}" />
  <text x="${padX}" y="60" fill="${bannerFg}" font-size="38" font-weight="700" class="txt">${escapeXml(
    topHeader.annualTitle
  )}</text>
  <text x="${padX}" y="98" fill="${colors.headerSub}" font-size="16" class="txt">${escapeXml(
    topHeader.annualSubtitle
  )}</text>
  <text x="${W - padX}" y="60" text-anchor="end" fill="${bannerFg}" opacity="0.72" font-size="14" font-weight="600" class="txt">${escapeXml(
    getModeBadgeText(settings)
  )}</text>
  ${
    cleanBrand
      ? `<text x="${W - padX}" y="96" text-anchor="end" fill="${bannerFg}" opacity="0.92" font-size="16" font-weight="700" class="txt">${escapeXml(cleanBrand)}</text>`
      : ''
  }
`;

  for (let m = 1; m <= 12; m++) {
    const col = (m - 1) % cols;
    const row = Math.floor((m - 1) / cols);
    const x = padX + col * (cardW + gapX);
    const y = topH + 34 + row * (cardH + gapY);

    const mHeader = getActiveMonthHeader(year, m, settings);
    const grid = buildActiveMonthGrid(year, m, settings, events);
    const numRows = grid.length / 7;
    const innerPad = 14;
    const cellW = (cardW - innerPad * 2) / 7;
    const gridStartY = y + 96;
    const cellH = (cardH - 112) / numRows;

    svg += `  <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="${
      colors.borderStyle === 'sharp' ? 0 : 8
    }" fill="${colors.gridBg}" stroke="${colors.gridBorder}" stroke-width="${Math.max(1.2, colors.borderWidth)}" />\n`;
    svg += `  <rect x="${x}" y="${y}" width="${cardW}" height="40" rx="${
      colors.borderStyle === 'sharp' ? 0 : 8
    }" fill="${bannerBg}" />\n`;
    svg += `  <rect x="${x}" y="${y + 32}" width="${cardW}" height="8" fill="${bannerBg}" />\n`;
    svg += `  <text x="${x + innerPad}" y="${y + 26}" fill="${bannerFg}" font-size="17" font-weight="700" class="txt">${escapeXml(
      mHeader.monthOnly
    )}</text>\n`;
    svg += `  <text x="${x + cardW - innerPad}" y="${y + 26}" text-anchor="end" fill="${colors.headerSub}" font-size="11" font-weight="500" class="txt">${escapeXml(
      formatNum(year, lang)
    )}</text>\n`;
    svg += `  <text x="${x + innerPad}" y="${y + 58}" fill="#475569" font-size="10.5" font-weight="500" class="txt">${escapeXml(
      mHeader.subtitle.length > 52 ? mHeader.subtitle.slice(0, 51) + '…' : mHeader.subtitle
    )}</text>\n`;

    weekdays.forEach((wd, i) => {
      const wx = x + innerPad + i * cellW + cellW / 2;
      const isWknd = isWeekdayWeekend(wd.index, settings);
      svg += `  <text x="${wx}" y="${y + 84}" text-anchor="middle" fill="${
        isWknd ? '#DC2626' : '#64748B'
      }" font-size="10.5" font-weight="700" class="txt">${escapeXml(
        getWeekdayLabel(wd.index, settings, true)
      )}</text>\n`;
    });
    svg += `  <line x1="${x + innerPad}" y1="${y + 92}" x2="${x + cardW - innerPad}" y2="${y + 92}" stroke="#CBD5E1" stroke-width="1" />\n`;

    grid.forEach((day, idx) => {
      if (!day.isCurrentMonth) return;
      const r = Math.floor(idx / 7);
      const c = idx % 7;
      const cx = x + innerPad + c * cellW;
      const cy = gridStartY + r * cellH;
      const pColor = day.hasPublicHoliday || day.isWeekend ? '#DC2626' : '#0F172A';
      const pDay = formatNum(getPrimaryDayNumber(day, settings), lang);

      if (day.hasNonIslamicHoliday) {
        svg += `  <rect x="${cx + 2}" y="${cy + 2}" width="${cellW - 4}" height="${cellH - 4}" rx="4" fill="#FEF2F2" stroke="#FECACA" stroke-width="0.8" />\n`;
      } else if (day.hasIslamicHoliday) {
        svg += `  <rect x="${cx + 2}" y="${cy + 2}" width="${cellW - 4}" height="${cellH - 4}" rx="4" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="0.8" />\n`;
      } else if (day.isWeekend) {
        svg += `  <rect x="${cx + 2}" y="${cy + 2}" width="${cellW - 4}" height="${cellH - 4}" rx="4" fill="#FFFBEB" />\n`;
      }

      if (isAll) {
        const px = isRight ? cx + cellW - 5 : cx + 5;
        const pa = isRight ? 'end' : 'start';
        const sx = isRight ? cx + 5 : cx + cellW - 5;
        const sa = isRight ? 'start' : 'end';
        svg += `  <text x="${px}" y="${cy + 19}" text-anchor="${pa}" fill="${pColor}" font-size="13.5" font-weight="700" class="txt">${escapeXml(pDay)}</text>\n`;
        svg += `  <text x="${sx}" y="${cy + 34}" text-anchor="${sa}" fill="#047857" font-size="8.5" class="txt">${escapeXml(
          `${formatNum(day.bengali.day, lang)}`
        )}<tspan fill="#94A3B8">/</tspan><tspan fill="#B45309">${escapeXml(
          `${formatNum(day.hijri.day, lang)}`
        )}</tspan></text>\n`;
      } else {
        const px = isRight ? cx + cellW - 7 : cx + 7;
        const pa = isRight ? 'end' : 'start';
        svg += `  <text x="${px}" y="${cy + 20}" text-anchor="${pa}" fill="${pColor}" font-size="15.5" font-weight="700" class="txt">${escapeXml(pDay)}</text>\n`;
      }
    });
  }

  const legendY = H - 124;
  svg += `  <line x1="${padX}" y1="${legendY}" x2="${W - padX}" y2="${legendY}" stroke="#CBD5E1" stroke-width="1" />\n`;
  svg += `  <text x="${padX}" y="${legendY + 38}" fill="#334155" font-size="14" font-weight="600" class="txt">${escapeXml(
    isAll
      ? 'Calendar Key: Top = Gregorian · Bottom left (Emerald) = Bengali · Bottom right (Amber) = Hijri · Rose cells = Public Holidays'
      : `${topHeader.annualTitle} · Rose highlighted dates indicate Public Holidays`
  )}</text>\n`;

  if (cleanBrand) {
    svg += `  <text x="${W - padX}" y="${legendY + 38}" text-anchor="end" fill="#0F172A" font-size="15" font-weight="700" class="txt">${escapeXml(cleanBrand)}</text>\n`;
  }

  svg += `</svg>`;
  return svg;
}

export function exportCalendarToSvg(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): void {
  const header = getActiveMonthHeader(year, month, settings);
  const markup =
    scope === 'monthly'
      ? buildMonthlySvgMarkup(year, month, settings, events, brandName)
      : buildAnnualSvgMarkup(year, settings, events, brandName);
  const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
  const filename =
    scope === 'monthly'
      ? `Calendar-${header.fileTag}.svg`
      : `Calendar-12-Month-${settings.calendarMode}-${year}.svg`;
  downloadBlob(blob, filename);
}

/**
 * Draws a high-DPI print-ready Monthly Wall Calendar onto an HTML5 Canvas (all 4 modes)
 */
function renderMonthlyCanvas(
  year: number,
  month: number,
  settings: CalendarSettings,
  events: CalendarEvent[],
  bgImage?: HTMLImageElement | null,
  brandName?: string
): HTMLCanvasElement {
  const cleanBrand = brandName?.trim() || '';
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';
  const colors = getEffectiveExportColors(settings);
  const fs = settings.fontSizes;
  const isAll = settings.calendarMode === 'all';
  const isWeekdaySide = settings.weekdayPosition === 'side';
  const lang = getEffectiveLang(settings);
  const header = getActiveMonthHeader(year, month, settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);

  const grid = buildActiveMonthGrid(year, month, settings, events);
  const numWeeks = grid.length / 7;
  const flatEvents = grid
    .filter((d) => d.isCurrentMonth && d.events.length > 0)
    .flatMap((d) =>
      d.events.map((e) => ({
        date: formatShortDateWithDay(d.gregorian, d.dayOfWeek, 'en'),
        title: getEventTitle(e, settings),
        isIslamic: e.category === 'islamic',
        holiday: e.isPublicHoliday,
      }))
    );
  const footerRows = Math.max(1, Math.ceil(flatEvents.length / 2));

  const cPrimary = Math.round(
    (settings.calendarMode === 'bengali'
      ? fs.bengali + 5
      : settings.calendarMode === 'arabic'
        ? fs.hijri + 6
        : isAll
          ? fs.gregorian
          : fs.gregorian + 2) * 2.45
  );
  const cBn = Math.max(14, Math.round(fs.bengali * 1.65));
  const cHj = Math.max(14, Math.round(fs.hijri * 1.62));
  const cWd = Math.max(18, Math.round(fs.weekday * 1.95));
  const cHol = Math.max(14, Math.round(fs.holiday * 1.72));

  const padX = isPortrait ? 64 : 88;
  const headerH = isPortrait ? 210 : 216;
  const gridTop = isPortrait ? 268 : 272;
  const weekdayH = Math.max(68, Math.round(cWd * 2.35));
  const minCellNeedH = Math.ceil(
    Math.max(cPrimary + 18, isAll ? cBn + cHj + 36 : 52) + cHol * 2.6 + 34
  );
  const baseGridH = isPortrait ? 1660 : 1020;
  const gridH = Math.max(
    baseGridH,
    isWeekdaySide ? minCellNeedH * 7 : weekdayH + minCellNeedH * numWeeks
  );

  const W = isPortrait ? 1684 : 2380;
  const minH = isPortrait ? 2380 : 1684;
  const H = Math.max(minH, gridTop + gridH + 170 + footerRows * 46 + 44);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const headerColW = isPortrait ? 188 : 228;
  const cellW = isWeekdaySide ? (W - padX * 2 - headerColW) / numWeeks : (W - padX * 2) / 7;
  const cellH = isWeekdaySide ? gridH / 7 : (gridH - weekdayH) / numWeeks;
  const fontStack = getExportFontStack(settings);
  const lineW = colors.borderWidth * 1.6;
  const hasBgImg = Boolean(bgImage && colors.bgOpacity > 0);
  const bannerBg = colors.headerStyle === 'solid' ? colors.headerBg : colors.gridBg;
  const bannerFg = colors.headerStyle === 'solid' ? colors.headerText : colors.primaryText;

  ctx.fillStyle = colors.gridBg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = bannerBg;
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = colors.headerAccent;
  ctx.fillRect(0, headerH, W, 10);

  ctx.fillStyle = bannerFg;
  ctx.font = `700 64px ${fontStack}`;
  ctx.fillText(header.title, padX, 104);

  ctx.fillStyle = colors.headerSub;
  ctx.font = `500 28px ${fontStack}`;
  ctx.fillText(header.subtitle, padX, 160);

  ctx.textAlign = 'right';
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = bannerFg;
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText(getModeBadgeText(settings), W - padX, cleanBrand ? 96 : 104);
  if (cleanBrand) {
    ctx.globalAlpha = 0.94;
    ctx.font = `700 26px ${fontStack}`;
    ctx.fillText(cleanBrand, W - padX, 152);
  }
  ctx.restore();
  ctx.textAlign = 'left';

  if (hasBgImg && bgImage) {
    drawCoverImage(ctx, bgImage, padX, gridTop, W - padX * 2, gridH, colors.bgOpacity);
  }

  if (isWeekdaySide) {
    const wdX = isRight ? W - padX - headerColW : padX;
    weekdays.forEach((wd, r) => {
      const y = gridTop + r * cellH;
      const isWknd = isWeekdayWeekend(wd.index, settings);

      ctx.fillStyle = isWknd
        ? hasBgImg
          ? 'rgba(254, 242, 242, 0.88)'
          : '#FEF2F2'
        : hasBgImg
          ? hexToRgbaCanvas(colors.weekdayBg, 0.88)
          : colors.weekdayBg;
      ctx.fillRect(wdX, y, headerColW, cellH);
      ctx.strokeStyle = colors.gridBorder;
      ctx.lineWidth = lineW;
      ctx.strokeRect(wdX, y, headerColW, cellH);

      ctx.fillStyle = isWknd ? '#DC2626' : colors.weekdayText;
      ctx.font = `700 ${cWd}px ${fontStack}`;
      ctx.textAlign = 'center';
      ctx.fillText(
        fitCanvasText(ctx, getWeekdayLabel(wd.index, settings, false), headerColW - 18),
        wdX + headerColW / 2,
        y + cellH / 2 + cWd * 0.34
      );
    });
  } else {
    weekdays.forEach((wd, i) => {
      const x = padX + i * cellW;
      const isWknd = isWeekdayWeekend(wd.index, settings);

      ctx.fillStyle = isWknd
        ? hasBgImg
          ? 'rgba(254, 242, 242, 0.88)'
          : '#FEF2F2'
        : hasBgImg
          ? hexToRgbaCanvas(colors.weekdayBg, 0.88)
          : colors.weekdayBg;
      ctx.fillRect(x, gridTop, cellW, weekdayH);
      ctx.strokeStyle = colors.gridBorder;
      ctx.lineWidth = lineW;
      ctx.strokeRect(x, gridTop, cellW, weekdayH);

      ctx.fillStyle = isWknd ? '#DC2626' : colors.weekdayText;
      ctx.font = `700 ${cWd}px ${fontStack}`;
      ctx.textAlign = 'center';
      ctx.fillText(
        fitCanvasText(ctx, getWeekdayLabel(wd.index, settings, false), cellW - 18),
        x + cellW / 2,
        gridTop + weekdayH / 2 + cWd * 0.34
      );
    });
  }

  grid.forEach((day, idx) => {
    const weekIdx = Math.floor(idx / 7);
    const wdIdx = idx % 7;
    const x = isWeekdaySide
      ? isRight
        ? padX + weekIdx * cellW
        : padX + headerColW + weekIdx * cellW
      : padX + wdIdx * cellW;
    const y = isWeekdaySide ? gridTop + wdIdx * cellH : gridTop + weekdayH + weekIdx * cellH;

    const isPlainDay =
      day.isCurrentMonth && !day.hasNonIslamicHoliday && !day.hasIslamicHoliday && !day.isWeekend;
    if (!hasBgImg || !isPlainDay) {
      ctx.fillStyle = !day.isCurrentMonth
        ? hasBgImg
          ? 'rgba(248, 250, 252, 0.45)'
          : '#F8FAFC'
        : day.hasNonIslamicHoliday
          ? hasBgImg
            ? 'rgba(254, 242, 242, 0.78)'
            : '#FEF2F2'
          : day.hasIslamicHoliday
            ? hasBgImg
              ? 'rgba(236, 253, 245, 0.78)'
              : '#ECFDF5'
            : day.isWeekend
              ? hasBgImg
                ? 'rgba(255, 251, 235, 0.5)'
                : '#FFFBEB'
              : colors.gridBg;
      ctx.fillRect(x, y, cellW, cellH);
    }

    ctx.strokeStyle = colors.gridBorder;
    ctx.lineWidth = lineW;
    ctx.strokeRect(x, y, cellW, cellH);

    const primaryColor = !day.isCurrentMonth
      ? '#CBD5E1'
      : day.hasNonIslamicHoliday
        ? '#DC2626'
        : day.hasIslamicHoliday
          ? '#047857'
          : day.isWeekend
            ? '#DC2626'
            : colors.primaryText;
    const primaryNum = formatNum(getPrimaryDayNumber(day, settings), lang);

    const bnStr = `${formatNum(day.bengali.day, lang)} ${
      lang === 'bn' ? day.bengali.monthNameBn : day.bengali.monthNameEn
    }`;
    const hjStr = `${formatNum(day.hijri.day, lang)} ${
      lang === 'bn'
        ? day.hijri.monthNameBn
        : lang === 'ar'
          ? day.hijri.monthNameAr
          : day.hijri.monthNameEn
    }`;

    const primaryX = isRight ? x + cellW - 18 : x + 18;
    const secondaryX = isRight ? x + 16 : x + cellW - 16;

    ctx.textAlign = isRight ? 'right' : 'left';
    ctx.fillStyle = primaryColor;
    ctx.font = `700 ${cPrimary}px ${fontStack}`;
    ctx.fillText(primaryNum, primaryX, y + 14 + cPrimary * 0.88);
    const primaryW = ctx.measureText(primaryNum).width;

    if (isAll) {
      const secMaxW = Math.max(40, cellW - primaryW - 44);
      ctx.textAlign = isRight ? 'left' : 'right';
      ctx.fillStyle = !day.isCurrentMonth ? '#CBD5E1' : '#047857';
      ctx.font = `600 ${cBn}px ${fontStack}`;
      ctx.fillText(fitCanvasText(ctx, bnStr, secMaxW), secondaryX, y + 14 + cBn * 0.9);

      ctx.fillStyle = !day.isCurrentMonth ? '#CBD5E1' : '#B45309';
      ctx.font = `500 ${cHj}px ${fontStack}`;
      ctx.fillText(fitCanvasText(ctx, hjStr, secMaxW), secondaryX, y + 20 + cBn + cHj * 0.9);
    }

    if (day.isCurrentMonth && day.events.length > 0) {
      const shown = day.events.slice(0, 2);
      const maxTextW = cellW - 36;
      ctx.textAlign = isRight ? 'right' : 'left';
      ctx.font = `600 ${cHol}px ${fontStack}`;
      shown.forEach((ev, eIdx) => {
        ctx.fillStyle =
          ev.category === 'islamic'
            ? '#047857'
            : ev.isPublicHoliday
              ? '#B91C1C'
              : '#334155';
        const suffix =
          eIdx === shown.length - 1 && day.events.length > 2 ? ` +${day.events.length - 2}` : '';
        const text = fitCanvasText(ctx, `${getEventTitle(ev, settings)}${suffix}`, maxTextW);
        const evY =
          shown.length === 1
            ? y + cellH - 18
            : eIdx === 0
              ? y + cellH - 18 - (cHol + 6)
              : y + cellH - 18;
        ctx.fillText(text, primaryX, evY);
      });
    }
  });

  const footerY = gridTop + gridH + 40;
  ctx.strokeStyle = colors.gridBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footerY);
  ctx.lineTo(W - padX, footerY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = colors.primaryText;
  ctx.font = `700 24px ${fontStack}`;
  ctx.fillText(`${getFooterHeading(settings)} (${flatEvents.length})`, padX, footerY + 42);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = `600 19px ${fontStack}`;
  ctx.fillText('Green = Islamic · Red = Non-Islamic Holiday', W - padX, footerY + 42);
  ctx.textAlign = 'left';

  if (flatEvents.length === 0) {
    ctx.fillStyle = '#64748B';
    ctx.font = `400 22px ${fontStack}`;
    ctx.fillText(getNoEventsText(settings), padX, footerY + 86);
  } else {
    const colW = (W - padX * 2) / 2;
    flatEvents.forEach((ev, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ex = padX + col * colW;
      const ey = footerY + 88 + row * 42;
      const dateColor = ev.isIslamic ? '#047857' : ev.holiday ? '#DC2626' : '#334155';
      const catTag = ev.isIslamic ? 'Islamic' : ev.holiday ? 'Holiday' : 'Event';
      ctx.fillStyle = dateColor;
      ctx.font = `700 20px ${fontStack}`;
      ctx.fillText(ev.date, ex, ey);
      ctx.fillStyle = colors.primaryText;
      ctx.font = `500 20px ${fontStack}`;
      const label = fitCanvasText(ctx, `${ev.title} [${catTag}]`, colW - 210);
      ctx.fillText(label, ex + 185, ey);
    });
  }

  return canvas;
}

/**
 * Draws Page 1 of Annual PDF: 12-Month Wall Calendar Overview Poster (3x4 grid, A4 portrait)
 */
function renderAnnualOverviewCanvas(
  year: number,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): HTMLCanvasElement {
  const cleanBrand = brandName?.trim() || '';
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';

  const W = isPortrait ? 1684 : 2380;
  const H = isPortrait ? 2380 : 1684;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const padX = 56;
  const headerH = isPortrait ? 168 : 152;
  const cols = isPortrait ? 3 : 4;
  const rows = 12 / cols;
  const gapX = 24;
  const gapY = 22;
  const cardW = (W - padX * 2 - gapX * (cols - 1)) / cols;
  const cardH = Math.floor((H - headerH - 134 - gapY * (rows - 1)) / rows);
  const lang = getEffectiveLang(settings);
  const isAll = settings.calendarMode === 'all';
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const topHeader = getActiveMonthHeader(year, 1, settings);
  const colors = getEffectiveExportColors(settings);
  const fontStack = getExportFontStack(settings);
  const bannerBg = colors.headerStyle === 'solid' ? colors.headerBg : colors.gridBg;
  const bannerFg = colors.headerStyle === 'solid' ? colors.headerText : colors.primaryText;

  ctx.fillStyle = colors.gridBg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = bannerBg;
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = colors.headerAccent;
  ctx.fillRect(0, headerH, W, 8);

  ctx.fillStyle = bannerFg;
  ctx.font = `700 46px ${fontStack}`;
  ctx.fillText(topHeader.annualTitle, padX, 78);

  ctx.fillStyle = colors.headerSub;
  ctx.font = `500 22px ${fontStack}`;
  ctx.fillText(topHeader.annualSubtitle, padX, 124);

  ctx.textAlign = 'right';
  ctx.fillStyle = bannerFg;
  ctx.font = `600 18px ${fontStack}`;
  ctx.fillText(getModeBadgeText(settings), W - padX, cleanBrand ? 76 : 82);
  if (cleanBrand) {
    ctx.font = `700 22px ${fontStack}`;
    ctx.fillText(cleanBrand, W - padX, 122);
  }
  ctx.textAlign = 'left';

  for (let m = 1; m <= 12; m++) {
    const col = (m - 1) % cols;
    const row = Math.floor((m - 1) / cols);
    const x = padX + col * (cardW + gapX);
    const y = headerH + 38 + row * (cardH + gapY);

    const mHeader = getActiveMonthHeader(year, m, settings);
    const grid = buildActiveMonthGrid(year, m, settings, events);
    const numRows = grid.length / 7;
    const innerPad = 14;
    const cellW = (cardW - innerPad * 2) / 7;
    const gridStartY = y + 114;
    const cellH = (cardH - 128) / numRows;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cardW, cardH);

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x, y, cardW, 44);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 21px ${fontStack}`;
    ctx.textAlign = 'left';
    ctx.fillText(mHeader.monthOnly, x + innerPad, y + 30);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `500 14px ${fontStack}`;
    ctx.textAlign = 'right';
    ctx.fillText(formatNum(year, lang), x + cardW - innerPad, y + 29);

    ctx.fillStyle = '#475569';
    ctx.font = `500 13px ${fontStack}`;
    ctx.textAlign = 'left';
    const subTrimmed = mHeader.subtitle.length > 48 ? mHeader.subtitle.slice(0, 47) + '…' : mHeader.subtitle;
    ctx.fillText(subTrimmed, x + innerPad, y + 68);

    weekdays.forEach((wd, i) => {
      const wx = x + innerPad + i * cellW + cellW / 2;
      const isWknd = isWeekdayWeekend(wd.index, settings);
      ctx.fillStyle = isWknd ? '#DC2626' : '#64748B';
      ctx.font = `700 13px ${fontStack}`;
      ctx.textAlign = 'center';
      ctx.fillText(getWeekdayLabel(wd.index, settings, true), wx, y + 98);
    });

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + innerPad, y + 106);
    ctx.lineTo(x + cardW - innerPad, y + 106);
    ctx.stroke();

    grid.forEach((day, idx) => {
      if (!day.isCurrentMonth) return;
      const r = Math.floor(idx / 7);
      const c = idx % 7;
      const cx = x + innerPad + c * cellW;
      const cy = gridStartY + r * cellH;

      if (day.hasNonIslamicHoliday) {
        ctx.fillStyle = '#FEF2F2';
        ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
      } else if (day.hasIslamicHoliday) {
        ctx.fillStyle = '#ECFDF5';
        ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
      } else if (day.isWeekend) {
        ctx.fillStyle = '#FFFBEB';
        ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
      }

      ctx.fillStyle = day.hasNonIslamicHoliday
        ? '#DC2626'
        : day.hasIslamicHoliday
          ? '#047857'
          : day.isWeekend
            ? '#DC2626'
            : '#0F172A';
      const pDay = formatNum(getPrimaryDayNumber(day, settings), lang);

      if (isAll) {
        const px = isRight ? cx + cellW - 5 : cx + 5;
        const sx = isRight ? cx + 5 : cx + cellW - 5;
        ctx.textAlign = isRight ? 'right' : 'left';
        ctx.font = `700 ${isPortrait ? 18 : 16}px ${fontStack}`;
        ctx.fillText(pDay, px, cy + 23);
        ctx.textAlign = isRight ? 'left' : 'right';
        ctx.fillStyle = '#047857';
        ctx.font = `500 ${isPortrait ? 11 : 10}px ${fontStack}`;
        ctx.fillText(
          `${formatNum(day.bengali.day, lang)}/${formatNum(day.hijri.day, lang)}`,
          sx,
          cy + 40
        );
      } else {
        const px = isRight ? cx + cellW - 7 : cx + 7;
        ctx.textAlign = isRight ? 'right' : 'left';
        ctx.font = `700 ${isPortrait ? 20 : 18}px ${fontStack}`;
        ctx.fillText(pDay, px, cy + 24);
      }
    });
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = `500 18px ${fontStack}`;
  ctx.fillText(
    isAll
      ? 'Calendar Key: Top = Gregorian · Bottom = Bengali / Hijri · Rose highlight = Public Holiday · Following pages include 12 monthly sheets.'
      : `${topHeader.annualTitle} · Rose highlight = Public Holiday · Following pages include all 12 full monthly sheets.`,
    padX,
    H - 58
  );

  if (cleanBrand) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 21px ${fontStack}`;
    ctx.fillText(cleanBrand, W - padX, H - 58);
    ctx.textAlign = 'left';
  }

  return canvas;
}

export async function exportCalendarToPdf(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const header = getActiveMonthHeader(year, month, settings);
  const orientation = settings.pageLayout;
  const isPortrait = orientation === 'portrait';
  const pdfW = isPortrait ? 210 : 297;
  const pdfH = isPortrait ? 297 : 210;
  const bgImg = settings.templateTheme?.active
    ? await loadTemplateImage(settings.templateTheme.imageDataUrl)
    : null;

  if (scope === 'monthly') {
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
    const canvas = renderMonthlyCanvas(year, month, settings, events, bgImg, brandName);
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);
    pdf.save(`Calendar-${header.fileTag}-${orientation}.pdf`);
    return;
  }

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  const overviewCanvas = renderAnnualOverviewCanvas(year, settings, events, brandName);
  pdf.addImage(overviewCanvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);

  for (let m = 1; m <= 12; m++) {
    pdf.addPage('a4', orientation);
    const canvas = renderMonthlyCanvas(year, m, settings, events, bgImg, brandName);
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);
  }

  pdf.save(`Calendar-12-Month-${settings.calendarMode}-${year}-${orientation}.pdf`);
}

export async function exportCalendarToPng(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const header = getActiveMonthHeader(year, month, settings);
  const bgImg =
    scope === 'monthly' && settings.templateTheme?.active
      ? await loadTemplateImage(settings.templateTheme.imageDataUrl)
      : null;
  const canvas =
    scope === 'monthly'
      ? renderMonthlyCanvas(year, month, settings, events, bgImg, brandName)
      : renderAnnualOverviewCanvas(year, settings, events, brandName);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
  );
  if (!blob) {
    throw new Error('Failed to generate PNG image.');
  }

  const filename =
    scope === 'monthly'
      ? `Calendar-${header.fileTag}-${settings.pageLayout}.png`
      : `Calendar-12-Month-${settings.calendarMode}-${year}-${settings.pageLayout}.png`;
  downloadBlob(blob, filename);
}

/**
 * Prints the exact rendered calendar layout via a hidden iframe (no window.open popup).
 */
export async function printCalendarSheet(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[],
  brandName?: string
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const orientation = settings.pageLayout;
  const images: string[] = [];
  const bgImg = settings.templateTheme?.active
    ? await loadTemplateImage(settings.templateTheme.imageDataUrl)
    : null;

  if (scope === 'monthly') {
    images.push(renderMonthlyCanvas(year, month, settings, events, bgImg, brandName).toDataURL('image/png'));
  } else {
    images.push(renderAnnualOverviewCanvas(year, settings, events, brandName).toDataURL('image/png'));
    for (let m = 1; m <= 12; m++) {
      images.push(renderMonthlyCanvas(year, m, settings, events, bgImg, brandName).toDataURL('image/png'));
    }
  }

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    throw new Error('Unable to initialize print frame.');
  }

  const imgTags = images
    .map(
      (src) =>
        `<div class="sheet"><img src="${src}" alt="Calendar sheet" /></div>`
    )
    .join('');

  const printTitle = escapeXml(brandName?.trim() || 'Calendar Print');

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${printTitle}</title>
<style>
  @page { size: A4 ${orientation}; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  .sheet { width: 100vw; height: 100vh; page-break-after: always; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .sheet:last-child { page-break-after: auto; }
  img { width: 100%; height: 100%; object-fit: contain; display: block; }
</style>
</head>
<body>${imgTags}</body>
</html>`);
  doc.close();

  await new Promise<void>((resolve) => {
    const imgs = Array.from(doc.querySelectorAll('img'));
    let remaining = imgs.length;
    if (remaining === 0) {
      resolve();
      return;
    }
    const done = () => {
      remaining -= 1;
      if (remaining <= 0) resolve();
    };
    imgs.forEach((img) => {
      if (img.complete) done();
      else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    });
  });

  iframe.contentWindow?.focus();
  iframe.contentWindow?.print();

  setTimeout(() => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }, 4000);
}

