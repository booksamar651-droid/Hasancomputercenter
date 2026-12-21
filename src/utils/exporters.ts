import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import { CalendarEvent, CalendarSettings, EnrichedDay } from '../types/calendar';
import {
  buildActiveMonthDaysOnly,
  buildActiveMonthGrid,
  formatNum,
  getActiveMonthHeader,
  getActiveMonthList,
  getEffectiveLang,
  getEventTitle,
  getOrderedWeekdays,
  getPrimaryDayNumber,
  getWeekdayLabel,
  resolveEffectiveSideAlignment,
} from './calendarEngine';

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

function getExcelFontName(settings: CalendarSettings): string {
  const lang = getEffectiveLang(settings);
  if (lang === 'bn') return 'Nirmala UI';
  if (lang === 'ar') return 'Arial';
  return 'Calibri';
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
  const header = getActiveMonthHeader(year, month, settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const grid = buildActiveMonthGrid(year, month, settings, events);
  const numWeeks = grid.length / 7;
  const isAll = settings.calendarMode === 'all';
  const totalCols = isWeekdaySide ? numWeeks + 1 : 7;

  if (isWeekdaySide) {
    const wdColIdx = isRight ? totalCols : 1;
    for (let c = 1; c <= totalCols; c++) {
      ws.getColumn(c).width = c === wdColIdx ? 15 : isPortrait ? 19 : 25;
    }
  } else {
    for (let c = 1; c <= 7; c++) {
      ws.getColumn(c).width = isPortrait ? 18 : 23;
    }
  }

  // Row 1: Title Banner
  ws.mergeCells(1, 1, 1, totalCols);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = header.title;
  titleCell.font = { name: fontName, size: 22, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  ws.getRow(1).height = 38;

  // Row 2: Subtitle Banner
  ws.mergeCells(2, 1, 2, totalCols);
  const subCell = ws.getCell(2, 1);
  subCell.value = header.subtitle;
  subCell.font = { name: fontName, size: 11, bold: true, color: { argb: 'FFA7F3D0' } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
  ws.getRow(2).height = 24;

  ws.getRow(3).height = 8;

  const gridRows = isWeekdaySide ? 7 : numWeeks;
  const gridFirstRow = isWeekdaySide ? 4 : 5;

  if (!isWeekdaySide) {
    // Row 4: Top Weekday Headers
    const wdRow = ws.getRow(4);
    wdRow.height = 26;
    weekdays.forEach((wd, idx) => {
      const cell = wdRow.getCell(idx + 1);
      const isWknd = isWeekdayWeekend(wd.index, settings);
      cell.value = getWeekdayLabel(wd.index, settings, false);
      cell.font = {
        name: fontName,
        size: 11,
        bold: true,
        color: { argb: isWknd ? 'FFDC2626' : 'FF334155' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isWknd ? 'FFFEF2F2' : 'FFF1F5F9' },
      };
      cell.border = HEADER_BORDER;
    });
  } else {
    // Side Weekday Column (Left or Right)
    const wdColIdx = isRight ? totalCols : 1;
    weekdays.forEach((wd, wdRowIdx) => {
      const excelRow = ws.getRow(gridFirstRow + wdRowIdx);
      excelRow.height = isPortrait ? 60 : 54;
      const cell = excelRow.getCell(wdColIdx);
      const isWknd = isWeekdayWeekend(wd.index, settings);
      cell.value = getWeekdayLabel(wd.index, settings, false);
      cell.font = {
        name: fontName,
        size: 11,
        bold: true,
        color: { argb: isWknd ? 'FFDC2626' : 'FF334155' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isWknd ? 'FFFEF2F2' : 'FFF1F5F9' },
      };
      cell.border = HEADER_BORDER;
    });
  }

  // Day Cells
  for (let r = 0; r < gridRows; r++) {
    const excelRow = ws.getRow(gridFirstRow + r);
    if (!isWeekdaySide) {
      excelRow.height = numWeeks === 6 ? 66 : 76;
    }

    const colCount = isWeekdaySide ? numWeeks : 7;
    for (let c = 0; c < colCount; c++) {
      const day: EnrichedDay = isWeekdaySide ? grid[c * 7 + r] : grid[r * 7 + c];
      const excelCol = isWeekdaySide ? (isRight ? c + 1 : c + 2) : c + 1;
      const cell = excelRow.getCell(excelCol);

      const bgArgb = !day.isCurrentMonth
        ? 'FFF8FAFC'
        : day.hasPublicHoliday
          ? 'FFFEF2F2'
          : day.isWeekend
            ? 'FFFFFBEB'
            : 'FFFFFFFF';

      const primaryColor = !day.isCurrentMonth
        ? 'FF94A3B8'
        : day.hasPublicHoliday || day.isWeekend
          ? 'FFDC2626'
          : 'FF0F172A';

      const primaryDay = formatNum(getPrimaryDayNumber(day, settings), lang);

      const richText: ExcelJS.RichText[] = [
        {
          text: primaryDay,
          font: {
            name: fontName,
            size: isAll ? 15 : 18,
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
              size: 9.5,
              bold: day.bengali.day === 1,
              color: { argb: bnColor },
            },
          },
          {
            text: `\n${hjText}`,
            font: {
              name: fontName,
              size: 9,
              bold: day.hijri.day === 1,
              color: { argb: hjColor },
            },
          }
        );
      }

      if (day.isCurrentMonth && day.events.length > 0) {
        const firstTitle = getEventTitle(day.events[0], settings);
        const extra = day.events.length > 1 ? ` (+${day.events.length - 1})` : '';
        richText.push({
          text: `\n${firstTitle}${extra}`,
          font: {
            name: fontName,
            size: 8.5,
            bold: true,
            color: { argb: day.hasPublicHoliday ? 'FFB91C1C' : 'FF0F766E' },
          },
        });
      }

      cell.value = { richText };
      cell.alignment = {
        vertical: 'top',
        horizontal: effectiveSide,
        wrapText: true,
      };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
      cell.border = THIN_BORDER;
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
        dayLabel: `${formatNum(getPrimaryDayNumber(d, settings), lang)} ${header.monthOnly}`,
        title: getEventTitle(ev, settings),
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
      cell.value = `${ev.dayLabel}  —  ${ev.title}`;
      cell.font = {
        name: fontName,
        size: 9.5,
        bold: ev.holiday,
        color: { argb: ev.holiday ? 'FFDC2626' : 'FF334155' },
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
  events: CalendarEvent[]
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Panjika & Hijri Calendar';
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
  events: CalendarEvent[]
): string {
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';
  const isWeekdaySide = settings.weekdayPosition === 'side';

  const W = isPortrait ? 920 : 1280;
  const H = isPortrait ? 1280 : 920;
  const padX = isPortrait ? 40 : 48;
  const gridTop = 168;
  const headerRowH = 42;
  const grid = buildActiveMonthGrid(year, month, settings, events);
  const numWeeks = grid.length / 7;
  const gridH = isPortrait ? 860 : 568;
  const headerColW = isPortrait ? 102 : 128;
  const cellW = isWeekdaySide ? (W - padX * 2 - headerColW) / numWeeks : (W - padX * 2) / 7;
  const cellH = isWeekdaySide ? gridH / 7 : (gridH - headerRowH) / numWeeks;

  const lang = getEffectiveLang(settings);
  const isAll = settings.calendarMode === 'all';
  const header = getActiveMonthHeader(year, month, settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const monthEvents = grid.filter((d) => d.isCurrentMonth && d.events.length > 0);

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>
    .txt { font-family: 'Plus Jakarta Sans', 'Noto Sans Bengali', 'Noto Sans Arabic', system-ui, sans-serif; }
  </style>
  <rect width="${W}" height="${H}" fill="#FFFFFF" />
  <rect x="0" y="0" width="${W}" height="128" fill="#0F172A" />
  <rect x="0" y="128" width="${W}" height="5" fill="#047857" />
  <text x="${padX}" y="58" fill="#FFFFFF" font-size="36" font-weight="700" class="txt">${escapeXml(header.title)}</text>
  <text x="${padX}" y="96" fill="#A7F3D0" font-size="16" font-weight="500" class="txt">${escapeXml(header.subtitle)}</text>
  <text x="${W - padX}" y="58" text-anchor="end" fill="#94A3B8" font-size="13" font-weight="600" class="txt">${escapeXml(
    getModeBadgeText(settings)
  )}</text>
`;

  if (isWeekdaySide) {
    const wdX = isRight ? W - padX - headerColW : padX;
    weekdays.forEach((wd, r) => {
      const y = gridTop + r * cellH;
      const isWknd = isWeekdayWeekend(wd.index, settings);
      svg += `  <rect x="${wdX}" y="${y}" width="${headerColW}" height="${cellH}" fill="${
        isWknd ? '#FEF2F2' : '#F1F5F9'
      }" stroke="#CBD5E1" stroke-width="1" />
  <text x="${wdX + headerColW / 2}" y="${y + cellH / 2 + 5}" text-anchor="middle" fill="${
        isWknd ? '#DC2626' : '#334155'
      }" font-size="13" font-weight="700" class="txt">${escapeXml(
        getWeekdayLabel(wd.index, settings, false)
      )}</text>\n`;
    });
  } else {
    weekdays.forEach((wd, i) => {
      const x = padX + i * cellW;
      const isWknd = isWeekdayWeekend(wd.index, settings);
      svg += `  <rect x="${x}" y="${gridTop}" width="${cellW}" height="${headerRowH}" fill="${
        isWknd ? '#FEF2F2' : '#F1F5F9'
      }" stroke="#CBD5E1" stroke-width="1" />
  <text x="${x + cellW / 2}" y="${gridTop + 26}" text-anchor="middle" fill="${
        isWknd ? '#DC2626' : '#334155'
      }" font-size="13" font-weight="700" class="txt">${escapeXml(
        getWeekdayLabel(wd.index, settings, false)
      )}</text>\n`;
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
    const y = isWeekdaySide ? gridTop + wdIdx * cellH : gridTop + headerRowH + weekIdx * cellH;
    const bg = !day.isCurrentMonth
      ? '#F8FAFC'
      : day.hasPublicHoliday
        ? '#FEF2F2'
        : day.isWeekend
          ? '#FFFBEB'
          : '#FFFFFF';
    const primaryColor = !day.isCurrentMonth
      ? '#CBD5E1'
      : day.hasPublicHoliday || day.isWeekend
        ? '#DC2626'
        : '#0F172A';
    const primaryNum = formatNum(getPrimaryDayNumber(day, settings), lang);

    svg += `  <rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${bg}" stroke="#CBD5E1" stroke-width="1" />\n`;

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

    const primaryX = isRight ? x + cellW - 10 : x + 10;
    const primaryAnchor = isRight ? 'end' : 'start';
    const secondaryX = isRight ? x + 10 : x + cellW - 10;
    const secondaryAnchor = isRight ? 'start' : 'end';

    svg += `  <text x="${primaryX}" y="${y + (isAll ? 26 : 28)}" text-anchor="${primaryAnchor}" fill="${primaryColor}" font-size="${
      isAll ? 20 : 22
    }" font-weight="700" class="txt">${escapeXml(primaryNum)}</text>\n`;

    if (isAll) {
      svg += `  <text x="${secondaryX}" y="${y + 18}" text-anchor="${secondaryAnchor}" fill="${bnColor}" font-size="10" font-weight="600" class="txt">${escapeXml(bnLabel)}</text>\n`;
      svg += `  <text x="${secondaryX}" y="${y + 32}" text-anchor="${secondaryAnchor}" fill="${hjColor}" font-size="9.5" font-weight="500" class="txt">${escapeXml(hjLabel)}</text>\n`;
    }

    if (day.events.length > 0 && day.isCurrentMonth) {
      const firstEv = getEventTitle(day.events[0], settings);
      const maxLen = isPortrait ? 14 : 20;
      const truncated = firstEv.length > maxLen ? firstEv.slice(0, maxLen - 1) + '…' : firstEv;
      svg += `  <text x="${primaryX}" y="${y + cellH - 12}" text-anchor="${primaryAnchor}" fill="${
        day.hasPublicHoliday ? '#B91C1C' : '#0F766E'
      }" font-size="10.5" font-weight="600" class="txt">${escapeXml(
        truncated
      )}${day.events.length > 1 ? ` +${day.events.length - 1}` : ''}</text>\n`;
    }
  });

  const footerY = gridTop + gridH + 26;
  svg += `  <line x1="${padX}" y1="${footerY}" x2="${W - padX}" y2="${footerY}" stroke="#CBD5E1" stroke-width="1" />\n`;
  svg += `  <text x="${padX}" y="${footerY + 26}" fill="#0F172A" font-size="13" font-weight="700" class="txt">${escapeXml(
    getFooterHeading(settings)
  )}</text>\n`;

  if (monthEvents.length === 0) {
    svg += `  <text x="${padX}" y="${footerY + 52}" fill="#64748B" font-size="12" class="txt">${escapeXml(
      getNoEventsText(settings)
    )}</text>\n`;
  } else {
    const flatEvents = monthEvents.flatMap((d) =>
      d.events.map((e) => ({
        date: `${formatNum(getPrimaryDayNumber(d, settings), lang)} ${header.monthOnly}`,
        title: getEventTitle(e, settings),
        holiday: e.isPublicHoliday,
      }))
    );
    flatEvents.slice(0, 8).forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ex = padX + col * ((W - padX * 2) / 2);
      const ey = footerY + 52 + row * 22;
      svg += `  <text x="${ex}" y="${ey}" fill="${item.holiday ? '#DC2626' : '#334155'}" font-size="12" font-weight="${
        item.holiday ? '600' : '400'
      }" class="txt">${escapeXml(item.date)} — ${escapeXml(item.title)}</text>\n`;
    });
  }

  svg += `</svg>`;
  return svg;
}

export function buildAnnualSvgMarkup(
  year: number,
  settings: CalendarSettings,
  events: CalendarEvent[]
): string {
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
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const topHeader = getActiveMonthHeader(year, 1, settings);

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>
    .txt { font-family: 'Plus Jakarta Sans', 'Noto Sans Bengali', 'Noto Sans Arabic', system-ui, sans-serif; }
  </style>
  <rect width="${W}" height="${H}" fill="#FFFFFF" />
  <rect x="0" y="0" width="${W}" height="${topH}" fill="#0F172A" />
  <rect x="0" y="${topH}" width="${W}" height="6" fill="#047857" />
  <text x="${padX}" y="60" fill="#FFFFFF" font-size="38" font-weight="700" class="txt">${escapeXml(
    topHeader.annualTitle
  )}</text>
  <text x="${padX}" y="98" fill="#A7F3D0" font-size="16" class="txt">${escapeXml(
    topHeader.annualSubtitle
  )}</text>
  <text x="${W - padX}" y="66" text-anchor="end" fill="#94A3B8" font-size="14" font-weight="600" class="txt">${escapeXml(
    getModeBadgeText(settings)
  )}</text>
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

    svg += `  <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2" />\n`;
    svg += `  <rect x="${x}" y="${y}" width="${cardW}" height="40" rx="8" fill="#0F172A" />\n`;
    svg += `  <rect x="${x}" y="${y + 32}" width="${cardW}" height="8" fill="#0F172A" />\n`;
    svg += `  <text x="${x + innerPad}" y="${y + 26}" fill="#FFFFFF" font-size="17" font-weight="700" class="txt">${escapeXml(
      mHeader.monthOnly
    )}</text>\n`;
    svg += `  <text x="${x + cardW - innerPad}" y="${y + 26}" text-anchor="end" fill="#A7F3D0" font-size="11" font-weight="500" class="txt">${escapeXml(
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

      if (day.hasPublicHoliday) {
        svg += `  <rect x="${cx + 2}" y="${cy + 2}" width="${cellW - 4}" height="${cellH - 4}" rx="4" fill="#FEF2F2" stroke="#FECACA" stroke-width="0.8" />\n`;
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

  svg += `</svg>`;
  return svg;
}

export function exportCalendarToSvg(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[]
): void {
  const header = getActiveMonthHeader(year, month, settings);
  const markup =
    scope === 'monthly'
      ? buildMonthlySvgMarkup(year, month, settings, events)
      : buildAnnualSvgMarkup(year, settings, events);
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
  events: CalendarEvent[]
): HTMLCanvasElement {
  const isPortrait = settings.pageLayout === 'portrait';
  const effectiveSide = resolveEffectiveSideAlignment(settings);
  const isRight = effectiveSide === 'right';

  const W = isPortrait ? 1684 : 2380;
  const H = isPortrait ? 2380 : 1684;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const padX = isPortrait ? 64 : 88;
  const headerH = isPortrait ? 210 : 216;
  const gridTop = isPortrait ? 268 : 272;
  const weekdayH = 68;
  const gridH = isPortrait ? 1690 : 1044;

  const isWeekdaySide = settings.weekdayPosition === 'side';
  const lang = getEffectiveLang(settings);
  const isAll = settings.calendarMode === 'all';
  const header = getActiveMonthHeader(year, month, settings);
  const weekdays = getOrderedWeekdays(settings.weekStartsOn);
  const grid = buildActiveMonthGrid(year, month, settings, events);
  const numWeeks = grid.length / 7;
  const headerColW = isPortrait ? 188 : 228;
  const cellW = isWeekdaySide ? (W - padX * 2 - headerColW) / numWeeks : (W - padX * 2) / 7;
  const cellH = isWeekdaySide ? gridH / 7 : (gridH - weekdayH) / numWeeks;
  const fontStack = '"Plus Jakarta Sans", "Noto Sans Bengali", "Noto Sans Arabic", sans-serif';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = '#047857';
  ctx.fillRect(0, headerH, W, 10);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 64px ${fontStack}`;
  ctx.fillText(header.title, padX, 104);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `500 28px ${fontStack}`;
  ctx.fillText(header.subtitle, padX, 160);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText(getModeBadgeText(settings), W - padX, 104);
  ctx.textAlign = 'left';

  if (isWeekdaySide) {
    const wdX = isRight ? W - padX - headerColW : padX;
    weekdays.forEach((wd, r) => {
      const y = gridTop + r * cellH;
      const isWknd = isWeekdayWeekend(wd.index, settings);

      ctx.fillStyle = isWknd ? '#FEF2F2' : '#F1F5F9';
      ctx.fillRect(wdX, y, headerColW, cellH);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(wdX, y, headerColW, cellH);

      ctx.fillStyle = isWknd ? '#DC2626' : '#334155';
      ctx.font = `700 ${isPortrait ? 22 : 24}px ${fontStack}`;
      ctx.textAlign = 'center';
      ctx.fillText(getWeekdayLabel(wd.index, settings, false), wdX + headerColW / 2, y + cellH / 2 + 8);
    });
  } else {
    weekdays.forEach((wd, i) => {
      const x = padX + i * cellW;
      const isWknd = isWeekdayWeekend(wd.index, settings);

      ctx.fillStyle = isWknd ? '#FEF2F2' : '#F1F5F9';
      ctx.fillRect(x, gridTop, cellW, weekdayH);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, gridTop, cellW, weekdayH);

      ctx.fillStyle = isWknd ? '#DC2626' : '#334155';
      ctx.font = `700 24px ${fontStack}`;
      ctx.textAlign = 'center';
      ctx.fillText(getWeekdayLabel(wd.index, settings, false), x + cellW / 2, gridTop + 44);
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

    ctx.fillStyle = !day.isCurrentMonth
      ? '#F8FAFC'
      : day.hasPublicHoliday
        ? '#FEF2F2'
        : day.isWeekend
          ? '#FFFBEB'
          : '#FFFFFF';
    ctx.fillRect(x, y, cellW, cellH);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x, y, cellW, cellH);

    const primaryColor = !day.isCurrentMonth
      ? '#CBD5E1'
      : day.hasPublicHoliday || day.isWeekend
        ? '#DC2626'
        : '#0F172A';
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
    ctx.font = `700 ${isAll ? 40 : 44}px ${fontStack}`;
    ctx.fillText(primaryNum, primaryX, y + (isAll ? 52 : 54));

    if (isAll) {
      ctx.textAlign = isRight ? 'left' : 'right';
      ctx.fillStyle = !day.isCurrentMonth ? '#CBD5E1' : '#047857';
      ctx.font = `600 ${isPortrait ? 16 : 19}px ${fontStack}`;
      ctx.fillText(bnStr, secondaryX, y + 32);

      ctx.fillStyle = !day.isCurrentMonth ? '#CBD5E1' : '#B45309';
      ctx.font = `500 ${isPortrait ? 15 : 18}px ${fontStack}`;
      ctx.fillText(hjStr, secondaryX, y + 60);
    }

    if (day.isCurrentMonth && day.events.length > 0) {
      ctx.textAlign = isRight ? 'right' : 'left';
      ctx.fillStyle = day.hasPublicHoliday ? '#B91C1C' : '#0F766E';
      ctx.font = `600 ${isPortrait ? 17 : 19}px ${fontStack}`;
      const label = getEventTitle(day.events[0], settings);
      const maxLen = isPortrait ? 14 : 21;
      const trimmed = label.length > maxLen ? label.slice(0, maxLen - 1) + '…' : label;
      const suffix = day.events.length > 1 ? ` +${day.events.length - 1}` : '';
      ctx.fillText(`${trimmed}${suffix}`, primaryX, y + cellH - 22);
    }
  });

  const footerY = gridTop + gridH + 44;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footerY);
  ctx.lineTo(W - padX, footerY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 24px ${fontStack}`;
  ctx.fillText(getFooterHeading(settings), padX, footerY + 42);

  const monthEvents = grid
    .filter((d) => d.isCurrentMonth && d.events.length > 0)
    .flatMap((d) =>
      d.events.map((e) => ({
        date: `${formatNum(getPrimaryDayNumber(d, settings), lang)} ${header.monthOnly}`,
        title: getEventTitle(e, settings),
        holiday: e.isPublicHoliday,
      }))
    );

  if (monthEvents.length === 0) {
    ctx.fillStyle = '#64748B';
    ctx.font = `400 22px ${fontStack}`;
    ctx.fillText(getNoEventsText(settings), padX, footerY + 84);
  } else {
    monthEvents.slice(0, 8).forEach((ev, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ex = padX + col * ((W - padX * 2) / 2);
      const ey = footerY + 84 + row * 40;
      ctx.fillStyle = ev.holiday ? '#DC2626' : '#334155';
      ctx.font = `${ev.holiday ? '600' : '400'} 22px ${fontStack}`;
      ctx.fillText(`${ev.date} — ${ev.title}`, ex, ey);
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
  events: CalendarEvent[]
): HTMLCanvasElement {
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
  const fontStack = '"Plus Jakarta Sans", "Noto Sans Bengali", "Noto Sans Arabic", sans-serif';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = '#047857';
  ctx.fillRect(0, headerH, W, 8);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 46px ${fontStack}`;
  ctx.fillText(topHeader.annualTitle, padX, 78);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `500 22px ${fontStack}`;
  ctx.fillText(topHeader.annualSubtitle, padX, 124);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 18px ${fontStack}`;
  ctx.fillText(getModeBadgeText(settings), W - padX, 82);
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

      if (day.hasPublicHoliday) {
        ctx.fillStyle = '#FEF2F2';
        ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
      } else if (day.isWeekend) {
        ctx.fillStyle = '#FFFBEB';
        ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
      }

      ctx.fillStyle = day.hasPublicHoliday || day.isWeekend ? '#DC2626' : '#0F172A';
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

  return canvas;
}

export async function exportCalendarToPdf(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[]
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const header = getActiveMonthHeader(year, month, settings);
  const orientation = settings.pageLayout;
  const isPortrait = orientation === 'portrait';
  const pdfW = isPortrait ? 210 : 297;
  const pdfH = isPortrait ? 297 : 210;

  if (scope === 'monthly') {
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
    const canvas = renderMonthlyCanvas(year, month, settings, events);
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
  const overviewCanvas = renderAnnualOverviewCanvas(year, settings, events);
  pdf.addImage(overviewCanvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);

  for (let m = 1; m <= 12; m++) {
    pdf.addPage('a4', orientation);
    const canvas = renderMonthlyCanvas(year, m, settings, events);
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);
  }

  pdf.save(`Calendar-12-Month-${settings.calendarMode}-${year}-${orientation}.pdf`);
}

export async function exportCalendarToPng(
  year: number,
  month: number,
  scope: ExportScope,
  settings: CalendarSettings,
  events: CalendarEvent[]
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const header = getActiveMonthHeader(year, month, settings);
  const canvas =
    scope === 'monthly'
      ? renderMonthlyCanvas(year, month, settings, events)
      : renderAnnualOverviewCanvas(year, settings, events);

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
  events: CalendarEvent[]
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const orientation = settings.pageLayout;
  const images: string[] = [];

  if (scope === 'monthly') {
    images.push(renderMonthlyCanvas(year, month, settings, events).toDataURL('image/png'));
  } else {
    images.push(renderAnnualOverviewCanvas(year, settings, events).toDataURL('image/png'));
    for (let m = 1; m <= 12; m++) {
      images.push(renderMonthlyCanvas(year, m, settings, events).toDataURL('image/png'));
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

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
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

