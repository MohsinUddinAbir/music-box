const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const alice = await prisma.user.upsert({
    where: { wallet: '8kguQz3NiZz29Yr3rFiUhNUT4d2tpQLAfHXpChyGaMCp' },
    update: {},
    create: {
      name: 'Alice',
      wallet: '8kguQz3NiZz29Yr3rFiUhNUT4d2tpQLAfHXpChyGaMCp',
    },
  })

  const bob = await prisma.user.upsert({
    where: { wallet: '8kguQz3NiZz29Yr3rFiUhNUT4d2tpQLAfHXpChyGaMCd' },
    update: {},
    create: {
      name: 'Bob',
      wallet: '8kguQz3NiZz29Yr3rFiUhNUT4d2tpQLAfHXpChyGaMCd',
    },
  })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async e => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
