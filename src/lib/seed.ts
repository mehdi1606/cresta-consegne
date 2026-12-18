// First accounts, created on the first start. Each one has a temporary password
// (only its bcrypt hash is stored here) that must be changed at the first login.
export const SEED_ACCOUNTS: { name: string; email: string; role: "reception" | "manager"; hash: string }[] = [
  { name: "Meryem", email: "laamerii@outlook.it", role: "reception", hash: "$2b$10$KXOofLcQCQG25hQc3Bf7iOQRPUoasIqnByTQSj4a7RMrkrgZ5Bjk2" },
  { name: "Claudio", email: "claudio.minazzato@gmail.com", role: "reception", hash: "$2b$10$Vqo36hbMXtOMZLPo.n7CU.OK/gQrK7qZ8PlOwcWAE8T1Ehv3mZiW6" },
  { name: "Simone", email: "simone.flaco27@virgilio.it", role: "reception", hash: "$2b$10$gzibhkx7qolJc8dtgTtJEOXhFSnvzRyqxTFMV6Fc8bPWSkgzu8znG" },
  { name: "Waiel", email: "waiel67@outlook.it", role: "reception", hash: "$2b$10$97dqKMihGCc51CAid6CnxOMnrqCzXeg08k2mZqlcCX7trqPDvpjjK" },
  { name: "Manager", email: "info@crestetduc.it", role: "manager", hash: "$2b$10$ltr4xWSsu4Zv9pYJlHJbIu9g9zU8olXPlpW49vM3YNH9Aj4Y17j6y" },
];
