const STORAGE_KEY = 'crud_items_v1';

const INITIAL_ITEMS = [
  { id: 1, title: 'Morning Workout', category: 'Fitness', status: 'Active' },
  { id: 2, title: 'Read System Design Notes', category: 'Study', status: 'Pending' },
  { id: 3, title: 'Prepare Sprint Demo', category: 'Work', status: 'Completed' },
];

export function getItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ITEMS));
      return INITIAL_ITEMS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ITEMS;
  }
}

export function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function getItemById(id) {
  return getItems().find((item) => String(item.id) === String(id)) || null;
}

export function createItem(data) {
  const items = getItems();
  const newItem = {
    id: Date.now(),
    title: data.title.trim(),
    category: data.category.trim() || 'General',
    status: data.status || 'Active',
  };
  const updated = [newItem, ...items];
  saveItems(updated);
  return newItem;
}

export function updateItem(id, data) {
  const items = getItems();
  let updatedItem = null;
  const updated = items.map((item) => {
    if (String(item.id) === String(id)) {
      updatedItem = {
        ...item,
        title: data.title.trim(),
        category: data.category.trim() || 'General',
        status: data.status || 'Active',
      };
      return updatedItem;
    }
    return item;
  });
  saveItems(updated);
  return updatedItem;
}

export function deleteItem(id) {
  const items = getItems();
  const updated = items.filter((item) => String(item.id) !== String(id));
  saveItems(updated);
  return updated;
}