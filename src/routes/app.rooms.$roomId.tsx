import { createFileRoute, Outlet, useParams } from "@tanstack/react-router";
import { RoomShell } from "@/components/spx/RoomShell";

export const Route = createFileRoute("/app/rooms/$roomId")({
  component: RoomLayout,
});

function RoomLayout() {
  const { roomId } = useParams({ from: "/app/rooms/$roomId" });
  return (
    <RoomShell roomId={roomId}>
      <Outlet />
    </RoomShell>
  );
}
