import type { Metadata } from "next";
import { MyWorkWorkspace } from "@/components/my-work/my-work-workspace";

export const metadata: Metadata = {
  title: "My Work — PPS",
};

export default function MyWorkPage() {
  return <MyWorkWorkspace />;
}
