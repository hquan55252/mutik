/**
 * MOCK API SERVICE: User Database (MongoDB)
 * Simulates saving preferences and onboarding data to the backend.
 */

export async function saveUserPreferences(moods: string[], genres: string[]): Promise<{ success: boolean }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  // --- REAL IMPLEMENTATION (COMMENTED OUT) ---
  /*
  const res = await fetch('/api/user/preferences', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moods, genres }),
  });

  if (!res.ok) throw new Error("Failed to save preferences");
  const data = await res.json();
  return data;
  */

  // --- MOCK IMPLEMENTATION ---
  console.log("Mock saveUserPreferences called with:", moods, genres);
  return { success: true };
}
