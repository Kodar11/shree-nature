/** "Pune, Maharashtra 411001" or "Baramati, Pune district, Maharashtra 413102" (district shown only when it adds information). */
export function cityLine(a: { city: string; district?: string | null; state: string; pinCode: string }): string {
  const district = a.district?.trim();
  const showDistrict = district && !a.city.toLowerCase().includes(district.replace(/\s*\(.*\)$/, "").toLowerCase());
  return `${a.city}${showDistrict ? `, ${district} district` : ""}, ${a.state} ${a.pinCode}`;
}
