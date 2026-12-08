import { db } from "@/lib/db";

// 바이어 데이터 읽기 — 서버에서만 쓴다. 5일차부터 JSON 대신 Supabase DB에서 읽는다(두 함수의 속만 바뀜).
export type Grade = "S" | "A" | "B" | "C";

export type Buyer = {
  id: string;
  name: string;
  countryCode: string;
  countryKo: string;
  region: string;
  industry: string;
  paymentMethod: string;
  termsDays: number;
  openArUsd: number;
  overdueUsd: number;
  pctAr31p: number | null; // 0–1
  oldestOpenDays: number;
  avgDaysLate12m: number | null;
  pd30d: number; // 0–1
  grade: Grade;
  signals: string[];
};

// Prisma가 돌려주는 Buyer도 같은 16칸 — grade만 string이라 Buyer 형으로 맞춘다.
export async function getBuyers(): Promise<Buyer[]> {
  return (await db().buyer.findMany({ orderBy: { id: "asc" } })) as Buyer[];
}

export async function getBuyer(id: string): Promise<Buyer | null> {
  return (await db().buyer.findUnique({ where: { id: id.trim().toUpperCase() } })) as Buyer | null;
}
