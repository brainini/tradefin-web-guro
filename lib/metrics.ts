import type { Buyer, Grade } from "@/lib/buyers";

// 계산만 하는 순수 함수 — 화면 글자는 만들지 않는다. 등급은 grade 칸 그대로(pd30d로 다시 매기지 않는다).
export const GRADES: Grade[] = ["S", "A", "B", "C"];

export function isGrade(v: unknown): v is Grade {
  return typeof v === "string" && (GRADES as string[]).includes(v);
}

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

export type Kpis = {
  cCount: number;
  cArUsd: number;
  cShare: number | null; // C등급 채권 ÷ 전체 채권
  totalArUsd: number;
  total: number;
  overdueUsd: number;
  overdueCount: number;
};

export function kpis(buyers: Buyer[]): Kpis {
  const c = buyers.filter((b) => b.grade === "C");
  const totalArUsd = sum(buyers.map((b) => b.openArUsd));
  const cArUsd = sum(c.map((b) => b.openArUsd));
  return {
    cCount: c.length,
    cArUsd,
    cShare: totalArUsd > 0 ? cArUsd / totalArUsd : null,
    totalArUsd,
    total: buyers.length,
    overdueUsd: sum(buyers.map((b) => b.overdueUsd)),
    overdueCount: buyers.filter((b) => b.overdueUsd > 0).length,
  };
}

export function gradeCounts(buyers: Buyer[]): { grade: Grade; count: number }[] {
  return GRADES.map((grade) => ({ grade, count: buyers.filter((b) => b.grade === grade).length }));
}

// pd30d 큰 순, 같으면 id 순
function byRisk(a: Buyer, b: Buyer): number {
  if (b.pd30d !== a.pd30d) return b.pd30d - a.pd30d;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

export function topRisk(buyers: Buyer[], n = 10): Buyer[] {
  return [...buyers].sort(byRisk).slice(0, n);
}

export type RegionRow = {
  region: string;
  count: number;
  arUsd: number;
  cArUsd: number;
  cShare: number | null; // 그 지역 C등급 합 ÷ 그 지역 합
};

export function byRegion(buyers: Buyer[]): RegionRow[] {
  const map = new Map<string, RegionRow>();
  for (const b of buyers) {
    const row = map.get(b.region) ?? { region: b.region, count: 0, arUsd: 0, cArUsd: 0, cShare: null };
    row.count += 1;
    row.arUsd += b.openArUsd;
    if (b.grade === "C") row.cArUsd += b.openArUsd;
    map.set(b.region, row);
  }
  return [...map.values()]
    .map((r) => ({ ...r, cShare: r.arUsd > 0 ? r.cArUsd / r.arUsd : null }))
    .sort((a, b) => b.arUsd - a.arUsd);
}

export function filterByGrade(buyers: Buyer[], grade: unknown): Buyer[] {
  const list = isGrade(grade) ? buyers.filter((b) => b.grade === grade) : buyers;
  return [...list].sort(byRisk);
}
