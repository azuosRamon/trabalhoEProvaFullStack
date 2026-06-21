/*
  Warnings:

  - Added the required column `atualizadoEm` to the `Jogo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `plataforma` to the `Jogo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `preco` to the `Jogo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Jogo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Jogo" ADD COLUMN     "atualizadoEm" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "plataforma" TEXT NOT NULL,
ADD COLUMN     "preco" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'user';

-- AddForeignKey
ALTER TABLE "Jogo" ADD CONSTRAINT "Jogo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
