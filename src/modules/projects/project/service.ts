// ============================================================
// Module  : Projects -> Project
// File    : src/modules/projects/project/service.ts
//
// Purpose :
// Layanan komunikasi API CRUD untuk entitas Project.
// ============================================================

import {
  createMasterService,
  type MasterListResponse,
} from "../../../services/masterService";
import type { Project, ProjectFormValues } from "./types";

const ENDPOINT = "/project";

const baseService = createMasterService<Project, ProjectFormValues>(ENDPOINT);

export async function fetchProjects(params: {
  page?: number;
  limit?: number;
  keyword?: string;
  filter?: string;
  filter_val?: string;
  sort?: string;
  order?: "asc" | "desc";
}): Promise<MasterListResponse<Project>> {
  return baseService.list(params);
}

export async function createProject(
  payload: ProjectFormValues
): Promise<Project> {
  return baseService.create(payload);
}

export async function updateProject(
  id: number | string,
  payload: ProjectFormValues
): Promise<Project> {
  return baseService.update(id, payload);
}

export async function deleteProject(id: number | string): Promise<void> {
  return baseService.remove(id);
}
