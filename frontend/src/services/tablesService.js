// Restaurant Dining Tables Storage & Sync Service

const getStorageKey = () => {
  const tid = typeof window !== 'undefined' ? (localStorage.getItem('hms_active_tenant_id') || 'default') : 'default';
  return `hms_dining_tables_${tid}`;
};
const EVENT_NAME = 'hms_tables_updated';

export const DEFAULT_TABLES = [];

/**
 * Get all tables from localStorage (fresh empty list for new tenants)
 */
export function getTables() {
  try {
    const raw = localStorage.getItem(getStorageKey());
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load dining tables:', err);
    return [];
  }
}

/**
 * Save tables list and notify listeners
 */
export function saveTables(tables) {
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(tables));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: tables }));
  } catch (err) {
    console.error('Failed to save dining tables:', err);
  }
}

/**
 * Add a new table
 */
export function addTable(tableData) {
  const tables = getTables();
  const newTable = {
    id: `t-${Date.now()}`,
    code: tableData.code?.trim().toUpperCase() || `T-${String(tables.length + 1).padStart(2, '0')}`,
    name: tableData.name?.trim() || tableData.code?.trim() || `Table ${tables.length + 1}`,
    capacity: Number(tableData.capacity) || 4,
    section: tableData.section || 'Main Dining',
    status: tableData.status || 'available',
    created_at: new Date().toISOString(),
  };

  const updated = [...tables, newTable];
  saveTables(updated);
  return newTable;
}

/**
 * Update an existing table
 */
export function updateTable(id, updates) {
  const tables = getTables();
  const updated = tables.map(t => {
    if (t.id === id || t.code === id) {
      return { 
        ...t, 
        ...updates,
        code: updates.code ? updates.code.trim().toUpperCase() : t.code
      };
    }
    return t;
  });
  saveTables(updated);
  return updated.find(t => t.id === id || t.code === id);
}

/**
 * Delete a table
 */
export function deleteTable(id) {
  const tables = getTables();
  const filtered = tables.filter(t => t.id !== id && t.code !== id);
  saveTables(filtered);
  return filtered;
}

/**
 * Update table status (available, occupied, reserved)
 */
export function setTableStatus(codeOrId, status) {
  const tables = getTables();
  const updated = tables.map(t => {
    if (t.id === codeOrId || t.code.toUpperCase() === String(codeOrId).toUpperCase()) {
      return { ...t, status };
    }
    return t;
  });
  saveTables(updated);
}

/**
 * Subscribe to table changes across components and browser tabs
 */
export function onTablesChange(callback) {
  const handleLocal = (e) => {
    callback(e.detail || getTables());
  };
  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY) {
      callback(getTables());
    }
  };

  window.addEventListener(EVENT_NAME, handleLocal);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(EVENT_NAME, handleLocal);
    window.removeEventListener('storage', handleStorage);
  };
}
