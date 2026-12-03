// Enlem/boylamı harita birimine çevirir. Formüller scripts/build-map-data.mts'in kullandığı
// d3 yansıtmalarıyla aynıdır; s, tx, ty değerleri veri dosyasından gelir.
export type Projection = (p: { s: number; tx: number; ty: number }, longitude: number, latitude: number) => [number, number];

const RAD = Math.PI / 180;

export const mercator: Projection = ({ s, tx, ty }, longitude, latitude) => [
  tx + s * longitude * RAD,
  ty - s * Math.log(Math.tan(Math.PI / 4 + (latitude * RAD) / 2)),
];

export const equalEarth: Projection = ({ s, tx, ty }, longitude, latitude) => {
  const [a1, a2, a3, a4, m] = [1.340264, -0.081106, 0.000893, 0.003796, Math.sqrt(3) / 2];
  const l = Math.asin(m * Math.sin(latitude * RAD));
  const l2 = l * l;
  const l6 = l2 * l2 * l2;
  const x = (longitude * RAD * Math.cos(l)) / (m * (a1 + 3 * a2 * l2 + l6 * (7 * a3 + 9 * a4 * l2)));
  const y = l * (a1 + a2 * l2 + l6 * (a3 + a4 * l2));
  return [tx + s * x, ty - s * y];
};
