import { prisma } from "../lib/prisma.js";

export async function getRecentErrors() {
  const errors = await prisma.incidentError.findMany({
    orderBy: {
      timestamp: "desc"
    },
    take: 20
  });

  return errors;
}
