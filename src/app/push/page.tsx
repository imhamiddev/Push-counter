import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import PushClient from "./push-client";

export const metadata: Metadata = { title: "Count Push-ups" };

export default async function Page() {
  if (!(await getUser())) redirect("/login");
  return <PushClient />;
}
