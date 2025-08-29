import { timestamp,text,uuid, pgTable, varchar } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password:text().notNull(),
  salt:text().notNull(),
});


export const userSessions=pgTable('user_session',{
    id: uuid().primaryKey().defaultRandom(),
    userId:uuid()
    .references(()=> usersTable.id)
    .notNull(),
    createdAt:timestamp().defaultNow().notNull(),
});