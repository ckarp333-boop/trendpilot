function relativeLuminance(color: string): number {
  const channels = color.slice(1).match(/.{2}/g)?.map((part) => parseInt(part, 16) / 255) ?? [0, 0, 0];
  const linear = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastingText(color: string): string {
  const luminance = relativeLuminance(color);
  const darkTextLuminance = relativeLuminance("#231a14");
  const whiteContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / (darkTextLuminance + 0.05);
  return whiteContrast > darkContrast ? "#ffffff" : "#231a14";
}
