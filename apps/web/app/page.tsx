import { prisma } from "@workspace/database";
import { Button } from "@workspace/ui/components/button";

export default async function Page() {
  const user = await prisma.user.findMany();

  return (
    <div className="flex items-center justify-center min-h-svh">
      <div className="flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Hello World</h1>
        <Button size="sm">Button</Button>
        <pre>{user.map((user) => user.name)}</pre>
      </div>
    </div>
  );
}
