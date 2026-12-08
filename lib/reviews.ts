import { db } from "@/lib/db";

// 확인 기록 읽기 — 서버에서만 쓴다(서버 컴포넌트 · 서버 액션). 최신이 위.
const NEWEST = [{ createdAt: "desc" as const }, { id: "desc" as const }];

export async function getReviews(buyerId: string, take = 20) {
  return db().review.findMany({ where: { buyerId }, orderBy: NEWEST, take });
}

export async function getRecentReviews(take = 5) {
  return db().review.findMany({
    orderBy: NEWEST,
    take,
    include: { buyer: { select: { name: true } } },
  });
}
