-- Optional district for the delivery address (filled from the PIN code or typed).
ALTER TABLE "Order" ADD COLUMN "district" TEXT;
