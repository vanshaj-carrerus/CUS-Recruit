import { upsertPlatformAdmin } from "../src/lib/auth";

const email = process.env.PLATFORM_ADMIN_EMAIL ?? "vanshajsharma1013@gmail.com";
const password = process.env.PLATFORM_ADMIN_PASSWORD ?? "vanshajsharma1013";
const name = process.env.PLATFORM_ADMIN_NAME ?? "Vanshaj Sharma";

async function main() {
  const user = await upsertPlatformAdmin(email, password, name);
  console.log(`Platform admin ready: ${user.email} (${user.role})`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
