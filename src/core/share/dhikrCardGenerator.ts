export type ShareCardStyleId = 'emerald' | 'limestone' | 'midnight';
export type ShareCardFormat = 'square' | 'story';

export const SHARE_CARD_STYLES: Array<{
  id: ShareCardStyleId;
  nameAr: string;
  bgStart: string;
  bgEnd: string;
  textColor: string;
  accentColor: string;
  mutedColor: string;
}> = [
  {
    id: 'emerald',
    nameAr: 'زمردي أصيل',
    bgStart: '#0F5132',
    bgEnd: '#082E1C',
    textColor: '#F5F9F6',
    accentColor: '#D4B26C',
    mutedColor: '#B5CEBF',
  },
  {
    id: 'limestone',
    nameAr: 'حجري هادئ',
    bgStart: '#F7F8F5',
    bgEnd: '#E8EEEA',
    textColor: '#121D17',
    accentColor: '#0F5132',
    mutedColor: '#4D5E56',
  },
  {
    id: 'midnight',
    nameAr: 'ليلي ذهبي',
    bgStart: '#121B17',
    bgEnd: '#090E0C',
    textColor: '#EDF3EF',
    accentColor: '#D4B26C',
    mutedColor: '#98AAA0',
  },
];

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    if (words.length === 0 || (words.length === 1 && words[0] === '')) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawRubElHizb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  alpha = 0.45
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(2, size * 0.06);
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.restore();
}

export async function renderDhikrCardCanvas(options: {
  text: string;
  reference: string;
  styleId: ShareCardStyleId;
  format: ShareCardFormat;
}): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const width = 1080;
  const height = options.format === 'story' ? 1350 : 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const style =
    SHARE_CARD_STYLES.find((s) => s.id === options.styleId) ?? SHARE_CARD_STYLES[0];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, style.bgStart);
  grad.addColorStop(1, style.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative border frame
  const pad = 64;
  ctx.save();
  ctx.strokeStyle = style.accentColor;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.globalAlpha = 0.16;
  ctx.strokeRect(pad + 14, pad + 14, width - (pad + 14) * 2, height - (pad + 14) * 2);
  ctx.restore();

  // Top emblem
  drawRubElHizb(ctx, width / 2, pad + 95, 42, style.accentColor, 0.72);

  // Calculate adaptive font size for Arabic quote
  const maxTextWidth = width - 220;
  const maxTextHeight = height - 470;
  let fontSize = options.format === 'story' ? 58 : 52;
  let lines: string[] = [];
  let lineHeight = fontSize * 1.95;

  while (fontSize >= 28) {
    ctx.font = `700 ${fontSize}px "Amiri", "Traditional Arabic", Georgia, serif`;
    lines = wrapArabicLines(ctx, options.text, maxTextWidth);
    lineHeight = fontSize * 1.9;
    if (lines.length * lineHeight <= maxTextHeight) break;
    fontSize -= 2;
  }

  // Render centered RTL text
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = style.textColor;
  ctx.font = `700 ${fontSize}px "Amiri", "Traditional Arabic", Georgia, serif`;

  const totalHeight = lines.length * lineHeight;
  let y = height / 2 - totalHeight / 2 + lineHeight / 2 - 16;
  for (const line of lines) {
    ctx.fillText(line, width / 2, y, maxTextWidth);
    y += lineHeight;
  }

  // Reference line
  ctx.fillStyle = style.accentColor;
  ctx.font = `500 28px "IBM Plex Sans Arabic", system-ui, sans-serif`;
  const refY = Math.min(height - pad - 150, y + 36);
  ctx.fillText(options.reference, width / 2, refY, maxTextWidth);

  // Divider line
  ctx.save();
  ctx.strokeStyle = style.accentColor;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 70, height - pad - 102);
  ctx.lineTo(width / 2 + 70, height - pad - 102);
  ctx.stroke();
  ctx.restore();

  // Brand signature footer
  ctx.fillStyle = style.mutedColor;
  ctx.font = `600 26px "Amiri", Georgia, serif`;
  ctx.fillText('أذكاري', width / 2, height - pad - 60);

  return canvas;
}
