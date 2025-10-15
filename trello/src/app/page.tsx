import Link from "next/link";

async function getBoards(): Promise<Array<{ id: string; title: string }>> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/boards`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function Home() {
  const boards = await getBoards();
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Boards</h1>
        <form
          className="flex gap-2"
          action={async (formData: FormData) => {
            "use server";
            const title = String(formData.get("title") ?? "New Board");
            await fetch("/api/boards", { method: "POST", body: JSON.stringify({ title }) });
          }}
        >
          <input
            name="title"
            placeholder="Board title"
            className="border rounded px-2 py-1"
          />
          <button className="bg-black text-white px-3 py-1 rounded" type="submit">
            Create
          </button>
        </form>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {boards.map((b) => (
          <Link key={b.id} href={`/board/${b.id}`} className="block p-4 border rounded hover:bg-gray-50">
            {b.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
