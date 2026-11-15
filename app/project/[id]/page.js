"use client";

import ProjectDetails from "../../../src/components/ProjectDetails";
import { useParams } from "next/navigation";

export default function ProjectPage() {
  const { id } = useParams();
  return <ProjectDetails key={id} id={id} />;
}
