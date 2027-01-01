import { supabase } from './supabase';

const DATA_KEYS = ['data', 'save_data', 'game_data', 'state', 'save'];

function getSavedData(row) {
  if (!row) return null;
  for (const key of DATA_KEYS) {
    if (Object.prototype.hasOwnProperty.call(row, key)) return row[key];
  }
  return null;
}

export async function loadLifequestSave(userId) {
  for (const ownerColumn of ['user_id', 'id']) {
    const { data, error } = await supabase
      .from('lifequest_saves')
      .select('*')
      .eq(ownerColumn, userId)
      .maybeSingle();

    if (!error) return { row: data, data: getSavedData(data) };
  }

  return { row: null, data: null };
}

export async function saveLifequestSave(userId, saveData, existingRow) {
  if (existingRow) {
    const dataKey = DATA_KEYS.find((key) =>
      Object.prototype.hasOwnProperty.call(existingRow, key)
    ) || 'data';
    const ownerColumn = Object.prototype.hasOwnProperty.call(existingRow, 'user_id')
      ? 'user_id'
      : 'id';
    const ownerValue = existingRow[ownerColumn] || userId;
    const { error } = await supabase
      .from('lifequest_saves')
      .update({ [dataKey]: saveData })
      .eq(ownerColumn, ownerValue);
    if (!error) return { ok: true };

    return { ok: false, error };
  }

  const candidates = [
    { user_id: userId, data: saveData },
    { user_id: userId, save_data: saveData },
    { user_id: userId, game_data: saveData },
    { user_id: userId, state: saveData },
    { id: userId, data: saveData },
    { id: userId, save_data: saveData },
  ];

  let lastError = null;
  for (const payload of candidates) {
    const { error } = await supabase
      .from('lifequest_saves')
      .insert(payload);
    if (!error) return { ok: true };
    lastError = error;
  }

  return { ok: false, error: lastError };
}
