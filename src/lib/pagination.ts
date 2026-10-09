export async function readAllRows<T>(fetchPage: (from: number, to: number) => PromiseLike<{data: T[] | null; error: {message: string} | null}>) {
  const rows: T[] = [];
  const size = 500;
  for (let from = 0; ; from += size) {
    const page = await fetchPage(from, from + size - 1);
    if (page.error) throw new Error(page.error.message);
    const batch = page.data ?? [];
    rows.push(...batch);
    if (batch.length < size) return {data: rows, error: null};
  }
}