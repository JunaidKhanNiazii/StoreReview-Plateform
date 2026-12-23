import { ApiError } from '../../utils/ApiError.js';
import { DEFAULT_SETTINGS, getAll, getSection, updateSection } from '../settings.service.js';
import { logAudit } from '../audit.service.js';

export const listAll = () => getAll();

export async function get(section) {
  if (!DEFAULT_SETTINGS[section]) throw ApiError.notFound('Unknown settings section', 'SECTION_NOT_FOUND');
  return getSection(section);
}

export async function update(admin, section, values, req) {
  if (!DEFAULT_SETTINGS[section]) throw ApiError.notFound('Unknown settings section', 'SECTION_NOT_FOUND');
  const before = await getSection(section);
  const after = await updateSection(section, values, admin._id);
  await logAudit({ req, action: `Updated ${section} settings`, actionType: 'update', entityType: 'settings',
    entityId: section, entityLabel: section, before, after });
  return after;
}