export function getProjectImageSrc(project) {
  if (!project?.hasImage) return null;
  const version = project.updatedAt ? `?v=${encodeURIComponent(project.updatedAt)}` : "";
  return `/api/projects/${project._id}/image${version}`;
}
